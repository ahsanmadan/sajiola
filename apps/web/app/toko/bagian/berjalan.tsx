"use client";

import { Pause, Play } from "@phosphor-icons/react";
import {
  useMotionValueEvent,
  useScroll,
  useSpring,
  useVelocity,
} from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { fokus, gayaLatar, judul } from "../../_pelanggan/gaya";
import { useTenang } from "../../_pelanggan/gerak";
import type { MenuKatalog } from "../components/data-toko";
import { Hidangan } from "../components/petak-menu";
import { PetunjukEditor, useEtalase, type PropsBagian } from "./konteks";

// Kecepatan dasar, sama di layar mana pun.
const KECEPATAN_PX_DETIK = 70;
// Satu kelompok harus lebih lebar dari layar 1920px. Huruf terkecil 36px,
// jadi kelompok dihitung dalam em supaya tetap cukup di ukuran itu.
const LEBAR_MINIMAL_EM = 1920 / 36;
// Taksiran lebar dalam em. Sengaja dilebihkan agar kelompok tidak kurang lebar.
const EM_PER_HURUF = 0.62;
const EM_JARAK = 0.4;
const EM_GAMBAR = 1.45;
// Laju bertambah 1x setiap 500px/detik gulir, dibatasi 1 sampai 5.
const GULIR_PER_LAJU = 500;
const LAJU_MAKS = 5;

interface Satuan {
  teks: string;
  menu: MenuKatalog | null;
}

function bangunKelompok(butir: string[], katalog: MenuKatalog[]): Satuan[] {
  if (butir.length === 0) return [];
  const hasil: Satuan[] = [];
  let lebar = 0;
  for (let i = 0; lebar < LEBAR_MINIMAL_EM; i++) {
    const teks = butir[i % butir.length];
    const menu = katalog.length > 0 ? katalog[i % katalog.length] : null;
    hasil.push({ teks, menu });
    lebar += teks.length * EM_PER_HURUF + EM_JARAK + (menu ? EM_GAMBAR : 0);
  }
  return hasil;
}

const lajuDari = (kecepatan: number) =>
  Math.min(LAJU_MAKS, Math.max(1, 1 + Math.abs(kecepatan) / GULIR_PER_LAJU));

/** Teks berjalan: tulisan atau nama kategori menu yang bergerak terus. */
export function TeksBerjalan({ bagian }: PropsBagian) {
  const { toko } = useEtalase();
  const { bidang } = gayaLatar[bagian.latar];
  const teks = bagian.atur.teks?.trim() ?? "";
  const katalog = toko.katalog;

  const butir = useMemo(() => {
    if (teks) return [teks];
    return Array.from(
      new Set(katalog.map((m) => m.kategori.trim()).filter(Boolean)),
    );
  }, [teks, katalog]);
  const kelompok = useMemo(() => bangunKelompok(butir, katalog), [butir, katalog]);
  const ada = kelompok.length > 0;

  const elemenRef = useRef<HTMLElement>(null);
  const trekRef = useRef<HTMLDivElement>(null);
  const animasiRef = useRef<Animation | null>(null);
  const [dijeda, setDijeda] = useState(false);
  const [kursor, setKursor] = useState(false);
  const [terlihat, setTerlihat] = useState(true);

  const kurangiGerak = useTenang();

  const { scrollY } = useScroll();
  const kecepatanGulir = useVelocity(scrollY);
  const kecepatanHalus = useSpring(kecepatanGulir, {
    stiffness: 140,
    damping: 26,
  });

  useMotionValueEvent(kecepatanHalus, "change", (kecepatan) => {
    const animasi = animasiRef.current;
    if (animasi) animasi.playbackRate = lajuDari(kecepatan);
  });

  useEffect(() => {
    const elemen = elemenRef.current;
    if (!elemen) return;
    const pengamat = new IntersectionObserver(([entri]) =>
      setTerlihat(entri.isIntersecting),
    );
    pengamat.observe(elemen);
    return () => pengamat.disconnect();
  }, [ada]);

  useEffect(() => {
    const trek = trekRef.current;
    if (!trek || kurangiGerak) return;
    // Lebar trek berisi dua kelompok, jadi satu kelompok adalah setengahnya.
    const durasi = () => ((trek.scrollWidth / 2) / KECEPATAN_PX_DETIK) * 1000;
    const animasi = trek.animate(
      [{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }],
      // Lamanya dipasang pengukur di bawah sebelum gambar pertama, supaya tata
      // letak tidak dipaksa dihitung saat halaman masih disusun.
      { duration: 60_000, iterations: Infinity, easing: "linear" },
    );
    animasi.playbackRate = lajuDari(kecepatanHalus.get());
    animasiRef.current = animasi;
    // Kabar pertama datang begitu dipasang, lalu tiap kali lebarnya berubah.
    const pengukur = new ResizeObserver(() => {
      animasi.effect?.updateTiming({ duration: durasi() });
    });
    pengukur.observe(trek);
    return () => {
      pengukur.disconnect();
      animasi.cancel();
      animasiRef.current = null;
    };
  }, [kelompok, kurangiGerak, kecepatanHalus]);

  useEffect(() => {
    const animasi = animasiRef.current;
    if (!animasi) return;
    if (dijeda || kursor || !terlihat) animasi.pause();
    else animasi.play();
  }, [dijeda, kursor, terlihat, kelompok, kurangiGerak]);

  if (!ada) {
    return (
      <PetunjukEditor id={bagian.id}>
        Isi kolom Tulisan, atau tambahkan menu dengan kategori, supaya teks
        berjalan tampil.
      </PetunjukEditor>
    );
  }

  const deret = kelompok.map((satuan, i) => (
    <span className="flex shrink-0 items-center pr-[0.4em]" key={i}>
      <span>{satuan.teks}</span>
      {satuan.menu ? (
        <span className="ml-[0.4em] block w-[1.1em] shrink-0">
          <Hidangan hias tanpaPendamping menu={satuan.menu} sizes="96px" />
        </span>
      ) : null}
    </span>
  ));

  return (
    <section
      className={`relative overflow-hidden py-[clamp(1.25rem,2.6vw,2.25rem)] ${bidang}`}
      data-atur={bagian.id}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setKursor(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setKursor(false);
      }}
      ref={elemenRef}
    >
      <p className="sr-only">{butir.join(", ")}</p>
      <div
        aria-hidden="true"
        className={`${judul} flex w-max text-[clamp(2.25rem,6vw,6rem)] leading-none whitespace-nowrap will-change-transform`}
        ref={trekRef}
      >
        <div className="flex w-max shrink-0">{deret}</div>
        <div className="flex w-max shrink-0">{deret}</div>
      </div>
      {kurangiGerak ? null : (
        <span
          aria-hidden="true"
          className="absolute inset-y-0 right-0 w-[clamp(6rem,14vw,14rem)] bg-inherit [mask-image:linear-gradient(to_right,transparent,black_55%)]"
        />
      )}
      {kurangiGerak ? null : (
        <button
          aria-label={
            dijeda ? "Jalankan teks berjalan" : "Hentikan teks berjalan"
          }
          className={`absolute top-1/2 right-[clamp(1rem,4vw,4rem)] z-10 inline-flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white text-(--t-tinta) hover:bg-(--t-samar) ${fokus}`}
          onClick={() => setDijeda((d) => !d)}
          type="button"
        >
          {dijeda ? (
            <Play aria-hidden="true" size={20} weight="fill" />
          ) : (
            <Pause aria-hidden="true" size={20} weight="fill" />
          )}
        </button>
      )}
    </section>
  );
}
