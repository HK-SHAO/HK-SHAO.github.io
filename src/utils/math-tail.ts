interface Node {
  type: string;
  value?: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
}

const CLOSING = /^[，。、；：！？）】》」』”’,.;:!?)]+/;

const isInlineMath = ({ properties }: Node) =>
  Array.isArray(properties?.className) && properties.className.includes("katex");

// KaTeX output is a row of inline blocks, so a browser may start the next line with the punctuation after it.
export const mathTail = () =>
  function visit({ children }: Node) {
    children?.forEach((node, index) => {
      const next = children[index + 1];
      const tail = isInlineMath(node) && next?.value?.match(CLOSING)?.[0];
      if (!next?.value || !tail) return visit(node);
      next.value = next.value.slice(tail.length);
      children[index] = {
        type: "element",
        tagName: "span",
        properties: { className: ["math-tail"] },
        children: [node, { type: "text", value: tail }],
      };
    });
  };
