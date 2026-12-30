import { Extension } from "@tiptap/react"

const alignments = new Set(["left", "center", "right"])

function parseIndent(element: HTMLElement) {
  const indent = Number(element.getAttribute("data-indent"))
  return Number.isInteger(indent) ? Math.max(0, Math.min(indent, 6)) : 0
}

export const BlockFormatting = Extension.create({
  name: "blockFormatting",

  addGlobalAttributes() {
    return [
      {
        types: ["paragraph", "heading", "listItem"],
        attributes: {
          textAlign: {
            default: "left",
            parseHTML: (element) => {
              const alignment = element.style.textAlign
              return alignments.has(alignment) ? alignment : "left"
            },
            renderHTML: (attributes) =>
              alignments.has(attributes.textAlign) &&
              attributes.textAlign !== "left"
                ? { style: `text-align: ${attributes.textAlign}` }
                : {},
          },
          indent: {
            default: 0,
            parseHTML: parseIndent,
            renderHTML: (attributes) => {
              const indent = Math.max(0, Math.min(Number(attributes.indent) || 0, 6))
              return indent
                ? {
                    "data-indent": String(indent),
                    style: `margin-left: ${indent * 24}px`,
                  }
                : {}
            },
          },
        },
      },
    ]
  },
})

export default BlockFormatting
