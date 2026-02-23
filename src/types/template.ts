/**
 * Core document model for the PDF Forge WYSIWYG editor.
 *
 * The model mirrors the element set supported by pdf-forge:
 * Block:  div, p, h1, h2, h3, ul, ol, li, table, tr, td, th
 * Inline: span, img
 */

/** All tag names the PDF-Forge engine understands. */
export type TagName =
  | "div"
  | "p"
  | "h1"
  | "h2"
  | "h3"
  | "ul"
  | "ol"
  | "li"
  | "table"
  | "tr"
  | "td"
  | "th"
  | "span"
  | "img";

/** A node in the editor's document tree. */
export interface TemplateNode {
  id: string;
  tag: TagName;
  /** Space-separated Tailwind utility classes understood by pdf-forge. */
  classes: string;
  /** Inline CSS styles (as a CSS text string, e.g. "color: #f00; width: 64px"). */
  inlineStyle: string;
  /** Text content – only meaningful for text-bearing elements (p, h*, li, td, th, span). */
  text: string;
  /** Child nodes. */
  children: TemplateNode[];
  /** Image src (only for img). */
  src?: string;
}

/** The complete template = metadata + root nodes. */
export interface TemplateDocument {
  title: string;
  /** A4 by default; stored in points (1pt = 1/72 in). */
  pageWidth: number; // 595.28
  pageHeight: number; // 841.89
  /** Top-level nodes inside the implicit <body>. */
  nodes: TemplateNode[];
}

/** Which node is currently selected by the user. */
export type SelectionState = string | null; // node id

// ---------------------------------------------------------------------------
// Palette item definition
// ---------------------------------------------------------------------------

export interface PaletteItem {
  label: string;
  icon: string;
  tag: TagName;
  defaultClasses: string;
  defaultText: string;
  defaultChildren: TemplateNode[];
}

// ---------------------------------------------------------------------------
// Utility class categories exposed in the Properties Panel
// ---------------------------------------------------------------------------

export interface ClassOption {
  label: string;
  value: string;
  group: string;
}

/** Every Tailwind-like utility class that pdf-forge recognises. */
export const SUPPORTED_CLASSES: ClassOption[] = [
  // ── Display ──────────────────────────────────────────────────────────────
  { group: "Display", label: "Flex", value: "flex" },
  { group: "Display", label: "Grid", value: "grid" },
  { group: "Display", label: "Block", value: "block" },
  { group: "Display", label: "Inline", value: "inline" },
  { group: "Display", label: "Inline-block", value: "inline-block" },
  { group: "Display", label: "Hidden", value: "hidden" },

  // ── Flex ─────────────────────────────────────────────────────────────────
  { group: "Flex", label: "Row", value: "flex-row" },
  { group: "Flex", label: "Column", value: "flex-col" },
  { group: "Flex", label: "Wrap", value: "flex-wrap" },
  { group: "Flex", label: "No-Wrap", value: "flex-nowrap" },
  { group: "Flex", label: "Grow (flex-1)", value: "flex-1" },
  { group: "Flex", label: "Justify Start", value: "justify-start" },
  { group: "Flex", label: "Justify End", value: "justify-end" },
  { group: "Flex", label: "Justify Center", value: "justify-center" },
  { group: "Flex", label: "Justify Between", value: "justify-between" },
  { group: "Flex", label: "Align Start", value: "items-start" },
  { group: "Flex", label: "Align End", value: "items-end" },
  { group: "Flex", label: "Align Center", value: "items-center" },
  { group: "Flex", label: "Align Stretch", value: "items-stretch" },

  // ── Font ─────────────────────────────────────────────────────────────────
  { group: "Font", label: "Bold", value: "font-bold" },
  { group: "Font", label: "Normal", value: "font-normal" },
  { group: "Font", label: "Italic", value: "italic" },
  { group: "Font", label: "Underline", value: "underline" },

  // ── Text size ────────────────────────────────────────────────────────────
  { group: "Text size", label: "xs  (12px)", value: "text-xs" },
  { group: "Text size", label: "sm  (14px)", value: "text-sm" },
  { group: "Text size", label: "base(16px)", value: "text-base" },
  { group: "Text size", label: "lg  (18px)", value: "text-lg" },
  { group: "Text size", label: "xl  (20px)", value: "text-xl" },
  { group: "Text size", label: "2xl (24px)", value: "text-2xl" },
  { group: "Text size", label: "3xl (30px)", value: "text-3xl" },
  { group: "Text size", label: "4xl (36px)", value: "text-4xl" },

  // ── Text align ───────────────────────────────────────────────────────────
  { group: "Text align", label: "Left", value: "text-left" },
  { group: "Text align", label: "Center", value: "text-center" },
  { group: "Text align", label: "Right", value: "text-right" },

  // ── Width ────────────────────────────────────────────────────────────────
  { group: "Width", label: "Full (100%)", value: "w-full" },
  { group: "Width", label: "Auto", value: "w-auto" },
  { group: "Width", label: "1/2 (50%)", value: "w-1/2" },
  { group: "Width", label: "1/3 (33%)", value: "w-1/3" },
  { group: "Width", label: "2/3 (66%)", value: "w-2/3" },
  { group: "Width", label: "1/4 (25%)", value: "w-1/4" },
  { group: "Width", label: "3/4 (75%)", value: "w-3/4" },

  // ── Page break ───────────────────────────────────────────────────────────
  { group: "Page break", label: "Break before", value: "break-before" },
  { group: "Page break", label: "Break after", value: "break-after" },
  {
    group: "Page break",
    label: "Avoid break inside",
    value: "break-inside-avoid",
  },

  // ── Text colour ──────────────────────────────────────────────────────────
  { group: "Text colour", label: "Red 500", value: "text-red-500" },
  { group: "Text colour", label: "Red 700", value: "text-red-700" },
  { group: "Text colour", label: "Blue 500", value: "text-blue-500" },
  { group: "Text colour", label: "Blue 700", value: "text-blue-700" },
  { group: "Text colour", label: "Green 500", value: "text-green-500" },
  { group: "Text colour", label: "Green 700", value: "text-green-700" },
  { group: "Text colour", label: "Gray 500", value: "text-gray-500" },
  { group: "Text colour", label: "Gray 700", value: "text-gray-700" },

  // ── Background colour ────────────────────────────────────────────────────
  { group: "BG colour", label: "Gray 100", value: "bg-gray-100" },
  { group: "BG colour", label: "Gray 200", value: "bg-gray-200" },
  { group: "BG colour", label: "Gray 300", value: "bg-gray-300" },
  { group: "BG colour", label: "Blue 500", value: "bg-blue-500" },
  { group: "BG colour", label: "Red 500", value: "bg-red-500" },
];

/** Groups extracted from SUPPORTED_CLASSES (ordered, deduped). */
export const CLASS_GROUPS: string[] = [
  ...new Set(SUPPORTED_CLASSES.map((c) => c.group)),
];
