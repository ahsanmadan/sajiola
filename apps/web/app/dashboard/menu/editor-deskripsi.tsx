"use client";

import {
  ArrowDown01Icon,
  CodeXmlIcon,
  Image02Icon,
  LeftToRightListBulletIcon,
  LeftToRightListNumberIcon,
  Link04Icon,
  PlaySquareIcon,
  SparklesIcon,
  TableIcon,
  TextAlignLeftIcon,
  TextBoldIcon,
  TextClearIcon,
  TextColorIcon,
  TextIndentLessIcon,
  TextIndentMoreIcon,
  TextItalicIcon,
  TextUnderlineIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import dynamic from "next/dynamic";
import { useState, type ComponentProps } from "react";

const muatEditor = () => import("./menu-description-editor");
const Editor = dynamic(muatEditor, { ssr: false, loading: () => <Bayangan tulisan="" /> });

/** Lebar tiap tombol disamakan dengan editor aslinya. `true` berarti ada panah pilihannya. */
const kelompok: [IconSvgElement, number, boolean?][][] = [
  [[TextBoldIcon, 28], [TextItalicIcon, 28], [TextUnderlineIcon, 28], [TextColorIcon, 28]],
  [[TextAlignLeftIcon, 44, true]],
  [[Link04Icon, 28], [Image02Icon, 28], [PlaySquareIcon, 28], [TableIcon, 44, true]],
  [
    [LeftToRightListBulletIcon, 47, true],
    [LeftToRightListNumberIcon, 47, true],
    [TextIndentLessIcon, 28],
    [TextIndentMoreIcon, 28],
  ],
  [[TextClearIcon, 28]],
];
const sekat = "mr-[3px] flex h-7 shrink-0 gap-px border-r border-[#e5e5e5] pr-[5px] pl-0.5";
const ikonAlat = (icon: IconSvgElement, size = 18) => (
  <HugeiconsIcon icon={icon} size={size} strokeWidth={1.6} />
);

/** Rupa editor saat kosong, supaya tidak ada yang berubah ketika yang asli datang. */
function Bayangan({ tulisan }: { tulisan: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-[204px] w-full flex-col overflow-hidden rounded-[20px] border border-[#e5e5e5] bg-white text-left text-[#4a4a4a] shadow-[0_2px_12px_rgb(0_0_0/4%)]"
    >
      <span className="flex h-9 shrink-0 overflow-hidden px-3 pt-2">
        <span className={sekat}>
          <span className="grid size-7 place-items-center">{ikonAlat(SparklesIcon)}</span>
        </span>
        <span className={sekat}>
          <span className="flex h-7 w-[98px] items-center justify-between rounded-[9px] bg-[#f4f5f3] pr-[7px] pl-[11px] text-[13px] font-medium">
            Paragraf
            {ikonAlat(ArrowDown01Icon, 13)}
          </span>
        </span>
        {kelompok.map((alat, i) => (
          <span className={sekat} key={i}>
            {alat.map(([icon, lebar, pilihan], k) => (
              <span className="flex h-7 items-center justify-evenly" key={k} style={{ width: lebar }}>
                {ikonAlat(icon)}
                {pilihan ? ikonAlat(ArrowDown01Icon, 13) : null}
              </span>
            ))}
          </span>
        ))}
        <span className="ml-auto grid size-7 shrink-0 place-items-center">{ikonAlat(CodeXmlIcon)}</span>
      </span>
      <span className="px-5 pt-3 font-[Arial,sans-serif] text-sm leading-[1.4] text-[#606060]">{tulisan}</span>
    </span>
  );
}

/**
 * Editornya 431 KB, jadi baru diambil saat akan dipakai. Yang sudah ada isinya
 * langsung memakai editor asli supaya formatnya tampil.
 */
export function EditorDeskripsi(props: ComponentProps<typeof Editor>) {
  const { value, id = "menu-field-description", placeholder = "Tambahkan deskripsi menu" } = props;
  const [terpasang, setTerpasang] = useState(value !== "");
  const [ditekan, setDitekan] = useState(false);
  // Sekali terpasang, tetap terpasang walau tulisannya dihapus habis.
  if (value !== "" && !terpasang) setTerpasang(true);
  if (terpasang) return <Editor {...props} fokus={ditekan} />;
  return (
    <button
      className="block w-full cursor-text rounded-[20px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      id={id}
      onClick={() => {
        setDitekan(true);
        setTerpasang(true);
      }}
      onFocus={muatEditor}
      onPointerEnter={muatEditor}
      type="button"
    >
      <Bayangan tulisan={placeholder} />
    </button>
  );
}
