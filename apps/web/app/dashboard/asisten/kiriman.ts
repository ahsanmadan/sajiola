// Menyusun yang dikirim ke server: hanya teks dan hasil alat yang sudah selesai.
import type { UIMessage } from "ai";
import { alatBacaAda, alatSiapkanAda } from "./alat";
import { LAMPIRAN_MAKSIMAL, lampiranDari, semuaLampiran } from "./lampiran";

/** Nasib kartu usulan, dicari dengan id panggilan alatnya. */
export interface Keputusan {
  status: "disimpan" | "dibatalkan" | "diurungkan";
  /** Isi yang akhirnya disimpan, bisa berbeda dari usulannya. */
  isi: Record<string, string>;
  /** Bahan untuk mengembalikan keadaan sebelumnya. */
  urung?: unknown;
}
export type DaftarKeputusan = Record<string, Keputusan>;

export const PESAN_MAKSIMAL = 16;
/** Satu pertanyaan paling banyak memakai alat sebanyak ini, supaya tidak berputar. */
export const LANGKAH_MAKSIMAL = 6;

export interface PanggilanAlat {
  nama: string;
  id: string;
  state: string;
  input: unknown;
  output?: unknown;
  errorText?: string;
}

export function panggilanDari(bagian: UIMessage["parts"][number]): PanggilanAlat | null {
  if (!bagian.type.startsWith("tool-")) return null;
  const b = bagian as unknown as Omit<PanggilanAlat, "nama" | "id"> & { toolCallId: string };
  return { ...b, nama: bagian.type.slice(5), id: b.toolCallId };
}

const keterangan = {
  disimpan: "Sudah disimpan oleh pemilik.",
  dibatalkan: "Dibatalkan pemilik, tidak ada yang disimpan.",
  diurungkan: "Sempat disimpan lalu diurungkan pemilik.",
} as const;

/** Isi berkas yang ikut dikirim, dihitung dari yang terbaru. */
const TEKS_BERKAS_MAKSIMAL = 30_000;

/** Lampiran yang masih dikirim utuh: yang terbaru dulu, selama jatahnya cukup. */
function lampiranUtuh(pesan: UIMessage[]) {
  const utuh = new Set<unknown>();
  let gambar = LAMPIRAN_MAKSIMAL;
  let teks = TEKS_BERKAS_MAKSIMAL;
  for (const l of pesan.flatMap(semuaLampiran).reverse()) {
    if (l.jenis === "gambar" ? gambar-- > 0 : (teks -= l.isi.length) >= 0) utuh.add(l);
  }
  return utuh;
}

export function susunKiriman(pesan: UIMessage[], keputusan: DaftarKeputusan): UIMessage[] {
  let akhir = pesan.slice(-PESAN_MAKSIMAL);
  // Percakapan yang terpotong tetap harus dimulai dari pertanyaan pemilik.
  const mulai = akhir.findIndex((p) => p.role === "user");
  akhir = mulai > 0 ? akhir.slice(mulai) : akhir;
  const utuh = lampiranUtuh(akhir);
  return akhir.flatMap((p, i) => {
    const lama = i < akhir.length - 3;
    const parts = p.parts.flatMap((b): unknown[] => {
      if (b.type === "text") return b.text.trim() ? [{ type: "text", text: b.text }] : [];
      if (b.type === "step-start") return [{ type: "step-start" }];
      const l = lampiranDari(b);
      if (l) {
        if (!utuh.has(l)) {
          return [{ type: "text", text: `[Lampiran ${JSON.stringify(l.nama)} sudah lama dan tidak ikut dikirim.]` }];
        }
        // Gambarnya diambil dari simpanan perangkat tepat sebelum dikirim.
        return l.jenis === "gambar"
          ? [b]
          : [{ type: "text", text: `Isi berkas ${JSON.stringify(l.nama)}:\n${l.isi}` }];
      }
      const alat = panggilanDari(b);
      if (!alat) return [];
      const dasar = { type: b.type, toolCallId: alat.id, input: alat.input ?? {} };
      if (alat.state === "output-error") {
        return [{ ...dasar, state: alat.state, errorText: alat.errorText ?? "Gagal." }];
      }
      if (alat.state !== "output-available") return [];
      const k = keputusan[alat.id];
      const output = alatSiapkanAda(alat.nama)
        ? k
          ? { status: k.status, catatan: keterangan[k.status] }
          : alat.output
        : lama && alatBacaAda(alat.nama)
          ? { catatan: "Data lama. Panggil lagi alatnya bila masih diperlukan." }
          : alat.output;
      return [{ ...dasar, state: alat.state, output }];
    });
    return parts.some((b) => (b as { type: string }).type !== "step-start")
      ? [{ id: p.id, role: p.role, parts } as UIMessage]
      : [];
  });
}

/** Banyaknya giliran model dalam satu jawaban. */
export const jumlahLangkah = (p: UIMessage | undefined) =>
  p?.role === "assistant" ? p.parts.filter((b) => b.type === "step-start").length : 0;

export const teksDari = (p: UIMessage) =>
  p.parts.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n\n").trim();
