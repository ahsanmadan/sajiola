"use client";

import { Editor } from "@tinymce/tinymce-react";
import tinymce from "tinymce/tinymce";
import type { Editor as TinyEditor } from "tinymce";
import {
  ArrowDown01Icon,
  CodeXmlIcon,
  Delete02Icon,
  DeleteColumnIcon,
  DeleteRowIcon,
  Image02Icon,
  InsertColumnLeftIcon,
  InsertColumnRightIcon,
  InsertRowDownIcon,
  InsertRowUpIcon,
  LeftToRightListBulletIcon,
  LeftToRightListNumberIcon,
  Link04Icon,
  MoreHorizontalIcon,
  PlaySquareIcon,
  SparklesIcon,
  TableIcon,
  TextAlignCenterIcon,
  TextAlignLeftIcon,
  TextAlignRightIcon,
  TextBoldIcon,
  TextClearIcon,
  TextColorIcon,
  TextIndentLessIcon,
  TextIndentMoreIcon,
  TextItalicIcon,
  TextUnderlineIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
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
  "Insert/Edit Link": "Sisipkan tautan",
  "URL": "Alamat tautan",
  "Text to display": "Teks yang tampil",
  "Title": "Keterangan",
  "Open link in...": "Dibuka di",
  "Current window": "Halaman yang sama",
  "New window": "Tab baru",
  "Insert/Edit Image": "Sisipkan gambar",
  "Alternative description": "Keterangan gambar",
  "Width": "Lebar",
  "Height": "Tinggi",
  "Constrain proportions": "Kunci perbandingan",
  "Insert/Edit Media": "Sisipkan video",
  "Source": "Alamat",
  "General": "Umum",
  "Embed": "Kode sematan",
  "Advanced": "Lanjutan",
  "Alternative source URL": "Alamat cadangan",
  "Media poster (Image URL)": "Gambar sampul",
  "Paste your embed code below:": "Tempel kode sematannya di sini",
  "Cancel": "Batal",
  "Save": "Simpan",
  "Close": "Tutup",
  "Default": "Bawaan",
  "Disc": "Titik",
  "Circle": "Lingkaran",
  "Square": "Kotak",
  "Lower Alpha": "Huruf kecil",
  "Lower Roman": "Romawi kecil",
  "Upper Alpha": "Huruf besar",
  "Upper Roman": "Romawi besar",
  "Reveal or hide additional toolbar items": "Tombol lainnya",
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
  return `<svg class="ikon-garis" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
}

// Nama bawaan TinyMCE ikut diganti, supaya semua ikon segaya dengan dashboard.
const customTinyMceIcons = [
  ["menu-ai", SparklesIcon],
  ["menu-html-source", CodeXmlIcon],
  ["bold", TextBoldIcon],
  ["italic", TextItalicIcon],
  ["underline", TextUnderlineIcon],
  ["text-color", TextColorIcon],
  ["align-left", TextAlignLeftIcon],
  ["align-center", TextAlignCenterIcon],
  ["align-right", TextAlignRightIcon],
  ["link", Link04Icon],
  ["image", Image02Icon],
  ["embed", PlaySquareIcon],
  ["table", TableIcon],
  ["unordered-list", LeftToRightListBulletIcon],
  ["ordered-list", LeftToRightListNumberIcon],
  ["outdent", TextIndentLessIcon],
  ["indent", TextIndentMoreIcon],
  ["remove-formatting", TextClearIcon],
  ["more-drawer", MoreHorizontalIcon],
  ["chevron-down", ArrowDown01Icon],
  ["checkmark", Tick02Icon],
  ["menu-baris-atas", InsertRowUpIcon],
  ["menu-baris-bawah", InsertRowDownIcon],
  ["menu-kolom-kiri", InsertColumnLeftIcon],
  ["menu-kolom-kanan", InsertColumnRightIcon],
  ["menu-hapus-baris", DeleteRowIcon],
  ["menu-hapus-kolom", DeleteColumnIcon],
  ["menu-hapus-tabel", Delete02Icon],
] as const;

const perataan = [
  { text: "Rata kiri", icon: "align-left", perintah: "JustifyLeft" },
  { text: "Rata tengah", icon: "align-center", perintah: "JustifyCenter" },
  { text: "Rata kanan", icon: "align-right", perintah: "JustifyRight" },
];

/** Tanpa pengaturan apa pun, tulisan rata kiri. */
const perataanKini = (editor: TinyEditor) =>
  perataan.find((p) => editor.queryCommandState(p.perintah)) ?? perataan[0]!;

const pilihanWarna = {
  text: [
    ["Hitam", "#101010"], ["Abu", "#6b6b6b"], ["Hijau", "#2f6b45"], ["Biru", "#1f5fa8"], ["Ungu", "#6b3fa0"],
    ["Merah", "#b3261e"], ["Jingga", "#b8500b"], ["Cokelat", "#7a4a24"], ["Merah muda", "#b0336e"],
  ],
  background: [
    ["Kuning", "#fff2a8"], ["Hijau", "#d9efc2"], ["Biru", "#cfe6fb"], ["Ungu", "#e6dcf7"], ["Merah muda", "#fbd9e4"],
    ["Jingga", "#ffe0bf"], ["Toska", "#c9eee6"], ["Abu", "#e8e8e6"], ["Krem", "#f6ead8"],
  ],
} as const;

export default function MenuDescriptionEditor({
  value,
  onChange,
  id = "menu-field-description",
  placeholder = "Tambahkan deskripsi menu",
  htmlLabel = "HTML deskripsi menu",
  konteks,
  fokus = false,
}: {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  placeholder?: string;
  htmlLabel?: string;
  /** Fakta yang boleh dipakai AI saat menulis. Yang pertama namanya. */
  konteks: Record<string, string>;
  /** Langsung siap diketik, karena dibuka dengan menekan kolomnya. */
  fokus?: boolean;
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
  const [color, setColor] = useState("#101010");
  const [colorLeft, setColorLeft] = useState(0);
  const diam = useReducedMotion();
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
      if (!group.querySelector('[data-mce-name="menuhtmlsource"], [data-mce-name="overflow-button"]')) {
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
    if (!editor || (value && !/^#[0-9a-f]{6}$/i.test(value))) return;
    editor.focus();
    if (bookmarkRef.current) editor.selection.moveToBookmark(bookmarkRef.current);
    if (value) {
      editor.execCommand(colorType === "text" ? "ForeColor" : "HiliteColor", false, value);
      setColor(value);
    } else {
      editor.undoManager.transact(() => {
        editor.formatter.remove(
          colorType === "text" ? "forecolor" : "hilitecolor",
          { value: null },
          undefined,
          true,
        );
      });
      editor.nodeChanged();
    }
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
        auto_focus: fokus ? true : undefined,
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
          "Paragraf=p;Judul 1=h1;Judul 2=h2;Judul 3=h3;Kutipan=blockquote",
        // Semuanya sudah ada di menu Tabel.
        table_toolbar: "",
        advlist_bullet_styles: "default,disc,circle,square",
        advlist_number_styles: "default,lower-alpha,lower-roman,upper-alpha,upper-roman",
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
            fetch: (callback) =>
              callback(
                perataan.map((p) => ({
                  type: "togglemenuitem" as const,
                  text: p.text,
                  icon: p.icon,
                  active: p === perataanKini(editor),
                  onAction: () => editor.execCommand(p.perintah),
                })),
              ),
            onSetup: (api) => {
              const ikuti = () => api.setIcon(perataanKini(editor).icon);
              editor.on("NodeChange", ikuti);
              return () => editor.off("NodeChange", ikuti);
            },
          });
          editor.ui.registry.addMenuButton("menuTable", {
            icon: "table",
            tooltip: "Tabel",
            fetch: (callback) => {
              // Di luar tabel hanya ada satu hal yang bisa dilakukan: memilih ukurannya.
              if (!editor.selection.getNode().closest("table")) {
                callback([
                  {
                    type: "fancymenuitem",
                    fancytype: "inserttable",
                    onAction: ({ numRows, numColumns }) =>
                      editor.execCommand("mceInsertTable", false, {
                        rows: numRows,
                        columns: numColumns,
                      }),
                  },
                ]);
                return;
              }
              const tableAction = (text: string, icon: string, command: string) => ({
                type: "menuitem" as const,
                text,
                icon,
                onAction: () => editor.execCommand(command),
              });
              callback([
                tableAction("Baris di atas", "menu-baris-atas", "mceTableInsertRowBefore"),
                tableAction("Baris di bawah", "menu-baris-bawah", "mceTableInsertRowAfter"),
                tableAction("Kolom di kiri", "menu-kolom-kiri", "mceTableInsertColBefore"),
                tableAction("Kolom di kanan", "menu-kolom-kanan", "mceTableInsertColAfter"),
                { type: "separator" },
                tableAction("Hapus baris", "menu-hapus-baris", "mceTableDeleteRow"),
                tableAction("Hapus kolom", "menu-hapus-kolom", "mceTableDeleteCol"),
                tableAction("Hapus tabel", "menu-hapus-tabel", "mceTableDelete"),
              ]);
            },
          });
          editor.ui.registry.addToggleButton("menuHtmlSource", {
            icon: "menu-html-source",
            tooltip: "Tampilkan HTML",
            // Tombol dibuat ulang setiap laci ponsel dibuka, jadi statusnya dibaca dari ref.
            onSetup: (api) => {
              api.setActive(sourceModeRef.current);
              return () => {};
            },
            onAction: (api) => {
              const next = !sourceModeRef.current;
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
              // Penanda biasa ditulis ke dalam isi dan bisa ikut tersimpan.
              bookmarkRef.current = editor.selection.getBookmark(2, true);
              const kotak = wrapperRef.current?.getBoundingClientRect();
              const tombol = wrapperRef.current
                ?.querySelector('[data-mce-name="menucolor"]')
                ?.getBoundingClientRect();
              if (kotak && tombol) {
                setColorLeft(Math.max(8, Math.min(tombol.left - kotak.left - 16, kotak.width - 256)));
              }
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
    <AnimatePresence>
    {colorOpen ? (
      <motion.div
        animate={{ opacity: 1, scale: 1, y: 0 }}
        aria-label="Warna"
        className="menu-description-color"
        exit={{ opacity: 0, scale: 0.96, transition: { duration: diam ? 0 : 0.12 } }}
        initial={{ opacity: 0, scale: 0.94, y: -6 }}
        role="dialog"
        style={{ left: colorLeft }}
        transition={{ duration: diam ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="menu-description-color-tabs" role="group" aria-label="Jenis warna">
          {(["text", "background"] as const).map((jenis) => (
            <button
              aria-pressed={colorType === jenis}
              key={jenis}
              onClick={() => setColorType(jenis)}
              type="button"
            >
              {colorType === jenis ? (
                <motion.span
                  layoutId={`${id}-jenis-warna`}
                  transition={{ duration: diam ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                />
              ) : null}
              <b>{jenis === "text" ? "Teks" : "Latar"}</b>
            </button>
          ))}
        </div>
        <div className="menu-description-color-presets" key={colorType}>
          <button
            aria-label={colorType === "text" ? "Warna bawaan" : "Tanpa latar"}
            className="tanpa"
            onClick={() => applyColor("")}
            title={colorType === "text" ? "Warna bawaan" : "Tanpa latar"}
            type="button"
          />
          {pilihanWarna[colorType].map(([nama, nilai], index) => (
            <button
              aria-label={nama}
              key={nilai}
              onClick={() => applyColor(nilai)}
              style={{ backgroundColor: nilai, animationDelay: `${(index + 1) * 18}ms` }}
              title={nama}
              type="button"
            />
          ))}
        </div>
        <div className="menu-description-color-value">
          <input
            aria-label="Pilih warna lain"
            onChange={(event) => setColor(event.target.value)}
            type="color"
            value={/^#[0-9a-f]{6}$/i.test(color) ? color : "#101010"}
          />
          <input
            aria-label="Kode warna"
            maxLength={7}
            onChange={(event) => setColor(event.target.value)}
            spellCheck={false}
            value={color}
          />
          <button disabled={!/^#[0-9a-f]{6}$/i.test(color)} onClick={() => applyColor(color)} type="button">
            Pakai
          </button>
        </div>
      </motion.div>
    ) : null}
    </AnimatePresence>
    </div>
  );
}
