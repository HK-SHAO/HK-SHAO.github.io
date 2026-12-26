import { expect, test } from "vite-plus/test";
import { mathTail } from "./math-tail";

const math = () => ({ type: "element", tagName: "span", properties: { className: ["katex"] }, children: [] });
const text = (value: string) => ({ type: "text", value });

test("keeps closing punctuation with the formula before it", () => {
  const tree = { type: "root", children: [math(), text("），其中"), math(), text("是方差")] };
  mathTail()(tree);
  expect(tree.children).toEqual([
    { type: "element", tagName: "span", properties: { className: ["math-tail"] }, children: [math(), text("），")] },
    text("其中"),
    math(),
    text("是方差"),
  ]);
});
