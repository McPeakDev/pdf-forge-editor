import type { TemplateDocument, TemplateNode } from "../types/template";

/** Serialise a TemplateNode tree into clean HTML. */
export function exportHtml(doc: TemplateDocument): string {
  const body = doc.nodes.map((n) => nodeToHtml(n, 0)).join("\n");
  return body;
}

function nodeToHtml(node: TemplateNode, depth: number): string {
  const indent = "  ".repeat(depth);
  const attrs = buildAttrs(node);

  if (node.tag === "img") {
    return `${indent}<img${attrs} />`;
  }

  const isVoid = false; // all our tags need closing
  const childHtml = node.children
    .map((c) => nodeToHtml(c, depth + 1))
    .join("\n");
  const inner =
    node.children.length > 0
      ? `\n${childHtml}\n${indent}`
      : escapeText(node.text);

  return `${indent}<${node.tag}${attrs}>${inner}</${node.tag}>`;
}

function buildAttrs(node: TemplateNode): string {
  const parts: string[] = [];
  if (node.classes.trim())
    parts.push(`class="${escapeAttr(node.classes.trim())}"`);
  if (node.inlineStyle.trim())
    parts.push(`style="${escapeAttr(node.inlineStyle.trim())}"`);
  if (node.tag === "img" && node.src)
    parts.push(`src="${escapeAttr(node.src)}"`);
  return parts.length > 0 ? " " + parts.join(" ") : "";
}

function escapeText(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeAttr(s: string): string {
  return s.replace(/"/g, "&quot;");
}
