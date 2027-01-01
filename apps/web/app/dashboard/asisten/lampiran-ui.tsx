"use client";

import { FileCsv, FileDoc, FileText, FileXls, X } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState, type ClipboardEvent } from "react";
import { toast } from "sonner";
import {
  BERKAS_MAKSIMAL,
  GambarToko,
  hapusBlob,
  jenisGambar,
  kecilkanGambar,
  simpanBlob,
} from "../../_pelanggan/gambar";
import { Tulang } from "../components/rangka";
import { akhiran, bacaBerkas, jenisBerkas } from "./berkas-teks";
import { LAMPIRAN_MAKSIMAL, type Lampiran } from "./lampiran";

/** Batas server dihitung sesudah gambar menjadi teks, sekitar sepertiga lebih besar. */
const GAMBAR_MAKSIMAL = 360_000;

type Draf = { id: string; nama: string; gambar: boolean; isi: Lampiran | null };

async function olah(berkas: File): Promise<Lampiran> {
  if (!jenisGambar.includes(berkas.type)) {
    return { jenis: "berkas", nama: berkas.name, isi: await bacaBerkas(berkas) };
  }
  // Tulisan di tangkapan layar harus tetap terbaca, jadi dikecilkan seperlunya saja.
  for (const sisi of [1600, 1200, 900, 600]) {
    const { hasil, lebar, tinggi } = await kecilkanGambar(berkas, sisi);
    if (hasil.size <= GAMBAR_MAKSIMAL) {
      return { jenis: "gambar", nama: berkas.name, alamat: await simpanBlob(hasil), lebar, tinggi };
    }
  }
  throw new Error("Gambarnya terlalu besar.");
}

export function useLampiran() {
  const [daftar, setDaftar] = useState<Draf[]>([]);

  function tambah(berkas: File[]) {
    const muat = berkas.slice(0, LAMPIRAN_MAKSIMAL - daftar.length);
    if (muat.length < berkas.length) toast.error(`Paling banyak ${LAMPIRAN_MAKSIMAL} lampiran.`);
    for (const b of muat) {
      if (b.size > BERKAS_MAKSIMAL) {
        toast.error(`${b.name} lebih dari 10 MB.`);
        continue;
      }
      const id = crypto.randomUUID();
      setDaftar((d) => [
        ...d,
        { id, nama: b.name, gambar: jenisGambar.includes(b.type), isi: null },
      ]);
      olah(b).then(
        (isi) => setDaftar((d) => d.map((x) => (x.id === id ? { ...x, isi } : x))),
        (galat: unknown) => {
          setDaftar((d) => d.filter((x) => x.id !== id));
          toast.error(
            galat instanceof Error && !(galat instanceof DOMException)
              ? galat.message
              : "Gambarnya tidak bisa dibuka di browser ini.",
          );
        },
      );
    }
  }

  return {
    daftar,
    /** Siap dikirim, atau `null` selama masih ada yang diolah. */
    siap: daftar.every((d) => d.isi) ? daftar.map((d) => d.isi!) : null,
    tambah,
    buang(id: string) {
      const isi = daftar.find((d) => d.id === id)?.isi;
      setDaftar((d) => d.filter((x) => x.id !== id));
      if (isi?.jenis === "gambar") void hapusBlob(isi.alamat).catch(() => {});
    },
    kosongkan: () => setDaftar([]),
    /** Gambar salinan masuk sebagai lampiran. Salinan tabel dan tulisan tetap ditempel biasa. */
    tempel(event: ClipboardEvent) {
      const berkas = [...event.clipboardData.files];
      if (berkas.length === 0 || event.clipboardData.getData("text/plain")) return;
      event.preventDefault();
      tambah(berkas);
    },
  };
}
export type DrafLampiran = ReturnType<typeof useLampiran>;

export const jenisDiterima = [...jenisGambar, ...jenisBerkas].join(",");

const ikonBerkas = { xlsx: FileXls, docx: FileDoc, csv: FileCsv };

function KotakBerkas({ nama, putih = false }: { nama: string; putih?: boolean }) {
  const Ikon = ikonBerkas[akhiran(nama) as keyof typeof ikonBerkas] ?? FileText;
  return (
    <span
      className={`flex h-14 max-w-[190px] min-w-0 items-center gap-2 rounded-2xl pr-3.5 pl-2.5 text-[12.5px] leading-4 font-medium text-ink ${putih ? "bg-white" : "bg-[#f1f3ef]"}`}
    >
      <Ikon aria-hidden="true" className="shrink-0 text-accent" size={26} weight="duotone" />
      <span className="truncate" title={nama}>
        {nama}
      </span>
    </span>
  );
}

/** Lampiran yang belum dikirim, di dalam kotak ketik. */
export function BarisLampiran({
  lampiran: { daftar, buang },
  className = "",
}: {
  lampiran: DrafLampiran;
  className?: string;
}) {
  const diam = useReducedMotion();
  const gerak = { duration: diam ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] as const };
  return (
    <AnimatePresence initial={false}>
      {daftar.length > 0 ? (
        <motion.div
          animate={{ height: "auto", opacity: 1 }}
          className="overflow-hidden"
          exit={{ height: 0, opacity: 0 }}
          initial={{ height: 0, opacity: 0 }}
          key="baris"
          transition={gerak}
        >
          <div className={className}>
            <ul aria-label="Lampiran" className="m-0 flex list-none flex-wrap gap-2 p-0">
              <AnimatePresence initial={false}>
                {daftar.map((d) => (
                  <motion.li
                    animate={{ opacity: 1, scale: 1 }}
                    className="relative min-w-0"
                    exit={{ opacity: 0, scale: diam ? 1 : 0.8 }}
                    initial={{ opacity: 0, scale: diam ? 1 : 0.8 }}
                    key={d.id}
                    layout={!diam}
                    transition={gerak}
                  >
                    {d.isi?.jenis === "gambar" ? (
                      <GambarToko
                        alt={d.nama}
                        className="size-14 rounded-2xl bg-[#f1f3ef] object-cover"
                        height={56}
                        src={d.isi.alamat}
                        width={56}
                      />
                    ) : d.isi ? (
                      <KotakBerkas nama={d.nama} />
                    ) : (
                      <span role="status">
                        <span className="sr-only">Menyiapkan {d.nama}</span>
                        <Tulang className={`h-14 rounded-2xl ${d.gambar ? "w-14" : "w-36"}`} />
                      </span>
                    )}
                    <button
                      aria-label={`Buang ${d.nama}`}
                      className="absolute -top-1 -right-1 grid size-5 cursor-pointer place-items-center rounded-full border-2 border-white bg-[#101010] p-0 text-white transition-colors before:absolute before:-inset-2.5 hover:bg-[#a33535] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent motion-reduce:transition-none"
                      onClick={() => buang(d.id)}
                      type="button"
                    >
                      <X aria-hidden="true" size={9} weight="bold" />
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <p className="mt-1.5 text-[11.5px] leading-4 text-muted">
              Dibaca AI. Tutupi nama dan nomor pelanggan.
            </p>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/** Lampiran di dalam obrolan, di atas pertanyaannya. */
export function LampiranTerkirim({ daftar, rapat }: { daftar: Lampiran[]; rapat: boolean }) {
  if (daftar.length === 0) return null;
  return (
    <div className={`beranda-saran-masuk ml-auto flex max-w-[85%] flex-wrap justify-end gap-1.5 ${rapat ? "-mb-3" : ""}`}>
      {daftar.map((l, i) =>
        l.jenis === "gambar" ? (
          <span
            className="block overflow-hidden rounded-[18px] bg-white"
            key={i}
            style={{
              aspectRatio: `${l.lebar} / ${l.tinggi}`,
              width: Math.min(daftar.length > 1 ? 120 : 230, (260 * l.lebar) / l.tinggi),
            }}
          >
            <GambarToko
              alt={l.nama}
              className="size-full object-cover"
              height={l.tinggi}
              src={l.alamat}
              width={l.lebar}
            />
          </span>
        ) : (
          <KotakBerkas key={i} nama={l.nama} putih />
        ),
      )}
    </div>
  );
}
