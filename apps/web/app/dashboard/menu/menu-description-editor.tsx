"use client";

import { Editor } from "@tinymce/tinymce-react";
import tinymce from "tinymce/tinymce";
import type { Editor as TinyEditor } from "tinymce";
import { CodeXmlIcon, SparklesIcon } from "@hugeicons/core-free-icons";
import { useEffect, useRef, useState } from "react";
import "tinymce/models/dom";
import "tinymce/themes/silver";
import "tinymce/icons/default";
import "tinymce/skins/ui/oxide/skin.css";
import "tinymce/plugins/advlist";
import "tinymce/plugins/image";
import "tinymce/plugins/link";
import "tinymce/plugins/lists";
import "tinymce/plugins/media";
import "tinymce/plugins/table";
import "tinymce/plugins/autoresize";
import { keHtml } from "../asisten/uraian";
import { TulisDeskripsi, type Sasaran } from "./tulis-deskripsi";
import "./menu-description-editor.css";

tinymce.addI18n("id", {
  "Paragraph": "Paragraf",
  "Headings": "Judul",
  "Heading 1": "Judul 1",
  "Heading 2": "Judul 2",
  "Heading 3": "Judul 3",
  "Heading 4": "Judul 4",
  "Heading 5": "Judul 5",
  "Heading 6": "Judul 6",
  "Bold": "Tebal",
  "Italic": "Miring",
  "Underline": "Garis bawah",
  "Text color": "Warna teks",
  "Background color": "Warna latar belakang",
  "Align left": "Rata kiri",
  "Align center": "Rata tengah",
  "Align right": "Rata kanan",
  "Insert/edit link": "Sisipkan tautan",
  "Insert/edit image": "Sisipkan gambar",
  "Insert/edit media": "Sisipkan video",
  "Table": "Tabel",
  "Bullet list": "Daftar berpoin",
  "Numbered list": "Daftar bernomor",
  "Decrease indent": "Kurangi inden",
  "Increase indent": "Tambah inden",
  "Clear formatting": "Hapus pemformatan",
});

function tinyMceIconSvg(icon: typeof SparklesIcon) {
  const paths = icon
    .map(([tag, attributes]) => {
      const props = Object.entries(attributes)
        .filter(([name]) => name !== "key")
        .map(([name, value]) => {
          const attribute = name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
          return `${attribute}="${String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"`;
        })
        .join(" ");
      return `<${tag}${props ? ` ${props}` : ""} />`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
}

const customTinyMceIcons = [
  ["menu-ai", SparklesIcon],
  ["menu-html-source", CodeXmlIcon],
] as const;

export default function MenuDescriptionEditor({
  value,
  onChange,
  id = "menu-field-description",
  placeholder = "Tambahkan deskripsi menu",
  htmlLabel = "HTML deskripsi menu",
  konteks,
}: {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  placeholder?: string;
  htmlLabel?: string;
  /** Fakta yang boleh dipakai AI saat menulis. Yang pertama namanya. */
  konteks: Record<string, string>;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<TinyEditor | null>(null);
  const bookmarkRef = useRef<ReturnType<TinyEditor["selection"]["getBookmark"]> | null>(null);
  const sourceTextareaRef = useRef<HTMLTextAreaElement>(null);
  const sourceGutterRef = useRef<HTMLDivElement>(null);
  const valueRef = useRef(value);
  const onChangeRef = useRef(onChange);
  const sourceValueRef = useRef(value);
  const sourceModeRef = useRef(false);
  const previousSourceModeRef = useRef(false);
  const [colorOpen, setColorOpen] = useState(false);
  const [colorType, setColorType] = useState<"text" | "background">("text");
  const [color, setColor] = useState("#000000");
  const [sasaran, setSasaran] = useState<Sasaran | null>(null);
  const tandaiTombolAi = useRef<(nyala: boolean) => void>(() => {});
  const [sourceMode, setSourceMode] = useState(false);
  const [sourceValue, setSourceValue] = useState(value);
  valueRef.current = value;
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!colorOpen) return;
    const close = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setColorOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setColorOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [colorOpen]);

  useEffect(() => {
    const toolbar = wrapperRef.current?.querySelector(".tox-toolbar__primary");
    if (!toolbar) return;
    toolbar.querySelectorAll<HTMLElement>(".tox-toolbar__group").forEach((group) => {
      if (!group.querySelector('[data-mce-name="menuhtmlsource"]')) {
        group.inert = sourceMode;
      }
    });
  }, [sourceMode]);

  useEffect(() => {
    if (previousSourceModeRef.current === sourceMode) return;
    previousSourceModeRef.current = sourceMode;
    if (sourceMode) sourceTextareaRef.current?.focus();
    else editorRef.current?.focus();
  }, [sourceMode]);

  useEffect(() => {
    if (sourceMode) return;
    sourceValueRef.current = value;
    setSourceValue(value);
  }, [sourceMode, value]);

  useEffect(() => tandaiTombolAi.current(sasaran !== null), [sasaran]);

  function bukaTulis(editor: TinyEditor) {
    setColorOpen(false);
    const dipilih = editor.selection.getContent({ format: "text" }).trim();
    bookmarkRef.current = editor.selection.getBookmark(2, true);
    setSasaran({
      teks: dipilih || editor.getContent({ format: "text" }).trim(),
      sebagian: dipilih !== "",
      // Gambar, video, dan tabel tidak ikut dibaca AI, jadi jangan sampai terhapus.
      bolehGanti: !editor.getBody().querySelector("img, iframe, video, table"),
    });
  }

  function tutupTulis() {
    setSasaran(null);
    editorRef.current?.focus();
  }

  function terapkan(teks: string, cara: "ganti" | "tambah") {
    const editor = editorRef.current;
    if (!editor || !sasaran) return;
    const html = keHtml(teks);
    // Satu langkah, supaya Ctrl Z mengembalikan tulisan sebelumnya.
    editor.undoManager.transact(() => {
      if (cara === "ganti" && sasaran.sebagian) {
        if (bookmarkRef.current) editor.selection.moveToBookmark(bookmarkRef.current);
        // Potongan di tengah kalimat tidak boleh memecah paragrafnya.
        const satu = /^<p>((?:(?!<p>).)*)<\/p>$/s.exec(html);
        editor.insertContent(satu ? satu[1]! : html);
      } else {
        editor.setContent(cara === "ganti" || (!sasaran.teks && sasaran.bolehGanti) ? html : editor.getContent() + html);
      }
    });
    valueRef.current = editor.getContent();
    onChangeRef.current(valueRef.current);
    tutupTulis();
  }

  const applyColor = (value: string) => {
    const editor = editorRef.current;
    if (!editor || !/^#[0-9a-f]{6}$/i.test(value)) return;
    editor.focus();
    if (bookmarkRef.current) editor.selection.moveToBookmark(bookmarkRef.current);
    editor.execCommand(colorType === "text" ? "ForeColor" : "HiliteColor", false, value);
    setColor(value);
    setColorOpen(false);
  };

  return (
    <div
      className="menu-description-editor"
      data-ai={sasaran ? "true" : undefined}
      data-source-mode={sourceMode ? "true" : undefined}
      ref={wrapperRef}
    >
    <Editor
      id={id}
      licenseKey="gpl"
      onEditorChange={(html) => {
        if (sourceModeRef.current) return;
        valueRef.current = html;
        onChangeRef.current(html);
      }}
      value={value}
      init={{
        min_height: 204,
        max_height: 330,
        autoresize_bottom_margin: 24,
        menubar: false,
        statusbar: false,
        branding: false,
        resize: false,
        skin: false,
        content_css: false,
        language: "id",
        block_formats:
          "Paragraf=p;Judul 1=h1;Judul 2=h2;Judul 3=h3;Judul 4=h4;Judul 5=h5;Judul 6=h6;Kutipan blok=blockquote",
        plugins: "autoresize advlist image link lists media table",
        setup: (editor) => {
          editorRef.current = editor;
          for (const [name, icon] of customTinyMceIcons) {
            editor.ui.registry.addIcon(name, tinyMceIconSvg(icon));
          }
          editor.ui.registry.addToggleButton("menuAi", {
            icon: "menu-ai",
            tooltip: "Tulis dengan AI",
            onAction: (api) => (api.isActive() ? tutupTulis() : bukaTulis(editor)),
            onSetup: (api) => {
              tandaiTombolAi.current = api.setActive;
              return () => {
                tandaiTombolAi.current = () => {};
              };
            },
          });
          editor.ui.registry.addMenuButton("menuAlignment", {
            icon: "align-left",
            tooltip: "Perataan",
            fetch: (callback) => {
              callback([
                {
                  type: "menuitem",
                  text: "Rata kiri",
                  icon: "align-left",
                  onAction: () => editor.execCommand("JustifyLeft"),
                },
                {
                  type: "menuitem",
                  text: "Rata tengah",
                  icon: "align-center",
                  onAction: () => editor.execCommand("JustifyCenter"),
                },
                {
                  type: "menuitem",
                  text: "Rata kanan",
                  icon: "align-right",
                  onAction: () => editor.execCommand("JustifyRight"),
                },
              ]);
            },
          });
          editor.ui.registry.addMenuButton("menuTable", {
            icon: "table",
            tooltip: "Tabel",
            fetch: (callback) => {
              const inTable = Boolean(editor.selection.getNode().closest("table"));
              const tableAction = (text: string, command: string) => ({
                type: "menuitem" as const,
                text,
                enabled: inTable,
                onAction: () => editor.execCommand(command),
              });
              callback([
                {
                  type: "nestedmenuitem",
                  text: "Sisipkan tabel",
                  getSubmenuItems: () => [
                    {
                      type: "fancymenuitem",
                      fancytype: "inserttable",
                      onAction: ({ numRows, numColumns }) =>
                        editor.execCommand("mceInsertTable", false, {
                          rows: numRows,
                          columns: numColumns,
                        }),
                    },
                  ],
                },
                { type: "separator" },
                tableAction("Sisipkan baris di atas", "mceTableInsertRowBefore"),
                tableAction("Sisipkan baris di bawah", "mceTableInsertRowAfter"),
                tableAction("Sisipkan kolom sebelum", "mceTableInsertColBefore"),
                tableAction("Sisipkan kolom setelah", "mceTableInsertColAfter"),
                { type: "separator" },
                tableAction("Hapus baris", "mceTableDeleteRow"),
                tableAction("Hapus kolom", "mceTableDeleteCol"),
                tableAction("Hapus tabel", "mceTableDelete"),
              ]);
            },
          });
          editor.ui.registry.addToggleButton("menuHtmlSource", {
            icon: "menu-html-source",
            tooltip: "Tampilkan HTML",
            onAction: (api) => {
              const next = !api.isActive();
              api.setActive(next);
              sourceModeRef.current = next;
              if (next) {
                setColorOpen(false);
                setSasaran(null);
                sourceValueRef.current = valueRef.current;
                setSourceValue(valueRef.current);
              } else {
                onChangeRef.current(sourceValueRef.current);
              }
              setSourceMode(next);
            },
          });
          editor.ui.registry.addButton("menuColor", {
            icon: "text-color",
            tooltip: "Warna",
            onAction: () => {
              bookmarkRef.current = editor.selection.getBookmark();
              setColorOpen((open) => !open);
            },
          });
        },
        toolbar:
          "menuAi | blocks | bold italic underline menuColor | menuAlignment | link image media menuTable | bullist numlist outdent indent | removeformat | menuHtmlSource",
        toolbar_mode: "sliding",
         placeholder,
        content_style:
          "body { font-family: Arial, sans-serif; font-size: 14px; line-height: 1.4; margin: 12px 20px; color: #101010; } body[data-mce-placeholder]:not(.mce-visualblocks)::before { content: attr(data-mce-placeholder); position: absolute; color: #606060; pointer-events: none; } img, iframe { max-width: 100%; }",
      }}
    />
    {sasaran ? (
      <TulisDeskripsi
        konteks={konteks}
        onTerapkan={terapkan}
        onTutup={tutupTulis}
        sasaran={sasaran}
      />
    ) : null}
    {sourceMode ? (
      <div className="menu-description-source">
        <div aria-hidden="true" className="menu-description-source-gutter" ref={sourceGutterRef}>
          {Array.from(
            { length: Math.max(1, sourceValue.split(/\r\n|\r|\n/).length) },
            (_, index) => (
              <div key={index}>{index + 1}</div>
            ),
          )}
        </div>
        <textarea
          aria-label={htmlLabel}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          onChange={(event) => {
            const html = event.currentTarget.value;
            sourceValueRef.current = html;
            setSourceValue(html);
            onChangeRef.current(html);
          }}
          onScroll={(event) => {
            if (sourceGutterRef.current) {
              sourceGutterRef.current.scrollTop = event.currentTarget.scrollTop;
            }
          }}
          ref={sourceTextareaRef}
          spellCheck={false}
          value={sourceValue}
          wrap="off"
        />
      </div>
    ) : null}
    {colorOpen ? (
      <div className="menu-description-color" role="dialog" aria-label="Warna">
        <div className="menu-description-color-tabs" role="group" aria-label="Jenis warna">
          <button
            aria-pressed={colorType === "text"}
            onClick={() => setColorType("text")}
            type="button"
          >
            Teks
          </button>
          <button
            aria-pressed={colorType === "background"}
            onClick={() => setColorType("background")}
            type="button"
          >
            Latar belakang
          </button>
        </div>
        <label className="menu-description-color-picker">
          <span>Pilih warna</span>
          <input
            aria-label="Pilih warna"
            onChange={(event) => setColor(event.target.value)}
            type="color"
            value={/^#[0-9a-f]{6}$/i.test(color) ? color : "#000000"}
          />
        </label>
        <label className="menu-description-color-value">
          <span>Nilai warna</span>
          <input
            aria-label="Nilai warna"
            maxLength={7}
            onChange={(event) => setColor(event.target.value)}
            value={color}
          />
          <button disabled={!/^#[0-9a-f]{6}$/i.test(color)} onClick={() => applyColor(color)} type="button">
            Terapkan
          </button>
        </label>
        <div className="menu-description-color-presets">
          {[
            "#ff2a00", "#ff8000", "#ffff00", "#80ff00", "#00aaff", "#2b00ff", "#ff00ff",
            "#000000", "#404040", "#808080", "#b3b3b3", "#cccccc", "#e6e6e6", "#ffffff",
          ].map((value) => (
            <button
              aria-label={`Warna ${value}`}
              key={value}
              onClick={() => applyColor(value)}
              style={{ backgroundColor: value }}
              type="button"
            />
          ))}
        </div>
      </div>
    ) : null}
    </div>
  );
}
