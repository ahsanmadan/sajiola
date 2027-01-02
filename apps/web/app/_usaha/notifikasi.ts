// Notifikasi untuk pemilik, disusun dari keadaan pesanan dan langganan. Id-nya
// tetap untuk kejadian yang sama, jadi menghitung ulang tidak menggandakan apa pun.
// Yang disimpan hanya id yang sudah dibaca. Pesan ke pelanggan lewat WhatsApp
// bukan bagian berkas ini.
import {
  geserTanggal,
  perluDicek,
  ringkasBeberapaHari,
  tanggalIso,
  terkunci,
  waktuKunci,
  type DataLangganan,
} from "./langganan";
import { kodePesanan, perluKeputusan, sudahKeluar, tahapKini, type Pesanan } from "./pesanan";

export type JenisNotifikasi =
  | "pesanan"
  | "tandai"
  | "jadwal"
  | "habis"
  | "dapur"
  | "acara";

export interface Notifikasi {
  /** Lebih dari satu bila beberapa kejadian digabung. */
  id: string[];
  jenis: JenisNotifikasi;
  /** ISO */
  waktu: string;
  judul: string;
  isi: string;
  href: string;
  /** Terisi bila menunggu tindakan pemilik. */
  aksi: string | null;
  /** Sudah diurus, jadi tidak dihitung sebagai belum dibaca. */
  selesai: boolean;
}

/** Yang tidak menunggu tindakan hilang setelah sekian hari. */
const HARI_SIMPAN = 30;
const GABUNG_MULAI = 3;

export const kunciNotifikasi = (idUsaha: string) =>
  `sajiola_notifikasi_v1:${idUsaha}`;

const formatHari = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
});
const tulisHari = (tanggal: string) =>
  formatHari.format(new Date(`${tanggal}T12:00`));
const harian = (tanggal: string) => `/dashboard/langganan?tanggal=${tanggal}`;
const pukul = (tanggal: string, jam: string) =>
  new Date(`${tanggal}T${jam}`).toISOString();

export function susunNotifikasi(
  pesanan: Pesanan[],
  data: DataLangganan,
  kini: Date,
): Notifikasi[] {
  const hariIni = tanggalIso(kini);
  const besok = geserTanggal(hariIni, 1);
  const hasil: Notifikasi[] = [];

  for (const p of pesanan) {
    const porsi = p.paket.reduce((n, i) => n + i.jumlahPorsi, 0);
    const menunggu = perluKeputusan(p);
    const kode = kodePesanan(p);
    const href = `/dashboard/pesanan?buka=${encodeURIComponent(p.id)}`;
    hasil.push({
      id: [`pesanan:${p.id}`],
      jenis: "pesanan",
      waktu: p.dibuat,
      judul: `Pesanan baru dari ${p.pemesan.nama}`,
      isi: menunggu
        ? `${kode}, ${porsi} porsi untuk ${tulisHari(p.tanggal)}.${p.status === "Diterima" ? ` ${p.ongkir === null ? "Ongkirnya" : "DP-nya"} belum diisi.` : ""}`
        : `${kode}, ${porsi} porsi. ${tahapKini(p) ?? `Sudah ${p.status.toLowerCase()}`}.`,
      href,
      aksi: menunggu ? "Tinjau" : null,
      selesai: !menunggu,
    });
    const acara = p.paket.filter((i) => i.layanan !== "Langganan");
    if (
      p.status === "Diterima" &&
      acara.length > 0 &&
      (p.tanggal === hariIni || p.tanggal === besok)
    ) {
      const sehariSebelum = pukul(geserTanggal(p.tanggal, -1), "08:00");
      // Pesanan mendadak diterima setelah waktu pengingatnya lewat.
      const waktu = sehariSebelum > p.dibuat ? sehariSebelum : p.dibuat;
      if (Date.parse(waktu) <= kini.getTime()) {
        hasil.push({
          id: [`acara:${p.id}`],
          jenis: "acara",
          waktu,
          judul: `Katering acara ${p.pemesan.nama} ${p.tanggal === besok ? "besok" : "hari ini"}`,
          isi: `${acara.reduce((n, i) => n + i.jumlahPorsi, 0)} porsi, ${p.ambil ? "diambil" : "dikirim"} pukul ${p.jam.replace(":", ".")}.`,
          href,
          aksi: null,
          selesai: sudahKeluar(p),
        });
      }
    }
  }

  for (const d of perluDicek(data, kini)) {
    if (d.jenis === "belum ditandai") {
      hasil.push({
        id: [`tandai:${d.tanggal}`],
        jenis: "tandai",
        waktu: pukul(geserTanggal(d.tanggal, 1), "00:00"),
        judul: `${d.jumlah} kiriman belum ditandai`,
        isi: `Tandai terkirim atau gagal untuk ${tulisHari(d.tanggal)}.`,
        href: harian(d.tanggal),
        aksi: "Tandai",
        selesai: false,
      });
      continue;
    }
    const { langganan: l } = d;
    const href = `/dashboard/langganan/${encodeURIComponent(l.id)}`;
    if (d.jenis === "jadwal") {
      hasil.push({
        id: [`jadwal:${l.id}`],
        jenis: "jadwal",
        waktu: l.dibuat,
        judul: `Hari kirim ${l.pelanggan.nama} belum diatur`,
        isi: `${l.paket.nama}, ${l.jatahAwal} porsi.`,
        href,
        aksi: "Atur",
        selesai: false,
      });
      continue;
    }
    // Muncul lagi sebagai kejadian baru setelah porsinya pernah ditambah.
    hasil.push({
      id: [`habis:${l.id}:${l.tambahan.length}`],
      jenis: "habis",
      waktu:
        Object.values(l.kirim)
          .map((k) => k.waktu)
          .sort()
          .at(-1) ?? l.dibuat,
      judul: `Jatah ${l.pelanggan.nama} hampir habis`,
      isi: `Sisa ${d.sisa} porsi dari paket ${l.paket.nama}.`,
      href,
      aksi: "Lihat",
      selesai: false,
    });
  }

  const pasti = [-1, 0, 1, 2]
    .map((geser) => geserTanggal(hariIni, geser))
    .filter((tanggal) => terkunci(data.batas, tanggal, kini));
  const ringkasan = ringkasBeberapaHari(data, pasti, kini);
  for (const [i, { porsi, kiriman, dapur }] of ringkasan.entries()) {
    const tanggal = pasti[i]!;
    if (porsi === 0) continue;
    hasil.push({
      id: [`dapur:${tanggal}`],
      jenis: "dapur",
      waktu: waktuKunci(data.batas, tanggal).toISOString(),
      judul: `Jadwal ${tulisHari(tanggal)} sudah pasti`,
      isi: `${porsi} porsi ke ${kiriman.length} pelanggan. Terbanyak ${dapur[0]!.menu}.`,
      href: harian(tanggal),
      aksi: null,
      selesai: false,
    });
  }

  const batasLama = kini.getTime() - HARI_SIMPAN * 86_400_000;
  return hasil
    .filter((n) => n.aksi || Date.parse(n.waktu) >= batasLama)
    .sort((a, b) => Date.parse(b.waktu) - Date.parse(a.waktu));
}

export type KelompokWaktu = "Hari ini" | "Kemarin" | "7 hari terakhir" | "Lebih lama";

export function kelompokWaktu(waktu: string, kini: Date): KelompokWaktu {
  const tanggal = tanggalIso(new Date(waktu));
  const hariIni = tanggalIso(kini);
  if (tanggal >= hariIni) return "Hari ini";
  if (tanggal === geserTanggal(hariIni, -1)) return "Kemarin";
  return tanggal > geserTanggal(hariIni, -7) ? "7 hari terakhir" : "Lebih lama";
}

const judulGabungan = {
  jadwal: (n: number) => `${n} langganan belum punya hari kirim`,
  habis: (n: number) => `Jatah ${n} langganan hampir habis`,
};

/** Per kelompok waktu, dengan tiga atau lebih kejadian langganan sejenis jadi satu baris. */
export function kelompokkan(
  daftar: Notifikasi[],
  kini: Date,
): { waktu: KelompokWaktu; isi: Notifikasi[] }[] {
  const kelompok = new Map<KelompokWaktu, Notifikasi[]>();
  for (const n of daftar) {
    const waktu = kelompokWaktu(n.waktu, kini);
    kelompok.set(waktu, [...(kelompok.get(waktu) ?? []), n]);
  }
  return [...kelompok].map(([waktu, semua]) => {
    let isi = semua;
    for (const jenis of ["jadwal", "habis"] as const) {
      const sejenis = isi.filter((n) => n.jenis === jenis);
      if (sejenis.length < GABUNG_MULAI) continue;
      const gabungan: Notifikasi = {
        ...sejenis[0]!,
        id: sejenis.flatMap((n) => n.id),
        judul: judulGabungan[jenis](sejenis.length),
        isi: "Lihat semuanya di Perlu dicek.",
        href: "/dashboard/langganan?tampil=dicek",
        aksi: "Lihat",
      };
      isi = isi.flatMap((n) =>
        n === sejenis[0] ? [gabungan] : n.jenis === jenis ? [] : [n],
      );
    }
    return { waktu, isi };
  });
}

/** Kelompok yang memuat `banyak` baris pertama. */
export function potongKelompok<K extends { isi: unknown[] }>(
  kelompok: K[],
  banyak: number,
): K[] {
  let sisa = banyak;
  return kelompok.flatMap((k) => {
    const isi = k.isi.slice(0, sisa);
    sisa -= isi.length;
    return isi.length > 0 ? [{ ...k, isi }] : [];
  });
}

export const belumDibaca = (n: Notifikasi, dibaca: ReadonlySet<string>) =>
  !n.selesai && n.id.some((id) => !dibaca.has(id));

export function muatDibaca(idUsaha: string): Set<string> {
  try {
    const data: unknown = JSON.parse(
      window.localStorage.getItem(kunciNotifikasi(idUsaha)) ?? "[]",
    );
    return new Set(
      Array.isArray(data) ? data.filter((id) => typeof id === "string") : [],
    );
  } catch {
    return new Set();
  }
}

/**
 * Hanya id yang masih ada yang disimpan, supaya simpanannya tidak terus membesar.
 * Mengembalikan `false` bila penyimpanan browser penuh atau diblokir.
 */
export function simpanDibaca(
  idUsaha: string,
  dibaca: ReadonlySet<string>,
  ada: Notifikasi[],
): boolean {
  const masihAda = new Set(ada.flatMap((n) => n.id));
  try {
    window.localStorage.setItem(
      kunciNotifikasi(idUsaha),
      JSON.stringify([...dibaca].filter((id) => masihAda.has(id))),
    );
    return true;
  } catch {
    return false;
  }
}
