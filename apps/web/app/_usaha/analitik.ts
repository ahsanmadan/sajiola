// Angka untuk halaman Analitik, dihitung dari pesanan dan langganan yang tersimpan.
// Pembayaran belum tersedia, jadi "nilai pesanan" bukan uang masuk.
import {
  geserTanggal,
  ringkasHari,
  tanggalIso,
  type DataLangganan,
} from "./langganan";
import { pajakDitambahkan, sudahKeluar, totalPesanan, type Pesanan } from "./pesanan";

/** Kedua ujungnya ikut dihitung, yyyy-mm-dd. */
export interface Rentang {
  dari: string;
  sampai: string;
}

export const HARI_MAKSIMAL = 366;

export const pilihanRentang = [
  { id: "7", label: "7 hari terakhir" },
  { id: "30", label: "30 hari terakhir" },
  { id: "90", label: "90 hari terakhir" },
  { id: "bulan-ini", label: "Bulan ini" },
  { id: "bulan-lalu", label: "Bulan lalu" },
] as const;
export type IdRentang = (typeof pilihanRentang)[number]["id"];

const siang = (tanggal: string) => Date.parse(`${tanggal}T12:00:00Z`);
const selisihHari = (a: string, b: string) =>
  Math.round((siang(b) - siang(a)) / 86_400_000);
export const jumlahHari = (r: Rentang) => selisihHari(r.dari, r.sampai) + 1;

export function rentangDari(id: IdRentang, kini: Date): Rentang {
  const hariIni = tanggalIso(kini);
  const awalBulan = `${hariIni.slice(0, 7)}-01`;
  if (id === "bulan-ini") return { dari: awalBulan, sampai: hariIni };
  if (id === "bulan-lalu") {
    const sampai = geserTanggal(awalBulan, -1);
    return { dari: `${sampai.slice(0, 7)}-01`, sampai };
  }
  return { dari: geserTanggal(hariIni, 1 - Number(id)), sampai: hariIni };
}

/** Pesan kesalahan rentang pilihan sendiri, atau `null` bila boleh dipakai. */
export function periksaRentang(r: Rentang, kini: Date): string | null {
  if (!tanggalAda(r.dari) || !tanggalAda(r.sampai)) return "Pilih kedua tanggal.";
  if (r.dari > r.sampai) return "Tanggal awal harus sebelum tanggal akhir.";
  if (r.sampai > tanggalIso(kini)) return "Tanggal akhir paling jauh hari ini.";
  if (jumlahHari(r) > HARI_MAKSIMAL) return `Paling panjang ${HARI_MAKSIMAL} hari.`;
  return null;
}

const tanggalAda = (t: string) =>
  /^\d{4}-\d\d-\d\d$/.test(t) &&
  !Number.isNaN(siang(t)) &&
  new Date(siang(t)).toISOString().slice(0, 10) === t;

/** Periode sama panjang tepat sebelumnya. */
export const rentangSebelum = (r: Rentang): Rentang => ({
  dari: geserTanggal(r.dari, -jumlahHari(r)),
  sampai: geserTanggal(r.dari, -1),
});

export type IdMetrik = "nilai" | "pesanan" | "porsi" | "pelanggan";
export interface Metrik {
  nilai: number;
  sebelum: number;
  seri: number[];
  seriSebelum: number[];
}

export interface Peringkat {
  id: string;
  nama: string;
  nilai: number;
  porsi: number;
  pesanan: number;
}

export interface Analitik {
  /** Satu titik grafik: sehari, tujuh hari, atau 30 hari. */
  titik: Rentang[];
  titikSebelum: Rentang[];
  metrik: Record<IdMetrik, Metrik>;
  rincian: {
    langganan: number;
    acara: number;
    keduanya: number;
    ongkir: number;
    /** Hanya pajak yang ditambahkan di atas harga menu. */
    pajak: number;
    total: number;
    /** `null` bila belum ada pesanan yang diterima. */
    rataRata: number | null;
    menunggu: { jumlah: number; nilai: number };
    ditolak: { jumlah: number; nilai: number };
  };
  menu: Peringkat[];
  pelanggan: Peringkat[];
  kiriman: {
    terkirim: number;
    gagal: number;
    alasan: { teks: string; jumlah: number }[];
  };
}

const jumlah = (nilai: number[]) => nilai.reduce((n, x) => n + x, 0);
const tanggalPesan = (p: Pesanan) => tanggalIso(new Date(p.dibuat));
const dalam = (r: Rentang, tanggal: string) =>
  tanggal >= r.dari && tanggal <= r.sampai;

/** Nomor HP lebih dapat dipercaya daripada nama yang bisa ditulis berbeda. */
const kunciPemesan = ({ nama, noHp }: Pesanan["pemesan"]) =>
  noHp.replace(/\D/g, "").replace(/^62/, "0") || nama.trim().toLowerCase();

function titikDari(r: Rentang, langkah: number): Rentang[] {
  return Array.from({ length: Math.ceil(jumlahHari(r) / langkah) }, (_, i) => {
    const sampai = geserTanggal(r.dari, (i + 1) * langkah - 1);
    return {
      dari: geserTanggal(r.dari, i * langkah),
      sampai: sampai < r.sampai ? sampai : r.sampai,
    };
  });
}

function seriMetrik(
  pesanan: Pesanan[],
  data: DataLangganan,
  r: Rentang,
  langkah: number,
) {
  const kosong = () =>
    new Array<number>(Math.ceil(jumlahHari(r) / langkah)).fill(0);
  const seri = { nilai: kosong(), pesanan: kosong(), porsi: kosong() };
  const pemesan = seri.nilai.map(() => new Set<string>());
  const ke = (tanggal: string) =>
    Math.floor(selisihHari(r.dari, tanggal) / langkah);
  for (const p of pesanan) {
    const tanggal = tanggalPesan(p);
    if (!dalam(r, tanggal)) continue;
    const i = ke(tanggal);
    seri.pesanan[i]! += 1;
    pemesan[i]!.add(kunciPemesan(p.pemesan));
    if (p.status === "Diterima") seri.nilai[i]! += totalPesanan(p);
  }
  for (const l of data.langganan) {
    for (const [tanggal, k] of Object.entries(l.kirim)) {
      if (k.status === "Terkirim" && dalam(r, tanggal)) {
        seri.porsi[ke(tanggal)]! += k.porsi;
      }
    }
  }
  return {
    seri: { ...seri, pelanggan: pemesan.map((s) => s.size) },
    // Orang yang memesan di dua titik tetap dihitung satu kali.
    pelanggan: new Set(pemesan.flatMap((s) => [...s])).size,
  };
}

export function hitungAnalitik(
  pesanan: Pesanan[],
  data: DataLangganan,
  rentang: Rentang,
): Analitik {
  const hari = jumlahHari(rentang);
  const langkah = hari <= 31 ? 1 : hari <= 182 ? 7 : 30;
  const lalu = rentangSebelum(rentang);
  const kini = seriMetrik(pesanan, data, rentang, langkah);
  const dulu = seriMetrik(pesanan, data, lalu, langkah);
  const metrik = (id: IdMetrik): Metrik => ({
    nilai: id === "pelanggan" ? kini.pelanggan : jumlah(kini.seri[id]),
    sebelum: id === "pelanggan" ? dulu.pelanggan : jumlah(dulu.seri[id]),
    seri: kini.seri[id],
    seriSebelum: dulu.seri[id],
  });

  const masuk = pesanan.filter((p) => dalam(rentang, tanggalPesan(p)));
  const diterima = masuk.filter((p) => p.status === "Diterima");
  const bagian = (status: Pesanan["status"]) => {
    const cocok = masuk.filter((p) => p.status === status);
    return { jumlah: cocok.length, nilai: jumlah(cocok.map(totalPesanan)) };
  };
  const layanan = { Langganan: 0, "Katering Acara": 0, Keduanya: 0 };
  const menu = new Map<string, Peringkat>();
  const pelanggan = new Map<string, Peringkat>();
  const tambah = (
    ke: Map<string, Peringkat>,
    id: string,
    nama: string,
    nilai: number,
    porsi: number,
  ) => {
    // Pesanan terbaru dibaca lebih dulu, jadi namanya nama yang terakhir dipakai.
    const lama = ke.get(id) ?? { id, nama, nilai: 0, porsi: 0, pesanan: 0 };
    ke.set(id, {
      ...lama,
      nilai: lama.nilai + nilai,
      porsi: lama.porsi + porsi,
      pesanan: lama.pesanan + 1,
    });
  };
  for (const p of diterima) {
    for (const i of p.paket) {
      const nilai = i.hargaPerPorsi * i.jumlahPorsi;
      layanan[i.layanan] += nilai;
      tambah(menu, i.menuId || i.nama, i.nama, nilai, i.jumlahPorsi);
    }
    tambah(
      pelanggan,
      kunciPemesan(p.pemesan),
      p.pemesan.nama,
      totalPesanan(p),
      jumlah(p.paket.map((i) => i.jumlahPorsi)),
    );
  }
  const urut = (dari: Map<string, Peringkat>) =>
    [...dari.values()].sort((a, b) => b.nilai - a.nilai);

  const catatan = data.langganan.flatMap((l) =>
    Object.entries(l.kirim)
      .filter(([tanggal]) => dalam(rentang, tanggal))
      .map(([, k]) => k),
  );
  const gagal = catatan.filter((k) => k.status === "Gagal");
  const alasan = new Map<string, number>();
  for (const k of gagal) {
    const teks = k.alasan.trim() || "Tanpa alasan";
    alasan.set(teks, (alasan.get(teks) ?? 0) + 1);
  }
  const total = jumlah(diterima.map(totalPesanan));

  return {
    titik: titikDari(rentang, langkah),
    titikSebelum: titikDari(lalu, langkah),
    metrik: {
      nilai: metrik("nilai"),
      pesanan: metrik("pesanan"),
      porsi: metrik("porsi"),
      pelanggan: metrik("pelanggan"),
    },
    rincian: {
      langganan: layanan.Langganan,
      acara: layanan["Katering Acara"],
      keduanya: layanan.Keduanya,
      ongkir: jumlah(diterima.map((p) => p.ongkir ?? 0)),
      pajak: jumlah(diterima.map(pajakDitambahkan)),
      total,
      rataRata: diterima.length ? Math.round(total / diterima.length) : null,
      menunggu: bagian("Menunggu konfirmasi"),
      ditolak: bagian("Ditolak"),
    },
    menu: urut(menu),
    pelanggan: urut(pelanggan),
    kiriman: {
      terkirim: catatan.length - gagal.length,
      gagal: gagal.length,
      alasan: [...alasan]
        .map(([teks, banyak]) => ({ teks, jumlah: banyak }))
        .sort((a, b) => b.jumlah - a.jumlah),
    },
  };
}

/** `null` bila periode sebelumnya kosong, karena persennya tidak ada artinya. */
export const perubahan = ({ nilai, sebelum }: Metrik): number | null =>
  sebelum === 0 ? null : (nilai - sebelum) / sebelum;

export interface PorsiHari {
  tanggal: string;
  langganan: number;
  acara: number;
  /** Menu dengan porsi terbanyak hari itu. */
  menu: string | null;
}

/** Porsi yang harus dimasak mulai hari ini. */
export function porsiMendatang(
  pesanan: Pesanan[],
  data: DataLangganan,
  kini: Date,
  hari = 7,
): PorsiHari[] {
  return Array.from({ length: hari }, (_, i) => {
    const tanggal = geserTanggal(tanggalIso(kini), i);
    const { porsi, dapur } = ringkasHari(data, tanggal, kini);
    const perMenu = new Map(dapur.map((d) => [d.menu, d.porsi]));
    let acara = 0;
    for (const p of pesanan) {
      if (p.status !== "Diterima" || p.tanggal !== tanggal) continue;
      for (const { layanan, nama, jumlahPorsi } of p.paket) {
        // Paket Langganan sudah dihitung dari jadwal langganannya.
        if (layanan === "Langganan") continue;
        acara += jumlahPorsi;
        perMenu.set(nama, (perMenu.get(nama) ?? 0) + jumlahPorsi);
      }
    }
    const teratas = [...perMenu].sort((a, b) => b[1] - a[1])[0];
    return { tanggal, langganan: porsi, acara, menu: teratas?.[0] ?? null };
  });
}

export interface KebutuhanMenu {
  /** Kosong bila menu langganannya diganti, jadi hanya namanya yang diketahui. */
  menuId: string;
  nama: string;
  porsi: number;
}

/**
 * Porsi tiap menu yang belum dikirim, satu baris per hari mulai hari ini.
 * Kiriman langganan yang sudah ditandai tidak dihitung lagi.
 */
export function kebutuhanPorsi(
  pesanan: Pesanan[],
  data: DataLangganan,
  kini: Date,
  hari = 7,
): { tanggal: string; menu: KebutuhanMenu[] }[] {
  return Array.from({ length: hari }, (_, i) => {
    const tanggal = geserTanggal(tanggalIso(kini), i);
    const menu = new Map<string, KebutuhanMenu>();
    const tambah = (menuId: string, nama: string, porsi: number) => {
      const kunci = menuId || nama;
      const ada = menu.get(kunci);
      if (ada) ada.porsi += porsi;
      else menu.set(kunci, { menuId, nama, porsi });
    };
    for (const k of ringkasHari(data, tanggal, kini).kiriman) {
      if (k.jadwal.catatan) continue;
      const { menuId, nama } = k.langganan.paket;
      tambah(k.menu === nama ? menuId : "", k.menu, k.jadwal.porsi);
    }
    for (const p of pesanan) {
      if (p.status !== "Diterima" || p.tanggal !== tanggal || sudahKeluar(p)) continue;
      for (const { layanan, menuId, nama, jumlahPorsi } of p.paket) {
        if (layanan !== "Langganan") tambah(menuId, nama, jumlahPorsi);
      }
    }
    return { tanggal, menu: [...menu.values()] };
  });
}

/** Angka sumbu yang bulat, dari 0 sampai sama dengan atau di atas `terbesar`. */
export function sumbu(terbesar: number): number[] {
  if (terbesar <= 0) return [0, 1];
  const kasar = terbesar / 4;
  const pangkat = 10 ** Math.floor(Math.log10(kasar));
  const langkah = Math.max(
    1,
    [1, 2, 2.5, 5, 10].map((k) => k * pangkat).find((k) => k >= kasar && Number.isInteger(Math.max(k, 1)))!,
  );
  return Array.from(
    { length: Math.ceil(terbesar / langkah) + 1 },
    (_, i) => i * langkah,
  );
}
