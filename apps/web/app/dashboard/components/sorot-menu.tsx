"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * Satu latar yang meluncur mengikuti kursor di antara semua `[data-sorot]`. Di tempat kosong ia
 * diam di menu terakhir, dan saat kursor keluar ia memudar di tempat, tidak terbang ke menu aktif.
 * Sengaja tanpa state: yang bergerak hanya transform satu elemen, React tidak ikut merender.
 */
export function useSorotMenu(halaman: string) {
  const wadah = useRef<HTMLElement>(null);
  const latar = useRef<HTMLSpanElement>(null);
  const disorot = useRef<Element | null>(null);

  const sorot = (menu: Element | null) => {
    const w = wadah.current;
    const l = latar.current;
    if (!w || !l) return;

    if (disorot.current !== menu) disorot.current?.removeAttribute("data-disorot");
    disorot.current = menu;
    w.toggleAttribute("data-menyorot", menu !== null && !menu.querySelector(".sorot-aktif"));
    l.toggleAttribute("data-tampil", menu !== null);
    if (!menu) return;

    menu.setAttribute("data-disorot", "");
    const a = w.getBoundingClientRect();
    const b = menu.getBoundingClientRect();
    const baruMuncul = getComputedStyle(l).opacity === "0";
    if (baruMuncul) l.style.transition = "none";
    l.style.width = `${b.width}px`;
    l.style.height = `${b.height}px`;
    l.style.transform = `translate(${b.left - a.left + w.scrollLeft}px, ${b.top - a.top + w.scrollTop}px)`;
    if (baruMuncul) {
      l.getBoundingClientRect();
      l.style.transition = "";
    }
  };

  // Menu bisa bergeser, menjadi aktif, atau hilang setelah pindah halaman dan saat menciut.
  const ukurUlang = () => {
    const menu = disorot.current;
    if (menu) sorot(menu.isConnected && menu.getClientRects().length > 0 ? menu : null);
  };
  useLayoutEffect(ukurUlang, [halaman]);

  return {
    sorotan: <span aria-hidden="true" className="sorot-menu" ref={latar} />,
    wadah: {
      ref: wadah as React.RefObject<never>,
      onPointerLeave: () => sorot(null),
      onPointerOver: (e: React.PointerEvent) => {
        const menu = (e.target as Element).closest("[data-sorot]");
        if (menu && menu !== disorot.current && e.pointerType === "mouse") sorot(menu);
      },
      onTransitionEnd: (e: React.TransitionEvent) => {
        if (e.propertyName === "height" || e.propertyName.startsWith("padding")) ukurUlang();
      },
    },
  };
}
