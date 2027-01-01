// Lampiran di dalam pesan pemilik. Gambarnya sendiri disimpan terpisah di perangkat.
import type { UIMessage } from "ai";

export type Lampiran =
  | { jenis: "gambar"; nama: string; alamat: string; lebar: number; tinggi: number }
  | { jenis: "berkas"; nama: string; isi: string };
type Bagian = UIMessage["parts"][number];

export const LAMPIRAN_MAKSIMAL = 4;

export const keBagian = (l: Lampiran) => ({ type: "data-lampiran" as const, data: l });

/** `null` bila bukan lampiran, atau simpanannya rusak. */
export function lampiranDari(bagian: Bagian): Lampiran | null {
  if (bagian.type !== "data-lampiran") return null;
  const d = (bagian as { data?: unknown }).data as Partial<Record<string, unknown>> | null;
  if (!d || typeof d.nama !== "string") return null;
  const sah =
    d.jenis === "gambar"
      ? typeof d.alamat === "string" &&
        d.alamat.startsWith("idb:") &&
        Number(d.lebar) > 0 &&
        Number(d.tinggi) > 0
      : d.jenis === "berkas" && typeof d.isi === "string";
  return sah ? (d as unknown as Lampiran) : null;
}

export const semuaLampiran = (p: UIMessage) =>
  p.parts.flatMap((b) => {
    const l = lampiranDari(b);
    return l ? [l] : [];
  });
