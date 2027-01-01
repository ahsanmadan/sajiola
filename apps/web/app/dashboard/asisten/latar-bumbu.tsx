"use client";

import {
  BananaIcon,
  CarrotIcon,
  ChefHatIcon,
  ChickenThighsIcon,
  CookingPotIcon,
  CornIcon,
  EggFriedIcon,
  FishFoodIcon,
  KitchenUtensilsIcon,
  Leaf01Icon,
  NoodlesIcon,
  PepperIcon,
  RiceBowl01Icon,
  ServingFoodIcon,
  SpoonAndForkIcon,
  TeaIcon,
} from "@hugeicons/core-free-icons";
import { useEffect, useRef } from "react";

const gambar = [
  ChefHatIcon,
  CookingPotIcon,
  RiceBowl01Icon,
  NoodlesIcon,
  CarrotIcon,
  Leaf01Icon,
  EggFriedIcon,
  FishFoodIcon,
  PepperIcon,
  SpoonAndForkIcon,
  CornIcon,
  TeaIcon,
  ChickenThighsIcon,
  ServingFoodIcon,
  BananaIcon,
  KitchenUtensilsIcon,
];

const SEL = 52;
const SISI = gambar.length * SEL;

/** Satu gambar yang diulang, supaya panelnya tidak menggerakkan ratusan ikon saat dibuka. */
function susunMotif() {
  const ikon = gambar.map((isi, i) => {
    const bentuk = isi
      .map(([elemen, sifat]) => {
        const teks = Object.entries(sifat)
          .filter(([nama]) => nama !== "key")
          .map(([nama, nilai]) => {
            const tulis = nama.replace(/[A-Z]/g, (h) => `-${h.toLowerCase()}`);
            return `${tulis}="${String(nilai).replace("currentColor", "#35684a")}"`;
          });
        return `<${elemen} ${teks.join(" ")}/>`;
      })
      .join("");
    return `<g id="i${i}">${bentuk}</g>`;
  });
  const letak = gambar.flatMap((_, k) =>
    gambar.map((_, b) => {
      const x = k * SEL + 14;
      const y = b * SEL + 14 + (k % 2 ? 9 : 0);
      const putar = ((k * 31 + b * 47) % 50) - 25;
      return `<use href="#i${(k * 7 + b * 5) % gambar.length}" transform="translate(${x} ${y}) rotate(${putar} 12 12)"/>`;
    }),
  );
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SISI}" height="${SISI}" fill="none" stroke="#35684a" stroke-width="1.5"><defs>${ikon.join("")}</defs>${letak.join("")}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

let motif: string | undefined;

/** Motif bahan dan alat dapur di belakang isi panel. Yang dekat kursor menyala. */
export function LatarBumbu() {
  const sorot = useRef<HTMLDivElement>(null);
  motif ??= susunMotif();

  useEffect(() => {
    const el = sorot.current;
    const panel = el?.closest("aside");
    if (!el || !panel) return;
    const ikuti = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const kotak = panel.getBoundingClientRect();
      el.style.setProperty("--x", `${event.clientX - kotak.left}px`);
      el.style.setProperty("--y", `${event.clientY - kotak.top}px`);
      el.classList.add("menyala");
    };
    const padam = () => el.classList.remove("menyala");
    panel.addEventListener("pointermove", ikuti);
    panel.addEventListener("pointerleave", padam);
    return () => {
      panel.removeEventListener("pointermove", ikuti);
      panel.removeEventListener("pointerleave", padam);
    };
  }, []);

  return (
    <div aria-hidden="true" className="latar-bumbu">
      <div style={{ backgroundImage: motif }} />
      <div className="sorot" ref={sorot} style={{ backgroundImage: motif }} />
    </div>
  );
}
