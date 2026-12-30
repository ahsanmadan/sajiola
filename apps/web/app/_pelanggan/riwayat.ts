/** Riwayat urungkan dan ulangi untuk editor. */
export interface Riwayat<T> {
  lalu: T[];
  kini: T;
  nanti: T[];
  /** Penanda perubahan terakhir, supaya ketikan beruntun menjadi satu langkah. */
  kunci: string | null;
  waktu: number;
}

export type AksiRiwayat<T> =
  | { jenis: "mulai"; isi: T }
  | { jenis: "ubah"; isi: T; kunci?: string; waktu: number }
  /** Mengakhiri rangkaian, misalnya saat pegangan geser dilepas. */
  | { jenis: "putus" }
  | { jenis: "urungkan" }
  | { jenis: "ulangi" };

const LANGKAH_MAKSIMAL = 50;
const JEDA_KETIK = 1000;

export const riwayatBaru = <T>(isi: T): Riwayat<T> => ({
  lalu: [],
  kini: isi,
  nanti: [],
  kunci: null,
  waktu: 0,
});

export function riwayat<T>(r: Riwayat<T>, aksi: AksiRiwayat<T>): Riwayat<T> {
  switch (aksi.jenis) {
    case "mulai":
      return riwayatBaru(aksi.isi);
    case "putus":
      return { ...r, kunci: null };
    case "ubah": {
      if (aksi.isi === r.kini) return r;
      const lanjutan =
        aksi.kunci !== undefined &&
        aksi.kunci === r.kunci &&
        aksi.waktu - r.waktu < JEDA_KETIK;
      return {
        lalu: lanjutan ? r.lalu : [...r.lalu, r.kini].slice(-LANGKAH_MAKSIMAL),
        kini: aksi.isi,
        nanti: [],
        kunci: aksi.kunci ?? null,
        waktu: aksi.waktu,
      };
    }
    case "urungkan": {
      const sebelum = r.lalu.at(-1);
      if (sebelum === undefined) return r;
      return {
        lalu: r.lalu.slice(0, -1),
        kini: sebelum,
        nanti: [r.kini, ...r.nanti],
        kunci: null,
        waktu: 0,
      };
    }
    case "ulangi": {
      const [berikut, ...sisa] = r.nanti;
      if (berikut === undefined) return r;
      return {
        lalu: [...r.lalu, r.kini],
        kini: berikut,
        nanti: sisa,
        kunci: null,
        waktu: 0,
      };
    }
  }
}
