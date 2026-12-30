import "./styles/index.css"

import * as React from "react"
import type { Content, Editor } from "@tiptap/react"
import type { UseMinimalTiptapEditorProps } from "./hooks/use-minimal-tiptap"
import { EditorContent, EditorContext } from "@tiptap/react"
import { CaretDownIcon, CodeIcon, TextNoneIcon } from "@radix-ui/react-icons"
import { Dialog } from "@/components/animate-ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/components/ui/minimal-tiptap/utils"
import { ToolbarButton } from "./components/toolbar-button"
import { SectionOne } from "./components/section/one"
import { SectionTwo } from "./components/section/two"
import { SectionThree } from "./components/section/three"
import { SectionFour } from "./components/section/four"
import { SectionFive } from "./components/section/five"
import { LinkBubbleMenu } from "./components/bubble-menu/link-bubble-menu"
import { useMinimalTiptapEditor } from "./hooks/use-minimal-tiptap"
import { MeasuredContainer } from "./components/measured-container"
import { useTiptapEditor } from "./hooks/use-tiptap-editor"
import { parseVideoEmbedSnippet } from "./extensions/video-embed"

export interface MinimalTiptapProps extends Omit<
  UseMinimalTiptapEditorProps,
  "onUpdate"
> {
  value?: Content
  onChange?: (value: Content) => void
  className?: string
  editorContentClassName?: string
}

type Alignment = "left" | "center" | "right"

const alignments: { value: Alignment; label: string }[] = [
  { value: "left", label: "Rata kiri" },
  { value: "center", label: "Rata tengah" },
  { value: "right", label: "Rata kanan" },
]

function AlignmentIcon({ alignment }: { alignment: Alignment }) {
  const paths = {
    left: ["M3 5h10", "M3 9h7", "M3 13h10"],
    center: ["M5 5h10", "M3 9h14", "M5 13h10"],
    right: ["M7 5h10", "M10 9h7", "M7 13h10"],
  }

  return (
    <svg
      aria-hidden="true"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="1.7"
      viewBox="0 0 20 18"
    >
      {paths[alignment].map((path) => (
        <path d={path} key={path} />
      ))}
    </svg>
  )
}

function AlignmentMenu({ editor }: { editor: Editor }) {
  const block = editor.isActive("heading") ? "heading" : "paragraph"
  const value = editor.getAttributes(block).textAlign as Alignment | undefined
  const alignment = alignments.some((item) => item.value === value)
    ? value!
    : "left"

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <ToolbarButton
          aria-label="Perataan"
          isActive={alignment !== "left"}
          tooltip="Perataan"
          size="sm"
          variant="default"
        >
          <AlignmentIcon alignment={alignment} />
          <CaretDownIcon aria-hidden="true" className="size-4" />
        </ToolbarButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="flex min-w-0 w-10 flex-col items-center gap-1 rounded-[20px] border-[#e5e5e5] bg-white px-2 py-1.5 shadow-[0_4px_12px_rgba(0,0,0,0.14)]"
      >
        {alignments.map((item) => (
          <DropdownMenuItem
            aria-label={item.label}
            className="grid size-6 min-h-6 place-items-center rounded-full p-0 text-[#101010] outline-none data-[highlighted]:bg-black/[0.08]"
            key={item.value}
            onClick={() => {
              const currentBlock = editor.isActive("heading")
                ? "heading"
                : "paragraph"
              editor
                .chain()
                .focus()
                .updateAttributes(currentBlock, { textAlign: item.value })
                .run()
            }}
          >
            <AlignmentIcon alignment={item.value} />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function TableMenu({ editor }: { editor: Editor }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <ToolbarButton
          aria-label="Sisipkan tabel"
          isActive={editor.isActive("table")}
          tooltip="Sisipkan tabel"
          size="sm"
          variant="default"
        >
          <svg
            aria-hidden="true"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            viewBox="0 0 20 20"
          >
            <rect height="12" rx="1.5" width="14" x="3" y="4" />
            <path d="M3 8h14M8 8v8m5-8v8" />
          </svg>
          <CaretDownIcon aria-hidden="true" className="size-4" />
        </ToolbarButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-52">
        <DropdownMenuItem
          disabled={editor.isActive("codeBlock")}
          onClick={() =>
            editor
              .chain()
              .focus()
              .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
              .run()
          }
        >
          Sisipkan tabel
        </DropdownMenuItem>
        <div aria-hidden="true" className="my-1 h-px bg-line" />
        <DropdownMenuItem
          disabled={!editor.can().chain().focus().addRowBefore().run()}
          onClick={() => editor.chain().focus().addRowBefore().run()}
        >
          Sisipkan baris di atas
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={!editor.can().chain().focus().addRowAfter().run()}
          onClick={() => editor.chain().focus().addRowAfter().run()}
        >
          Sisipkan baris di bawah
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={!editor.can().chain().focus().addColumnBefore().run()}
          onClick={() => editor.chain().focus().addColumnBefore().run()}
        >
          Sisipkan kolom sebelum
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={!editor.can().chain().focus().addColumnAfter().run()}
          onClick={() => editor.chain().focus().addColumnAfter().run()}
        >
          Sisipkan kolom setelah
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={!editor.can().chain().focus().deleteRow().run()}
          onClick={() => editor.chain().focus().deleteRow().run()}
        >
          Hapus baris
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={!editor.can().chain().focus().deleteColumn().run()}
          onClick={() => editor.chain().focus().deleteColumn().run()}
        >
          Hapus kolom
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={!editor.can().chain().focus().deleteTable().run()}
          onClick={() => editor.chain().focus().deleteTable().run()}
        >
          Hapus tabel
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function IndentButton({
  editor,
  direction,
}: {
  editor: Editor
  direction: "increase" | "decrease"
}) {
  const block = editor.isActive("listItem")
    ? "listItem"
    : editor.isActive("heading")
      ? "heading"
      : "paragraph"
  const indent = Number(editor.getAttributes(block).indent) || 0
  const increase = direction === "increase"
  const label = increase ? "Tambah inden" : "Kurangi inden"

  return (
    <ToolbarButton
      aria-label={label}
      disabled={editor.isActive("codeBlock")}
      onClick={() => {
        const next = Math.max(0, Math.min(6, indent + (increase ? 1 : -1)))
        editor.chain().focus().updateAttributes(block, { indent: next }).run()
      }}
      tooltip={label}
      size="sm"
      variant="default"
    >
      <svg
        aria-hidden="true"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
        viewBox="0 0 20 20"
      >
        <path d={increase ? "M4 5h12M8 10h8M4 15h12" : "M4 5h12M4 10h8M4 15h12"} />
        <path d={increase ? "m11 8 3 2-3 2" : "m11 8-3 2 3 2"} />
      </svg>
    </ToolbarButton>
  )
}

function VideoEmbedControl({ editor }: { editor: Editor }) {
  const [open, setOpen] = React.useState(false)
  const [snippet, setSnippet] = React.useState("")
  const [error, setError] = React.useState("")

  const close = () => {
    setOpen(false)
    setError("")
  }

  const insertVideo = () => {
    const attributes = parseVideoEmbedSnippet(snippet)
    if (!attributes) {
      setError(
        "Tempelkan satu iframe HTTPS dari YouTube, Vimeo, Twitch, Loom, Wistia, atau Shopify."
      )
      return
    }

    const inserted = editor
      .chain()
      .focus()
      .insertContent({ type: "videoEmbed", attrs: attributes })
      .run()

    if (!inserted) {
      setError("Video tidak dapat disisipkan pada posisi ini.")
      return
    }

    setSnippet("")
    close()
  }

  return (
    <>
      <ToolbarButton
        aria-label="Sisipkan video"
        onClick={() => {
          setError("")
          setOpen(true)
        }}
        tooltip="Sisipkan video"
        size="sm"
        variant="default"
      >
        <svg
          aria-hidden="true"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.6"
          viewBox="0 0 20 20"
        >
          <circle cx="10" cy="10" r="7" />
          <path d="m8.5 7.5 4.5 2.5-4.5 2.5z" />
        </svg>
      </ToolbarButton>
      <Dialog
        buka={open}
        footer={
          <>
            <button
              className="inline-flex h-8 items-center justify-center rounded-full border border-line bg-white px-3 text-[13px] font-medium text-ink hover:bg-[#f5f5f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              onClick={close}
              type="button"
            >
              Batal
            </button>
            <button
              className="inline-flex h-8 items-center justify-center rounded-full bg-[#101010] px-3.5 text-[13px] font-medium text-white hover:bg-[#303030] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              onClick={insertVideo}
              type="button"
            >
              Sisipkan video
            </button>
          </>
        }
        judul="Sisipkan video"
        onTutup={close}
      >
        <p className="text-[13px] leading-5 text-[#4a4a4a]">
          Sisipkan video dengan menempelkan cuplikan tersemat di kotak di bawah
          ini.
        </p>
        <label className="sr-only" htmlFor="menu-video-embed">
          Cuplikan iframe video
        </label>
        <textarea
          aria-describedby={error ? "menu-video-embed-error" : "menu-video-embed-hint"}
          aria-invalid={Boolean(error)}
          className="mt-3 min-h-[120px] w-full resize-y rounded-xl border border-line bg-white p-3 text-[13px] leading-5 text-ink outline-none focus-visible:border-[#5083f0] focus-visible:ring-2 focus-visible:ring-[#5083f0]/10"
          id="menu-video-embed"
          maxLength={12_000}
          onChange={(event) => {
            setSnippet(event.target.value)
            setError("")
          }}
          placeholder="<iframe ...></iframe>"
          value={snippet}
        />
        <p
          className="mt-1.5 text-xs leading-4 text-muted"
          id="menu-video-embed-hint"
        >
          Cuplikan tersemat biasanya diawali dengan “&lt;iframe …”
        </p>
        {error ? (
          <p className="mt-2 text-xs leading-4 text-destructive" id="menu-video-embed-error" role="alert">
            {error}
          </p>
        ) : null}
      </Dialog>
    </>
  )
}

function Toolbar({
  editor,
  sourceMode,
  onToggleSource,
}: {
  editor: Editor
  sourceMode: boolean
  onToggleSource: () => void
}) {
  const block = editor.isActive("listItem")
    ? "listItem"
    : editor.isActive("heading")
      ? "heading"
      : "paragraph"

  const clearFormatting = () => {
    editor
      .chain()
      .focus()
      .unsetAllMarks()
      .updateAttributes(block, { textAlign: "left", indent: 0 })
      .run()
  }

  return (
    <div
      className="flex h-12 shrink-0 items-center overflow-x-auto px-3"
      data-slot="minimal-tiptap-toolbar"
    >
      {sourceMode ? (
        <div className="flex w-full min-w-max justify-end">
          <ToolbarButton
            aria-label="Kembali ke editor visual"
            onClick={onToggleSource}
            tooltip="Kembali ke editor visual"
            size="sm"
            variant="default"
          >
            <CodeIcon aria-hidden="true" className="size-5" />
          </ToolbarButton>
        </div>
      ) : (
        <div className="flex w-full min-w-max items-center gap-0.5">
          <ToolbarButton
            aria-label="Buat teks belum tersedia"
            disabled
            title="Buat teks belum tersedia"
            tooltip="Buat teks"
            size="sm"
            variant="default"
          >
            <svg
              aria-hidden="true"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.5"
              viewBox="0 0 20 20"
            >
              <path d="m10 2 1.8 5.2L17 9l-5.2 1.8L10 16l-1.8-5.2L3 9l5.2-1.8L10 2Z" />
              <path d="m16 13 .8 2.2L19 16l-2.2.8L16 19l-.8-2.2L13 16l2.2-.8L16 13Z" />
            </svg>
          </ToolbarButton>
          <Separator orientation="vertical" className="mx-2 h-7 shrink-0" />
          <SectionOne
            editor={editor}
            activeLevels={[1, 2, 3, 4, 5, 6]}
            size="sm"
            variant="default"
          />
          <Separator orientation="vertical" className="mx-2 h-7 shrink-0" />
          <SectionTwo
            editor={editor}
            activeActions={["bold", "italic", "underline"]}
            mainActionCount={3}
            size="sm"
            variant="default"
          />
          <Separator orientation="vertical" className="mx-2 h-7 shrink-0" />
          <SectionThree editor={editor} size="sm" variant="default" />
          <Separator orientation="vertical" className="mx-2 h-7 shrink-0" />
          <AlignmentMenu editor={editor} />
          <Separator orientation="vertical" className="mx-2 h-7 shrink-0" />
          <SectionFive
            editor={editor}
            activeActions={[]}
            mainActionCount={0}
            size="sm"
            variant="default"
          />
          <VideoEmbedControl editor={editor} />
          <TableMenu editor={editor} />
          <Separator orientation="vertical" className="mx-2 h-7 shrink-0" />
          <SectionFour
            editor={editor}
            activeActions={["bulletList", "orderedList"]}
            mainActionCount={2}
            size="sm"
            variant="default"
          />
          <IndentButton editor={editor} direction="decrease" />
          <IndentButton editor={editor} direction="increase" />
          <Separator orientation="vertical" className="mx-2 h-7 shrink-0" />
          <ToolbarButton
            aria-label="Hapus pemformatan"
            onClick={clearFormatting}
            tooltip="Hapus pemformatan"
            size="sm"
            variant="default"
          >
            <TextNoneIcon aria-hidden="true" className="size-5" />
          </ToolbarButton>
          <ToolbarButton
            aria-label="Tampilkan HTML"
            className="ml-auto"
            isActive={sourceMode}
            onClick={onToggleSource}
            tooltip="Tampilkan HTML"
            size="sm"
            variant="default"
          >
            <CodeIcon aria-hidden="true" className="size-5" />
          </ToolbarButton>
        </div>
      )}
    </div>
  )
}

export const MinimalTiptapEditor = ({
  value,
  onChange,
  className,
  editorContentClassName,
  ...props
}: MinimalTiptapProps) => {
  const editor = useMinimalTiptapEditor({
    value,
    onUpdate: onChange,
    ...props,
  })

  if (!editor) {
    return null
  }

  return (
    <EditorContext.Provider value={{ editor }}>
      <MainMinimalTiptapEditor
        editor={editor}
        className={className}
        editorContentClassName={editorContentClassName}
      />
    </EditorContext.Provider>
  )
}

MinimalTiptapEditor.displayName = "MinimalTiptapEditor"

export default MinimalTiptapEditor

export const MainMinimalTiptapEditor = ({
  editor: providedEditor,
  className,
  editorContentClassName,
}: MinimalTiptapProps & { editor: Editor }) => {
  const { editor } = useTiptapEditor(providedEditor)
  const [sourceMode, setSourceMode] = React.useState(false)
  const [sourceHtml, setSourceHtml] = React.useState("")

  if (!editor) {
    return null
  }

  const toggleSourceMode = () => {
    if (sourceMode) {
      editor.commands.setContent(sourceHtml)
      setSourceMode(false)
      return
    }

    setSourceHtml(editor.getHTML())
    setSourceMode(true)
  }

  return (
    <MeasuredContainer
      as="div"
      name="editor"
      className={cn(
        "border-input min-data-[orientation=vertical]:h-72 flex h-auto w-full flex-col rounded-md border shadow-xs",
        "focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-[3px]",
        className
      )}
    >
      <Toolbar
        editor={editor}
        sourceMode={sourceMode}
        onToggleSource={toggleSourceMode}
      />
      {sourceMode ? (
        <textarea
          aria-label="HTML deskripsi menu"
          className={cn(
            "min-h-[154px] w-full flex-1 resize-none bg-transparent px-6 py-4 font-mono text-[13px] leading-5 text-[#101010] outline-none",
            editorContentClassName
          )}
          maxLength={12_000}
          onChange={(event) => {
            const value = event.target.value
            setSourceHtml(value)
            editor.commands.setContent(value)
          }}
          spellCheck={false}
          value={sourceHtml}
        />
      ) : (
        <>
          <EditorContent
            editor={editor}
            className={cn(
              "minimal-tiptap-editor min-h-[154px] flex-1",
              editorContentClassName
            )}
          />
          <LinkBubbleMenu editor={editor} />
        </>
      )}
    </MeasuredContainer>
  )
}
