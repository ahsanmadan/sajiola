"use client";

import { Component, type ReactNode, type RefObject } from "react";

interface Letak {
  /** Titik tengah di dalam wadahnya. */
  x: number;
  y: number;
  lebar: number;
  el: HTMLElement;
}
interface Potret {
  ubin: Map<string, Letak>;
  tumpuk: Map<string, Letak>;
}

const halus = "cubic-bezier(0.22, 1, 0.36, 1)";
const tenang = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function potret(wadah: HTMLElement): Potret {
  const w = wadah.getBoundingClientRect();
  const hasil: Potret = { ubin: new Map(), tumpuk: new Map() };
  for (const el of wadah.querySelectorAll<HTMLElement>("[data-ubin],[data-tumpuk]")) {
    const r = el.getBoundingClientRect();
    const id = el.dataset.ubin ?? el.dataset.tumpuk!;
    const peta = el.dataset.ubin ? hasil.ubin : hasil.tumpuk;
    // Satu gambar bisa berada di dua tumpukan. Yang pertama menjadi asalnya.
    if (peta.has(id)) continue;
    peta.set(id, {
      x: r.left - w.left + r.width / 2,
      y: r.top - w.top + wadah.scrollTop + r.height / 2,
      lebar: r.width,
      el,
    });
  }
  return hasil;
}

/**
 * Menggeser petak dari tempat lamanya saat susunannya berubah. Animasinya
 * dijalankan browser, jadi petaknya sendiri tidak membawa mesin animasi.
 */
export class Luncuran extends Component<{
  wadah: RefObject<HTMLElement | null>;
  /** Berubah tiap kali letak petaknya berubah. */
  susunan: string;
  /** Album, urutan, dan pencarian yang sedang dibuka. */
  tampilan: string;
  children: ReactNode;
}> {
  override getSnapshotBeforeUpdate(lama: Luncuran["props"]) {
    const { wadah, susunan } = this.props;
    return lama.susunan !== susunan && wadah.current && !tenang() ? potret(wadah.current) : null;
  }

  override componentDidUpdate(lama: Luncuran["props"], _: unknown, asal: Potret | null) {
    if (!asal) return;
    const pindah = lama.tampilan !== this.props.tampilan;
    // Menunggu daftarnya selesai memilih petak di sekitar layar, masih sebelum layar digambar.
    queueMicrotask(() => {
      const wadah = this.props.wadah.current;
      if (wadah) jalankan(wadah, asal, pindah);
    });
  }

  override render() {
    return this.props.children;
  }
}

function jalankan(wadah: HTMLElement, asal: Potret, pindah: boolean) {
  const kini = potret(wadah);
  const layar = window.innerHeight;
  let baru = 0;
  const gerak = (l: Letak, dari: Letak | undefined) => {
    if (dari && Math.abs(dari.y - l.y) < layar) {
      const [x, y] = [dari.x - l.x, dari.y - l.y];
      if (Math.abs(x) < 1 && Math.abs(y) < 1) return;
      l.el.animate(
        [
          { translate: `${x}px ${y}px`, scale: dari.lebar / l.lebar },
          { translate: "0px 0px", scale: 1 },
        ],
        { duration: 440, easing: halus },
      );
    } else {
      l.el.animate([{ opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1 }], {
        delay: Math.min(baru++, 20) * 12,
        duration: 440,
        easing: halus,
        fill: "backwards",
      });
    }
  };
  for (const [id, l] of kini.ubin) gerak(l, asal.ubin.get(id) ?? asal.tumpuk.get(id));
  if (pindah) {
    for (const [id, l] of kini.tumpuk) {
      const dari = asal.ubin.get(id);
      if (dari) gerak(l, dari);
    }
    return;
  }
  // Petak yang baru dihapus mengecil di tempatnya. Penghapusan banyak langsung hilang.
  const pergi = [...asal.ubin].filter(([id, { el }]) => !el.isConnected && !kini.ubin.has(id));
  if (pergi.length > 12) return;
  for (const [, { el, x, y, lebar }] of pergi) {
    el.inert = true;
    el.style.cssText = `position:absolute;left:${x - lebar / 2}px;top:${y - lebar / 2}px;width:${lebar}px`;
    wadah.append(el);
    const selesai = () => el.remove();
    el.animate([{}, { opacity: 0, scale: 0.5 }], { duration: 200, easing: "ease-out" }).finished.then(
      selesai,
      selesai,
    );
  }
}

/** Gambar besar berangkat dari petaknya, tanpa membuat fotonya gepeng. */
export function terbangDariPetak(el: HTMLElement, petak: DOMRect) {
  if (tenang()) return;
  const r = el.getBoundingClientRect();
  const sisi = Math.min(r.width, r.height);
  const skala = petak.width / sisi;
  el.animate(
    [
      {
        translate: `${petak.x + petak.width / 2 - r.x - r.width / 2}px ${petak.y + petak.height / 2 - r.y - r.height / 2}px`,
        scale: skala,
        clipPath: `inset(${(r.height - sisi) / 2}px ${(r.width - sisi) / 2}px round ${14 / skala}px)`,
      },
      { translate: "0px 0px", scale: 1, clipPath: "inset(0px 0px round 14px)" },
    ],
    { duration: 440, easing: halus },
  );
}

/** Petak kembali dari tempat gambar besarnya saat ditutup. */
export function pulangKePetak(el: HTMLElement, besar: DOMRect) {
  if (tenang()) return;
  const r = el.getBoundingClientRect();
  el.animate(
    [
      {
        translate: `${besar.x + besar.width / 2 - r.x - r.width / 2}px ${besar.y + besar.height / 2 - r.y - r.height / 2}px`,
        scale: Math.min(besar.width, besar.height) / r.width,
        zIndex: 1,
      },
      { translate: "0px 0px", scale: 1, zIndex: 1 },
    ],
    { duration: 440, easing: halus },
  );
}
