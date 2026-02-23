import type {
  TemplateDocument,
  TemplateNode,
  TagName,
} from "../types/template";
import { uid } from "../stores/editor";

const SUPPORTED_TAGS = new Set<string>([
  "div",
  "p",
  "h1",
  "h2",
  "h3",
  "ul",
  "ol",
  "li",
  "table",
  "tr",
  "td",
  "th",
  "span",
  "img",
]);

/** Parse an HTML string (or fragment) into a TemplateDocument. */
export function importHtml(
  html: string,
  title = "Imported Template",
): TemplateDocument {
  const wrapper = document.createElement("div");
  // Wrap in a body-like container to normalise parsing
  wrapper.innerHTML = html.trim();

  const nodes = parseChildren(wrapper);

  return {
    title,
    pageWidth: 595.28,
    pageHeight: 841.89,
    nodes:
      nodes.length > 0
        ? nodes
        : [
            {
              id: uid(),
              tag: "div",
              classes: "p-6",
              inlineStyle: "",
              text: "",
              children: [],
            },
          ],
  };
}

function parseChildren(parent: Element | Document): TemplateNode[] {
  const result: TemplateNode[] = [];
  parent.childNodes.forEach((child) => {
    const node = parseNode(child);
    if (node) result.push(node);
  });
  return result;
}

function parseNode(node: ChildNode): TemplateNode | null {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = (node.textContent ?? "").trim();
    if (!text) return null;
    // Wrap bare text in a span
    return {
      id: uid(),
      tag: "span",
      classes: "",
      inlineStyle: "",
      text,
      children: [],
    };
  }

  if (node.nodeType !== Node.ELEMENT_NODE) return null;

  const el = node as Element;
  const tag = el.tagName.toLowerCase();

  // Only handle supported tags; skip head/html/body wrappers transparently
  if (tag === "html" || tag === "body" || tag === "head") {
    return null; // caller iterates their children via parseChildren
  }

  const resolvedTag: TagName = SUPPORTED_TAGS.has(tag)
    ? (tag as TagName)
    : "div";

  const classes = el.getAttribute("class") ?? "";
  const inlineStyle = el.getAttribute("style") ?? "";
  const src = el.getAttribute("src") ?? undefined;

  // For leaf text elements, collect direct text (not recursed)
  const isLeaf = ["h1", "h2", "h3", "p", "li", "td", "th", "span"].includes(
    resolvedTag,
  );
  const children: TemplateNode[] = [];
  let text = "";

  if (resolvedTag === "img") {
    return {
      id: uid(),
      tag: "img",
      classes,
      inlineStyle,
      text: "",
      children: [],
      src,
    };
  }

  if (isLeaf) {
    // Collect mixed children: text runs + inline spans
    el.childNodes.forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        text += child.textContent ?? "";
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        const childEl = child as Element;
        if (childEl.tagName.toLowerCase() === "span") {
          children.push({
            id: uid(),
            tag: "span",
            classes: childEl.getAttribute("class") ?? "",
            inlineStyle: childEl.getAttribute("style") ?? "",
            text: childEl.textContent ?? "",
            children: [],
          });
        } else {
          text += childEl.textContent ?? "";
        }
      }
    });
  } else {
    children.push(...parseChildren(el));
  }

  return {
    id: uid(),
    tag: resolvedTag,
    classes,
    inlineStyle,
    text,
    children,
    src,
  };
}
