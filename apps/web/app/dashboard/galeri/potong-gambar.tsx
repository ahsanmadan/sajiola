"use client";

import { RotateClockwiseIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { gayaTombolLain, gayaTombolUtama } from "../components/bagian-formulir";
import { Tulang } from "../components/rangka";
import type { GambarGaleri } from "./galeri";
import { geserKotak, kotakAwal, tarikSudut, type Kotak, type Sudut } from "./potong";
import { isiGambar } from "./use-galeri";

const bentukPotong = [
  { nama: "Bebas", nilai: null, kelas: "h-4 w-5 border-dashed" },
  { nama: "Kotak", nilai: 1, kelas: "size-4" },
  { nama: "Lebar", nilai: 16 / 9, kelas: "h-3 w-5.5" },
  { nama: "Tegak", nilai: 4 / 5, kelas: "h-4.5 w-3.5" },
] as const;
const sudutKotak: { nama: Sudut; letak: string; garis: string }[] = [
  { nama: "kiri atas", letak: "-top-[22px] -left-[22px] cursor-nwse-resize", garis: "top-[19px] left-[19px] border-t-4 border-l-4" },
  { nama: "kanan atas", letak: "-top-[22px] -right-[22px] cursor-nesw-resize", garis: "top-[19px] right-[19px] border-t-4 border-r-4" },
  { nama: "kiri bawah", letak: "-bottom-[22px] -left-[22px] cursor-nesw-resize", garis: "bottom-[19px] left-[19px] border-b-4 border-l-4" },
  { nama: "kanan bawah", letak: "-right-[22px] -bottom-[22px] cursor-nwse-resize", garis: "right-[19px] bottom-[19px] border-r-4 border-b-4" },
];
const arah: Record<string, [number, number]> = {
  ArrowLeft: [-0.02, 0],
  ArrowRight: [0.02, 0],
  ArrowUp: [0, -0.02],
  ArrowDown: [0, 0.02],
};

/** Mengisi kedua kolom tampilan besar: gambarnya di kiri, pilihannya di kanan. */
export function PotongGambar({
  gambar,
  onBatal,
  onSimpan,
}: {
  gambar: GambarGaleri;
  onBatal: () => void;
  onSimpan: (hasil: Blob) => Promise<void>;
}) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const judul = useRef<HTMLHeadingElement>(null);
  const [asli, setAsli] = useState<ImageBitmap | null>(null);
  const [putar, setPutar] = useState(0);
  const [bentuk, setBentuk] = useState<number | null>(null);
  const [kotak, setKotak] = useState<Kotak>({ x: 0, y: 0, l: 1, t: 1 });
  const [galat, setGalat] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);

  useEffect(() => {
    let batal = false;
    let bitmap: ImageBitmap | null = null;
    judul.current?.focus();
    isiGambar(gambar.src)
      .then((isi) => createImageBitmap(isi!))
      .then((b) => {
        bitmap = b;
        if (batal) b.close();
        else setAsli(b);
      })
      .catch(() => !batal && setGalat("Gambar tidak bisa dibuka."));
    return () => {
      batal = true;
      bitmap?.close();
    };
  }, [gambar.src]);

  const miring = putar % 2 !== 0;
  const lebar = asli ? (miring ? asli.height : asli.width) : 1;
  const tinggi = asli ? (miring ? asli.width : asli.height) : 1;
  const rasio = lebar / tinggi;

  useEffect(() => {
    const k = kanvas.current;
    const kuas = k?.getContext("2d");
    if (!k || !kuas || !asli) return;
    k.width = lebar;
    k.height = tinggi;
    kuas.translate(lebar / 2, tinggi / 2);
    kuas.rotate((putar * Math.PI) / 2);
    kuas.drawImage(asli, -asli.width / 2, -asli.height / 2);
  }, [asli, lebar, putar, tinggi]);

  function ubahPutar(n: number) {
    setPutar((putar + n + 4) % 4);
    setKotak(kotakAwal(1 / rasio, bentuk));
  }

  /** Menyeret kotaknya atau salah satu sudutnya. */
  function seret(e: PointerEvent<HTMLElement>, sudut?: Sudut) {
    if (e.button !== 0) return;
    e.stopPropagation();
    const daerah = kanvas.current!.getBoundingClientRect();
    const mulai = { x: e.clientX, y: e.clientY, kotak };
    const sasaran = e.currentTarget;
    sasaran.setPointerCapture(e.pointerId);
    const gerak = (g: globalThis.PointerEvent) => {
      const dx = (g.clientX - mulai.x) / daerah.width;
      const dy = (g.clientY - mulai.y) / daerah.height;
      setKotak(
        sudut
          ? tarikSudut(mulai.kotak, sudut, dx, dy, rasio, bentuk)
          : geserKotak(mulai.kotak, dx, dy),
      );
    };
    const selesai = () => {
      sasaran.removeEventListener("pointermove", gerak);
      sasaran.removeEventListener("pointerup", selesai);
      sasaran.removeEventListener("pointercancel", selesai);
    };
    sasaran.addEventListener("pointermove", gerak);
    sasaran.addEventListener("pointerup", selesai);
    sasaran.addEventListener("pointercancel", selesai);
  }

  function ketik(e: KeyboardEvent, sudut?: Sudut) {
    const a = arah[e.key];
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    setKotak((k) => (sudut ? tarikSudut(k, sudut, ...a, rasio, bentuk) : geserKotak(k, ...a)));
  }

  const berubah = putar !== 0 || kotak.l < 0.999 || kotak.t < 0.999;

  async function simpan() {
    setMenyimpan(true);
    setGalat("");
    try {
      const hasil = document.createElement("canvas");
      hasil.width = Math.max(1, Math.round(kotak.l * lebar));
      hasil.height = Math.max(1, Math.round(kotak.t * tinggi));
      hasil
        .getContext("2d")!
        .drawImage(kanvas.current!, -Math.round(kotak.x * lebar), -Math.round(kotak.y * tinggi));
      const isi = await new Promise<Blob | null>((jadi) => hasil.toBlob(jadi, "image/webp", 0.9));
      if (!isi) throw new Error("Gambar tidak bisa diolah");
      await onSimpan(isi);
    } catch {
      setGalat("Belum tersimpan. Penyimpanan browser mungkin penuh.");
      setMenyimpan(false);
    }
  }

  return (
    <>
      <div className="relative grid min-h-0 min-w-0 place-items-center overflow-hidden bg-[#ececec] p-6 select-none [--tinggi:calc(52dvh-48px)] md:p-10 md:[--tinggi:calc(100dvh-100px)]">
        {!asli ? <Tulang className="aspect-square w-[min(100%,var(--tinggi))] rounded-[14px]" /> : null}
        <div
          className={`relative touch-none ${asli ? "" : "hidden"}`}
          style={{ aspectRatio: rasio, width: `min(100%, calc(var(--tinggi) * ${rasio}))` }}
        >
          <canvas aria-label={gambar.nama} className="block size-full" ref={kanvas} role="img" />
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className="absolute shadow-[0_0_0_9999px_rgba(255,255,255,0.72)]"
              style={gayaKotak(kotak)}
            />
          </div>
          <div
            aria-label="Bagian yang disimpan. Geser dengan tombol panah."
            className="group/kotak absolute cursor-move touch-none outline-2 outline-white focus-visible:outline-accent"
            onKeyDown={(e) => ketik(e)}
            onPointerDown={(e) => seret(e)}
            role="group"
            style={gayaKotak(kotak)}
            // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
            tabIndex={0}
          >
            <span className="pointer-events-none absolute inset-0 border border-black/25" />
            <span className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-0 transition-opacity group-active/kotak:opacity-100 motion-reduce:transition-none *:border-[0.5px] *:border-white/70">
              {Array.from({ length: 9 }, (_, i) => (
                <i key={i} />
              ))}
            </span>
            {sudutKotak.map((s) => (
              <button
                aria-label={`Tarik sudut ${s.nama}`}
                className={`group/sudut absolute size-11 touch-none outline-none ${s.letak}`}
                key={s.nama}
                onKeyDown={(e) => ketik(e, s.nama)}
                onPointerDown={(e) => seret(e, s.nama)}
                type="button"
              >
                <span
                  className={`absolute size-[18px] border-[#101010] group-focus-visible/sudut:border-[#3573f6] ${s.garis}`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="flex min-h-0 flex-col gap-5 overflow-y-auto px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <h2 className="text-[17px] leading-7 font-semibold outline-none" ref={judul} tabIndex={-1}>
          Potong dan putar
        </h2>
        <div aria-label="Bentuk" className="grid grid-cols-4 gap-1.5 md:grid-cols-2" role="group">
          {bentukPotong.map((b) => {
            const aktif = bentuk === b.nilai;
            return (
              <button
                aria-pressed={aktif}
                className={`grid h-16 cursor-pointer place-content-center justify-items-center gap-2 rounded-xl text-[13px] leading-4 font-medium transition-[background-color,color,box-shadow] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none ${
                  aktif
                    ? "bg-white text-ink shadow-[inset_0_0_0_2px_#101010]"
                    : "bg-[#f5f5f5] text-[#4a4a4a] hover:bg-[#eeeeee] hover:text-ink"
                }`}
                key={b.nama}
                onClick={() => {
                  setBentuk(b.nilai);
                  setKotak(kotakAwal(rasio, b.nilai));
                }}
                type="button"
              >
                <span className="grid h-5 place-items-center">
                  <span className={`block rounded-[4px] border-[1.5px] border-current ${b.kelas}`} />
                </span>
                {b.nama}
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button className={`${gayaTombolLain} gap-1.5`} onClick={() => ubahPutar(-1)} type="button">
            <HugeiconsIcon aria-hidden="true" className="-scale-x-100" icon={RotateClockwiseIcon} size={17} strokeWidth={1.6} />
            Ke kiri
          </button>
          <button className={`${gayaTombolLain} gap-1.5`} onClick={() => ubahPutar(1)} type="button">
            <HugeiconsIcon aria-hidden="true" icon={RotateClockwiseIcon} size={17} strokeWidth={1.6} />
            Ke kanan
          </button>
        </div>
        {galat ? (
          <p className="text-[13px] leading-5 text-[#a33535]" role="alert">
            {galat}
          </p>
        ) : null}
        <div className="mt-auto grid gap-3">
          <p className="text-[13px] leading-5 text-muted">Tersimpan sebagai gambar baru.</p>
          <div className="grid grid-cols-2 gap-1.5">
            <button className={gayaTombolLain} onClick={onBatal} type="button">
              Batal
            </button>
            <button
              className={gayaTombolUtama}
              disabled={!asli || !berubah || menyimpan}
              onClick={() => void simpan()}
              type="button"
            >
              {menyimpan ? "Menyimpan" : "Simpan"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

const gayaKotak = (k: Kotak) => ({
  left: `${k.x * 100}%`,
  top: `${k.y * 100}%`,
  width: `${k.l * 100}%`,
  height: `${k.t * 100}%`,
});
