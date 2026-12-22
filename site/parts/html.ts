const INLINE = new Set(["b", "span", "small", "strong", "em", "code", "kbd", "a", "i", "time"]);

/** Markup with a line for each element, as you'd write it by hand. */
export function prettyHtml(root: Element): string {
  const lines: string[] = [];
  const walk = (node: Node, depth: number) => {
    const pad = "  ".repeat(depth);
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent?.trim();
      if (text) lines.push(pad + text.replace(/&/g, "&amp;").replace(/</g, "&lt;"));
      return;
    }
    if (!(node instanceof Element)) return;
    const name = node.localName;
    const attributes = [...node.attributes].map((a) => (a.value === "" ? ` ${a.name}` : ` ${a.name}="${a.value.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"`)).join("");
    if (["input", "img", "hr", "br"].includes(name)) {
      lines.push(`${pad}<${name}${attributes}>`);
      return;
    }
    // Long drawings say little about how to use them
    if (name === "svg" && node.childElementCount > 4) {
      lines.push(`${pad}<svg${attributes}><!-- ${node.querySelectorAll("*").length} shapes --></svg>`);
      return;
    }
    const kids = [...node.childNodes];
    if (kids.every((k) => k.nodeType === Node.TEXT_NODE) || (kids.length < 3 && node.textContent !== "" && kids.every((k) => k.nodeType === Node.TEXT_NODE || (INLINE.has((k as Element).localName) && !(k as Element).childElementCount)))) {
      lines.push(`${pad}<${name}${attributes}>${node.innerHTML.trim()}</${name}>`);
      return;
    }
    lines.push(`${pad}<${name}${attributes}>`);
    for (const k of kids) walk(k, depth + 1);
    lines.push(`${pad}</${name}>`);
  };
  for (const child of root.childNodes) walk(child, 0);
  return lines.join("\n");
}
