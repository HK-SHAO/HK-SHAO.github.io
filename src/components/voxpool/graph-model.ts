export const groups = ["界面", "世界", "渲染", "存档", "音频", "测速", "共用", "工具", "验证", "外部"] as const;

export const edgeLabels = {
  static: "静态",
  lazy: "按需",
  type: "类型",
  worker: "Worker",
  asset: "资源",
  dependency: "声明",
} as const;

export type EdgeKind = keyof typeof edgeLabels;
export type GraphNode = { id: string; kind: "source" | "build" | "asset" | "package" | "test" };
export type GraphEdge = [from: number, to: number, kind: EdgeKind];
export type Graph = {
  version: string;
  revision: string;
  nodes: GraphNode[];
  edges: GraphEdge[];
};

const subsystem = [
  ["界面", /^(?:index\.html$|src\/(?:App\.tsx$|frontend\.tsx$|index\.css$|ui\/|input\/|i18n\/|feedback\/))/],
  ["世界", /^src\/(?:world\/|model\/|npc\/|physics\/|move\/|controller\.ts$)/],
  ["渲染", /^src\/(?:gpu\/|render\/|shaders\/|renderer\.ts$)/],
  ["存档", /^src\/(?:persistence\/|host\/)/],
  ["音频", /^src\/audio\//],
  ["测速", /^src\/benchmark\//],
  ["共用", /^(?:src\/|public\/)/],
] as const;

export function groupOf(node: GraphNode) {
  if (node.kind === "package") return groups.indexOf("外部");
  if (node.kind === "test") return groups.indexOf("验证");
  return groups.indexOf(subsystem.find(([, path]) => path.test(node.id))?.[0] ?? "工具");
}

export function graphMatrix({ nodes, edges }: Graph) {
  const assignments = nodes.map(groupOf);
  const matrix = groups.map(() => groups.map(() => 0));
  for (const [from, to] of edges) matrix[assignments[from]!]![assignments[to]!]!++;
  return matrix;
}

function isGraph(value: unknown): value is Graph {
  if (!value || typeof value !== "object") return false;
  const { version, revision, nodes, edges } = value as Record<string, unknown>;
  if (
    typeof version !== "string" ||
    !version ||
    typeof revision !== "string" ||
    !revision ||
    !Array.isArray(nodes) ||
    !nodes.length ||
    !Array.isArray(edges)
  )
    return false;
  const kinds = ["source", "build", "asset", "package", "test"];
  const ids = new Set<string>();
  for (const node of nodes) {
    if (!node || typeof node.id !== "string" || !node.id || ids.has(node.id) || !kinds.includes(node.kind))
      return false;
    ids.add(node.id);
  }
  const isIndex = (index: unknown) =>
    typeof index === "number" && Number.isInteger(index) && index >= 0 && index < nodes.length;
  return edges.every(
    (edge: unknown) =>
      Array.isArray(edge) &&
      edge.length === 3 &&
      isIndex(edge[0]) &&
      isIndex(edge[1]) &&
      typeof edge[2] === "string" &&
      Object.hasOwn(edgeLabels, edge[2]),
  );
}

export function readGraph(value: unknown): Graph {
  if (!isGraph(value)) throw new TypeError("Invalid dependency graph");
  return value;
}
