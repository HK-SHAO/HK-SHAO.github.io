import { edgeLabels, groupOf, groups, readGraph, type EdgeKind, type Graph, type GraphEdge } from "./graph-model";

type Pair = readonly [from: number, to: number];

function indexGraph(graph: Graph) {
  const nodes = graph.nodes;
  const incoming = nodes.map<GraphEdge[]>(() => []);
  const outgoing = nodes.map<GraphEdge[]>(() => []);
  for (const edge of graph.edges) {
    incoming[edge[1]]!.push(edge);
    outgoing[edge[0]]!.push(edge);
  }
  return { nodes, incoming, outgoing, assignments: nodes.map(groupOf) };
}

function matches(kind: string, edge: GraphEdge) {
  return !kind || kind === edge[2];
}

export function mountGraph(root: HTMLElement) {
  const find = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-graph-${name}]`)!;
  const explorer = find<HTMLDetailsElement>("explorer");
  const controls = find("controls");
  const openExplorer = explorer.querySelector("summary")!;
  const query = find<HTMLInputElement>("query");
  const kind = find<HTMLSelectElement>("kind");
  const clear = find<HTMLButtonElement>("clear");
  const status = find("status");
  const source = find<HTMLAnchorElement>("source");
  const retry = find<HTMLButtonElement>("retry");
  const files = find("files");
  const picker = find<HTMLSelectElement>("node");
  const connections = find("connections");
  const current = find("current");
  const inbound = find<HTMLUListElement>("in");
  const outbound = find<HTMLUListElement>("out");
  const inboundCount = find("count-in");
  const outboundCount = find("count-out");
  const outboundLabel = find("out-label");
  const cells = [...root.querySelectorAll<HTMLButtonElement>("[data-from][data-to]")];
  let data: ReturnType<typeof indexGraph> | undefined;
  let loading = false;
  let pair: Pair | undefined;
  let selected = -1;

  async function load() {
    if (data || loading) return;
    loading = true;
    if (document.activeElement === retry) openExplorer.focus();
    retry.hidden = true;
    status.textContent = "正在加载依赖图…";
    try {
      const response = await fetch(source.href);
      if (!response.ok) throw new Error(`Dependency graph: ${response.status}`);
      const graph = readGraph(await response.json());
      if (graph.revision !== root.dataset.revision) throw new Error("Dependency graph revision mismatch");
      data = indexGraph(graph);
      selected = data.nodes.findIndex(({ id }) => id === "src/frontend.tsx");
      controls.hidden = false;
      refresh();
    } catch {
      status.textContent = "依赖图加载失败。";
      retry.hidden = false;
    } finally {
      loading = false;
    }
  }

  function activate(next?: Pair) {
    pair = next;
    for (const cell of cells) {
      const active = pair?.[0] === Number(cell.dataset.from) && pair[1] === Number(cell.dataset.to);
      cell.setAttribute("aria-pressed", String(active));
    }
    clear.hidden = !pair;
    explorer.open = true;
    void load();
    refresh();
  }

  function refresh() {
    if (!data) return;
    const { nodes, outgoing, assignments } = data;
    const filter = pair;
    const term = query.value.trim().toLowerCase();
    const hits = nodes.flatMap(({ id }, index) => {
      if (!id.toLowerCase().includes(term)) return [];
      if (!filter) return [index];
      const [from, to] = filter;
      return assignments[index] === from &&
        outgoing[index]!.some((edge) => assignments[edge[1]] === to && matches(kind.value, edge))
        ? [index]
        : [];
    });
    if (!hits.includes(selected)) selected = hits[0] ?? -1;
    picker.replaceChildren(...hits.map((index) => new Option(nodes[index]!.id, String(index))));
    picker.value = String(selected);
    files.hidden = !hits.length;
    const label = filter ? `${groups[filter[0]]} → ${groups[filter[1]]} · ` : "";
    status.textContent = `${label}${hits.length} 个节点`;
    renderSelection();
  }

  function renderSelection() {
    if (!data || selected < 0) {
      connections.hidden = true;
      return;
    }
    const { nodes, incoming, outgoing, assignments } = data;
    const to = pair?.[1];
    current.textContent = nodes[selected]!.id;
    renderNeighbors(inbound, inboundCount, incoming[selected]!, 0);
    const dependencies = outgoing[selected]!;
    const label = to === undefined ? "此节点依赖" : `此节点指向${groups[to]}`;
    outboundLabel.textContent = label;
    outbound.setAttribute("aria-label", label + "的连线");
    renderNeighbors(
      outbound,
      outboundCount,
      to === undefined ? dependencies : dependencies.filter((edge) => assignments[edge[1]] === to),
      1,
    );
    connections.hidden = false;
  }

  function renderNeighbors(list: HTMLUListElement, count: HTMLElement, edges: GraphEdge[], end: 0 | 1) {
    const visible = edges.filter((edge) => matches(kind.value, edge));
    count.textContent = `${visible.length} 条`;
    if (!visible.length) {
      const empty = document.createElement("li");
      empty.className = "graph-none";
      empty.textContent = "无连线";
      list.replaceChildren(empty);
      return;
    }
    const byNode = new Map<number, EdgeKind[]>();
    for (const edge of visible) {
      const target = edge[end];
      const types = byNode.get(target);
      if (types) types.push(edge[2]);
      else byNode.set(target, [edge[2]]);
    }
    const items = Array.from(byNode, ([target, types]) => {
      const row = document.createElement("li");
      const open = document.createElement("button");
      open.type = "button";
      open.dataset.node = String(target);
      const name = document.createElement("code");
      name.textContent = data!.nodes[target]!.id;
      const labels = document.createElement("small");
      labels.textContent = types.map((type) => edgeLabels[type]).join(" · ");
      open.append(name, labels);
      row.append(open);
      return row;
    });
    list.replaceChildren(...items);
  }

  explorer.hidden = find("instruction").hidden = false;
  explorer.addEventListener("toggle", () => {
    if (explorer.open) void load();
  });
  for (const cell of cells) {
    cell.disabled = false;
    cell.addEventListener("click", () => {
      query.value = "";
      activate([Number(cell.dataset.from), Number(cell.dataset.to)]);
      openExplorer.focus();
    });
  }
  retry.addEventListener("click", () => void load());
  clear.addEventListener("click", () => {
    activate();
    query.focus();
  });
  query.addEventListener("input", refresh);
  kind.addEventListener("change", refresh);
  picker.addEventListener("change", () => {
    selected = Number(picker.value);
    renderSelection();
  });
  connections.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest<HTMLButtonElement>("button[data-node]");
    if (!button) return;
    selected = Number(button.dataset.node);
    query.value = "";
    activate();
    picker.focus();
  });
}
