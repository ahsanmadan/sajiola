"use client";

import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { useId, useLayoutEffect, useRef } from "react";

/** Letak penanda yang baru saja dilepas, dibaca penggantinya di pembaruan yang sama. */
const letakLama = new Map<string, { x: number; lebar: number }>();

/**
 * Penanda pilihan di dalam tombol yang aktif. Bergeser dari tombol sebelumnya dengan
 * `id` yang sama. Geserannya lewat Web Animations supaya tetap jalan saat isi halaman
 * di bawahnya sedang disusun.
 */
function Penanda({ id, className }: { id: string; className: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const wadah = el?.parentElement?.parentElement;
    if (!el || !wadah) return;
    const ukur = () => {
      const { x, width } = el.getBoundingClientRect();
      return { x: x - wadah.getBoundingClientRect().x, lebar: width };
    };
    const dari = letakLama.get(id);
    let gerak: Animation | undefined;
    if (dari && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const ke = ukur();
      gerak = el.animate(
        {
          transform: [
            `translateX(${dari.x - ke.x}px) scaleX(${dari.lebar / ke.lebar})`,
            "translateX(0) scaleX(1)",
          ],
        },
        { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    }
    return () => {
      letakLama.set(id, ukur());
      gerak?.cancel();
      queueMicrotask(() => letakLama.delete(id));
    };
  }, [id]);
  return <span aria-hidden="true" className={`origin-left ${className}`} ref={ref} />;
}

/** Garis bawah tab yang sedang dibuka. */
export function GarisTab({ id }: { id: string }) {
  return <Penanda className="absolute inset-x-0 bottom-0 h-0.5 bg-black" id={id} />;
}

/** Pilihan satu dari beberapa. Penandanya bergeser ke pilihan yang ditekan. */
export function Segmen<T extends string>({
  label,
  nilai,
  pilihan,
  onUbah,
  className = "",
}: {
  label: string;
  nilai: T;
  pilihan: readonly { nilai: T; label: string; ikon?: IconSvgElement }[];
  onUbah: (nilai: T) => void;
  className?: string;
}) {
  const id = useId();
  return (
    <div
      aria-label={label}
      className={`isolate inline-flex w-max max-w-full items-center rounded-full bg-[#eceeec] p-0.5 ${className}`}
      role="group"
    >
      {pilihan.map((p) => {
        const aktif = p.nilai === nilai;
        return (
          <button
            aria-pressed={aktif}
            className={`relative inline-flex h-7 min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-md:h-9 motion-reduce:transition-none ${aktif ? "text-ink" : "text-muted hover:text-ink"}`}
            key={p.nilai}
            onClick={() => onUbah(p.nilai)}
            type="button"
          >
            {aktif ? (
              <Penanda
                className="absolute inset-0 -z-10 rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.14)]"
                id={id}
              />
            ) : null}
            {p.ikon ? <HugeiconsIcon aria-hidden="true" icon={p.ikon} size={16} strokeWidth={1.5} /> : null}
            {p.label}
          </button>
        );
      })}
    </div>
  );
}
