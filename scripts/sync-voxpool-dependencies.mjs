import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { isBuiltin } from "node:module";
import { dirname, matchesGlob, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { parseSync, Visitor } from "vite-plus";
import { format } from "vite-plus/fmt";

const rootFiles = new Set([
  "CHANGELOG.md",
  "LICENSE.md",
  "THIRD_PARTY_NOTICES.md",
  "index.html",
  "package.json",
  "pnpm-lock.yaml",
  "pnpm-workspace.yaml",
  "tsconfig.json",
  "vite.config.ts",
]);
const code = /\.[cm]?[jt]sx?$/;
const sourceKinds = /^(?:src|scripts|tools|public|vendor|cloudflare)\//;
const testFile = /(?:^|\/)(?:tests?|fixtures?)\/|\.(?:test|spec|fixture)\.[^.]+$/;
const extensions = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".json", ".css"];

function fileKind(file) {
  if (testFile.test(file)) return "test";
  if (/\.(?:css|html)$/.test(file) || (code.test(file) && file.startsWith("src/"))) return "source";
  if (/\.(?:json|ya?ml|swift|py)$/.test(file) || code.test(file)) return "build";
  return "asset";
}

function assetFile(file) {
  const kind = fileKind(file);
  return kind === "asset" || (kind === "test" && !code.test(file));
}

function literal(node) {
  if (node?.type === "Literal" && typeof node.value === "string") return node.value;
  if (node?.type === "TemplateLiteral" && !node.expressions.length) return node.quasis[0].value.cooked;
}

function importMeta(node) {
  return node?.type === "MetaProperty" && node.meta.name === "import" && node.property.name === "meta";
}

function urlReference(node) {
  if (node?.type !== "NewExpression" || node.callee.type !== "Identifier" || node.callee.name !== "URL") return;
  const [path, base] = node.arguments;
  if (base?.type === "MemberExpression" && importMeta(base.object) && base.property.name === "url")
    return literal(path);
}

function moduleReferences(file, source, reference, glob) {
  const parsed = parseSync(file, source);
  if (parsed.errors.length) throw new Error(`Cannot parse ${file}: ${parsed.errors[0].message}`);
  for (const { moduleRequest, entries } of parsed.module.staticImports) {
    if (!entries.length || entries.some((entry) => !entry.isType)) reference(moduleRequest.value, "static");
    if (entries.some((entry) => entry.isType)) reference(moduleRequest.value, "type");
  }
  for (const { entries } of parsed.module.staticExports)
    for (const { moduleRequest, isType } of entries)
      if (moduleRequest) reference(moduleRequest.value, isType ? "type" : "static");
  const workerUrls = new WeakSet();
  new Visitor({
    ImportExpression({ source }) {
      reference(literal(source), "lazy");
    },
    TSImportType({ source }) {
      reference(literal(source), "type");
    },
    CallExpression({ callee, arguments: [request, options] }) {
      if (callee.type === "Identifier" && callee.name === "require") reference(literal(request), "static");
      if (
        callee.type === "MemberExpression" &&
        callee.object.type === "Identifier" &&
        callee.object.name === "vi" &&
        /^(?:mock|doMock|unmock|doUnmock|importActual|importMock)$/.test(callee.property.name)
      )
        reference(literal(request), "static");
      if (callee.type !== "MemberExpression" || !importMeta(callee.object) || callee.property.name !== "glob") return;
      const patterns = request?.type === "ArrayExpression" ? request.elements.map(literal) : [literal(request)];
      const eager =
        options?.type === "ObjectExpression" &&
        options.properties.some((property) => property.key?.name === "eager" && property.value?.value === true);
      glob(patterns.filter(Boolean), eager ? "static" : "lazy");
    },
    NewExpression(node) {
      const [url] = node.arguments;
      if (node.callee.type === "Identifier" && /^(?:Shared)?Worker$/.test(node.callee.name)) {
        const request = urlReference(url);
        if (request) {
          workerUrls.add(url);
          reference(request, "worker");
        }
      }
      if (workerUrls.has(node)) return;
      const directory = urlReference(node);
      if (directory && /(?:^|\/)fixtures?\/$/.test(directory)) glob([`${directory}*`], "asset");
      else reference(directory, "asset", true);
    },
  }).visit(parsed.program);
}

function browserReferences(file, source, reference) {
  if (file.endsWith(".css")) {
    for (const [, url] of source.matchAll(/@import\s+(?:url\(\s*)?["']([^"']+)["']/g)) reference(url, "static");
    for (const [, url] of source.matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)/g)) reference(url, "asset");
  } else if (file.endsWith(".html")) {
    for (const [, tag, url] of source.matchAll(/<(script|link)\b[^>]*?\b(?:src|href)=["']([^"']+)["']/g))
      reference(url, tag === "script" ? "static" : "asset");
  } else if (file.endsWith(".webmanifest")) {
    for (const { src } of JSON.parse(source).icons ?? []) reference(src, "asset");
  }
}

function packageId(request) {
  if (isBuiltin(request)) return `node:${request.replace(/^node:/, "")}`;
  return `npm:${request
    .split("/")
    .slice(0, request.startsWith("@") ? 2 : 1)
    .join("/")}`;
}

export function graph(checkout, ref = "HEAD") {
  const git = (...args) => execFileSync("git", ["-C", checkout, ...args], { encoding: "utf8" });
  const revision = git("rev-parse", "--verify", "--end-of-options", `${ref}^{commit}`).trim();
  const tracked = git("ls-tree", "-rz", "--name-only", revision).split("\0").filter(Boolean);
  const trackedSet = new Set(tracked);
  const files = tracked.filter((file) => rootFiles.has(file) || sourceKinds.test(file));
  const read = (file) => git("show", `${revision}:${file}`);
  const manifest = JSON.parse(read("package.json"));
  if (!manifest.version) throw new Error("Missing VOXPOOL version");
  const nodes = new Map(files.map((id) => [id, { id, kind: fileKind(id) }]));
  const links = new Map();
  const add = (from, to, kind) => {
    const edge = [from, to, kind];
    links.set(JSON.stringify(edge), edge);
  };
  const dependency = (id, fields) => {
    if (!nodes.has(id)) nodes.set(id, { id, kind: "package", ...fields });
  };
  const resolveFile = (from, request) => {
    const base = request.startsWith("/") ? request.slice(1) : posix.join(posix.dirname(from), request);
    return [
      base,
      ...extensions.map((extension) => base + extension),
      ...extensions.map((extension) => posix.join(base, "index" + extension)),
      base.replace(/\.js$/, ".ts"),
      base.replace(/\.js$/, ".tsx"),
      posix.join("public", base),
    ].find((candidate) => trackedSet.has(candidate));
  };
  const include = (file) => {
    if (nodes.has(file)) return;
    nodes.set(file, { id: file, kind: fileKind(file) });
    files.push(file);
  };
  const declared = {
    ...manifest.dependencies,
    ...manifest.devDependencies,
    ...manifest.peerDependencies,
    ...manifest.optionalDependencies,
  };
  for (const [name, specifier] of Object.entries(declared)) {
    const id = `npm:${name}`;
    dependency(id, { specifier });
    add("package.json", id, "dependency");
    if (specifier.startsWith("file:")) {
      const target = `${specifier.slice(5)}/package.json`;
      const vendored = JSON.parse(read(target));
      include(target);
      add(id, target, "dependency");
      if (typeof vendored.exports?.["."] === "string") {
        const entry = resolveFile(target, vendored.exports["."]);
        if (entry) {
          include(entry);
          add(target, entry, "static");
        }
      }
    }
  }
  for (const command of Object.values(manifest.scripts ?? {})) {
    for (const [, path] of command.matchAll(/\b((?:scripts|tools)\/[^\s]+\.[cm]?[jt]sx?)\b/g))
      if (nodes.has(path)) add("package.json", path, "dependency");
  }
  for (const file of ["pnpm-lock.yaml", "pnpm-workspace.yaml", "vite.config.ts", "tsconfig.json"])
    if (nodes.has(file)) add("package.json", file, "dependency");
  const missing = new Set();
  for (const file of files) {
    const reference = (request, kind, fileUrl = false) => {
      if (!request || /^(?:[a-z]+:)?\/\/|^(?:data:|#)/i.test(request)) return;
      const clean = request.split(/[?#]/, 1)[0];
      if (/\?(?:[^#]*&)?(?:sharedworker|worker)(?:&|$)/.test(request)) kind = "worker";
      if (kind === "asset" || fileUrl || !code.test(file) || /^(?:\.\.?(?:\/|$)|\/)/.test(clean)) {
        const target = resolveFile(file, clean);
        if (target) {
          include(target);
          add(file, target, kind === "static" && assetFile(target) ? "asset" : kind);
        } else if (!fileUrl) missing.add(`${file} → ${request}`);
      } else {
        const id = packageId(clean);
        dependency(id);
        add(file, id, kind);
      }
    };
    if (code.test(file))
      moduleReferences(file, read(file), reference, (patterns, kind) => {
        const qualify = (pattern) =>
          pattern.startsWith("/") ? pattern.slice(1) : posix.join(posix.dirname(file), pattern);
        const includes = patterns.filter((pattern) => !pattern.startsWith("!")).map(qualify);
        const excludes = patterns
          .filter((pattern) => pattern.startsWith("!"))
          .map((pattern) => qualify(pattern.slice(1)));
        for (const target of tracked) {
          if (!includes.some((pattern) => matchesGlob(target, pattern))) continue;
          if (excludes.some((pattern) => matchesGlob(target, pattern))) continue;
          include(target);
          add(file, target, assetFile(target) ? "asset" : kind);
        }
      });
    else if (/\.(?:css|html|webmanifest)$/.test(file)) browserReferences(file, read(file), reference);
  }
  if (missing.size) throw new Error("Unresolved local references\n" + [...missing].join("\n"));
  const sdkSuffix = "-platform-sdk";
  const platforms = Object.keys(declared)
    .filter((name) => name.endsWith(sdkSuffix))
    .map((name) => name.slice(0, -sdkSuffix.length));
  const isPublic = (id) => !platforms.some((platform) => id.includes(platform));
  const list = [...nodes.keys()].filter(isPublic).sort();
  const ids = new Map(list.map((node, index) => [node, index]));
  const edges = [...links.values()]
    .filter(([from, to]) => isPublic(from) && isPublic(to))
    .map(([from, to, kind]) => [ids.get(from), ids.get(to), kind])
    .sort(([a, b, c], [x, y, z]) => a - x || b - y || (c < z ? -1 : c > z ? 1 : 0));
  if (edges.some(([from, to]) => from === undefined || to === undefined))
    throw new Error("An edge refers to an unloaded node");
  return {
    version: manifest.version,
    revision,
    toolchain: { node: manifest.engines?.node, packageManager: manifest.packageManager },
    nodes: list.map((id) => nodes.get(id)),
    edges,
  };
}

if (import.meta.main) {
  const [, , checkout, ref] = process.argv;
  if (!checkout) throw new Error("Usage: vpx scripts/sync-voxpool-dependencies.mjs <checkout> [revision]");
  const output = fileURLToPath(new URL("../public/voxpool/dependencies.json", import.meta.url));
  const data = JSON.stringify(graph(checkout, ref));
  const formatted = await format(output, data, { printWidth: 120 });
  if (formatted.errors.length) throw new Error("Cannot format the VOXPOOL dependency snapshot");
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, formatted.code);
}
