// Percakapan asisten yang tampil di Terbaru, hanya disimpan di browser ini.
import type { UIMessage } from "ai";
import { teksDari, type DaftarKeputusan } from "./kiriman";
import { semuaLampiran } from "./lampiran";

export interface Obrolan {
  /** Id pesan pertamanya, jadi satu percakapan tidak pernah tersimpan dua kali. */
  id: string;
  judul: string;
  /** Waktu ISO terakhir dipakai. */
  waktu: string;
  pesan: UIMessage[];
  keputusan: DaftarKeputusan;
}

const OBROLAN_MAKSIMAL = 20;
const PESAN_DISIMPAN = 60;
const kunci = (idUsaha: string) => `sajiola_asisten_v1:${idUsaha}`;

export function judulObrolan(pesan: UIMessage[]): string {
  const pertama = pesan.find((p) => p.role === "user");
  const teks = (
    pertama ? teksDari(pertama) || (semuaLampiran(pertama)[0]?.nama ?? "") : ""
  ).replace(/\s+/g, " ");
  return teks.length > 60 ? `${teks.slice(0, 57).trimEnd()}...` : teks || "Obrolan";
}

const objek = (n: unknown): n is Record<string, unknown> =>
  typeof n === "object" && n !== null && !Array.isArray(n);

const pesanSah = (p: unknown): p is UIMessage =>
  objek(p) &&
  typeof p.id === "string" &&
  (p.role === "user" || p.role === "assistant") &&
  Array.isArray(p.parts) &&
  p.parts.every(
    (b) =>
      objek(b) &&
      typeof b.type === "string" &&
      (b.type !== "text" || typeof b.text === "string") &&
      (!b.type.startsWith("tool-") || typeof b.toolCallId === "string"),
  );

const keputusanSah = (n: unknown): DaftarKeputusan =>
  Object.fromEntries(
    Object.entries(objek(n) ? n : {}).filter(
      ([, k]) =>
        objek(k) &&
        ["disimpan", "dibatalkan", "diurungkan"].includes(String(k.status)) &&
        objek(k.isi) &&
        Object.values(k.isi).every((v) => typeof v === "string"),
    ),
  ) as unknown as DaftarKeputusan;

export function muatObrolan(idUsaha: string): Obrolan[] {
  try {
    const data: unknown = JSON.parse(window.localStorage.getItem(kunci(idUsaha)) ?? "[]");
    return (Array.isArray(data) ? data : []).flatMap((o): Obrolan[] =>
      objek(o) &&
      typeof o.id === "string" &&
      typeof o.judul === "string" &&
      typeof o.waktu === "string" &&
      !Number.isNaN(Date.parse(o.waktu)) &&
      Array.isArray(o.pesan) &&
      o.pesan.length > 0 &&
      o.pesan.every(pesanSah)
        ? [{ id: o.id, judul: o.judul, waktu: o.waktu, pesan: o.pesan, keputusan: keputusanSah(o.keputusan) }]
        : [],
    );
  } catch {
    return [];
  }
}

/** Yang paling lama dibuang dulu bila penyimpanan penuh. `false` bila tetap gagal. */
function simpan(idUsaha: string, daftar: Obrolan[]): boolean {
  for (let sisa = daftar; ; sisa = sisa.slice(0, -1)) {
    try {
      window.localStorage.setItem(kunci(idUsaha), JSON.stringify(sisa));
      return sisa.length > 0 || daftar.length === 0;
    } catch {
      if (sisa.length <= 1) return false;
    }
  }
}

export function simpanObrolan(
  idUsaha: string,
  pesan: UIMessage[],
  keputusan: DaftarKeputusan,
  kini = new Date(),
): boolean {
  const id = pesan[0]?.id;
  if (!id) return false;
  const lain = muatObrolan(idUsaha).filter((o) => o.id !== id);
  // Pesan pertama ikut disimpan karena menjadi id dan judulnya.
  const isi =
    pesan.length > PESAN_DISIMPAN ? [pesan[0]!, ...pesan.slice(1 - PESAN_DISIMPAN)] : pesan;
  return simpan(
    idUsaha,
    [
      { id, judul: judulObrolan(pesan), waktu: kini.toISOString(), pesan: isi, keputusan },
      ...lain,
    ].slice(0, OBROLAN_MAKSIMAL),
  );
}

export const hapusObrolan = (idUsaha: string, id: string) =>
  simpan(idUsaha, muatObrolan(idUsaha).filter((o) => o.id !== id));

/** Mengembalikan yang baru dihapus ke tempatnya semula. */
export const kembalikanObrolan = (idUsaha: string, obrolan: Obrolan) =>
  simpan(
    idUsaha,
    [...muatObrolan(idUsaha).filter((o) => o.id !== obrolan.id), obrolan]
      .sort((a, b) => b.waktu.localeCompare(a.waktu))
      .slice(0, OBROLAN_MAKSIMAL),
  );
