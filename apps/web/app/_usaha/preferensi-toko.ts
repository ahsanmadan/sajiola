// Kontrak preferensi toko antara dashboard pemilik dan halaman toko. Dashboard
// menulis, halaman toko hanya membaca.
// shortcut: simpanan di browser ini saja, ganti dengan API tenant saat tersedia.
import { gambarSah } from "../_pelanggan/warna";

export interface PreferensiToko {
  /** Toko tetap bisa dilihat, tetapi checkout ditahan. */
  tutup: boolean;
  pesanTutup: string;
  /** yyyy-mm-dd. Toko buka lagi sendiri pada tanggal ini. Kosong: manual. */
  bukaLagi: string;
  /** Untuk pengunjung yang belum punya kata sandi toko privat. */
  pesanPrivat: string;
  judulBagikan: string;
  deskripsiBagikan: string;
  /** Alamat gambar yang lolos `gambarSah`, atau kosong. */
  gambarBagikan: string;
}

export const batasPreferensi = {
  pesanTutup: 200,
  pesanPrivat: 200,
  judulBagikan: 70,
  deskripsiBagikan: 160,
} as const;

export const kunciPreferensi = (idUsaha: string) =>
  `sajiola_preferensi_toko_v1:${idUsaha}`;

const tanggalSah = (nilai: unknown): nilai is string =>
  typeof nilai === "string" &&
  /^\d{4}-\d\d-\d\d$/.test(nilai) &&
  !Number.isNaN(Date.parse(nilai)) &&
  new Date(nilai).toISOString().startsWith(nilai);

export function bacaPreferensi(nilai: unknown): PreferensiToko {
  const d = (typeof nilai === "object" && nilai !== null ? nilai : {}) as Record<
    string,
    unknown
  >;
  const teks = (kunci: keyof typeof batasPreferensi) => {
    const isi = d[kunci];
    return typeof isi === "string"
      ? isi.trim().slice(0, batasPreferensi[kunci])
      : "";
  };
  return {
    tutup: d.tutup === true,
    pesanTutup: teks("pesanTutup"),
    bukaLagi: tanggalSah(d.bukaLagi) ? d.bukaLagi : "",
    pesanPrivat: teks("pesanPrivat"),
    judulBagikan: teks("judulBagikan"),
    deskripsiBagikan: teks("deskripsiBagikan"),
    gambarBagikan:
      typeof d.gambarBagikan === "string" && gambarSah(d.gambarBagikan)
        ? d.gambarBagikan
        : "",
  };
}

export function muatPreferensi(idUsaha: string): PreferensiToko {
  try {
    return bacaPreferensi(
      JSON.parse(
        window.localStorage.getItem(kunciPreferensi(idUsaha)) ?? "null",
      ),
    );
  } catch {
    return bacaPreferensi(null);
  }
}

/** Mengembalikan `false` bila penyimpanan browser penuh atau diblokir. */
export function simpanPreferensi(
  idUsaha: string,
  preferensi: PreferensiToko,
): boolean {
  try {
    window.localStorage.setItem(
      kunciPreferensi(idUsaha),
      JSON.stringify(bacaPreferensi(preferensi)),
    );
    return true;
  } catch {
    return false;
  }
}

/** Tanggal hari ini di perangkat, yyyy-mm-dd. */
export function hariIni(kini = new Date()): string {
  const dua = (n: number) => String(n).padStart(2, "0");
  return `${kini.getFullYear()}-${dua(kini.getMonth() + 1)}-${dua(kini.getDate())}`;
}

/** Benar selama toko ditutup dan tanggal buka laginya belum tiba. */
export const sedangTutup = (
  p: Pick<PreferensiToko, "tutup" | "bukaLagi">,
  tanggal = hariIni(),
) => p.tutup && (p.bukaLagi === "" || tanggal < p.bukaLagi);
