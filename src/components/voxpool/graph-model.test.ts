import { expect, test } from "vite-plus/test";
import { graphMatrix, groups, readGraph } from "./graph-model";

const nodes = [
  { id: "src/ui/menu.ts", kind: "source" },
  { id: "src/world/pool.ts", kind: "source" },
  { id: "package", kind: "package" },
];
const snapshot = {
  version: "1.0.0",
  revision: "abc",
  nodes,
  edges: [
    [0, 1, "static"],
    [0, 1, "type"],
    [1, 2, "lazy"],
  ],
};

test("依赖矩阵按来源与目标分组，保留不同类型的连线", () => {
  const matrix = graphMatrix(readGraph(snapshot));
  expect(matrix[groups.indexOf("界面")]![groups.indexOf("世界")]).toBe(2);
  expect(matrix[groups.indexOf("世界")]![groups.indexOf("外部")]).toBe(1);
  expect(matrix.flat().reduce((sum, count) => sum + count, 0)).toBe(snapshot.edges.length);
});

test.each([
  { nodes: [] },
  { nodes: [nodes[0], nodes[0], nodes[2]] },
  { revision: "" },
  { edges: [[1, nodes.length, "lazy"]] },
  { edges: [[-1, 0, "static"]] },
  { edges: [[1, 0, "unknown"]] },
  { edges: [[1, 0, ["static"]]] },
])("拒绝不完整或不一致的快照 %j", (change) => {
  expect(() => readGraph({ ...snapshot, ...change })).toThrow(TypeError);
});
