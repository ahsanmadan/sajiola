// Kontrak langganan antara dashboard pemilik dan akun pelanggan.
// Satu jatah = satu porsi. Rencana tiap tanggal dihitung dari keadaan saat
// tanggal itu terkunci, jadi jeda, ganti hari, tambah porsi, atau gagal kirim
// yang datang belakangan tidak mengubah jadwal yang sudah lewat atau terkunci.
// shortcut: simpanan di browser ini saja dan memakai jam perangkat, ganti dengan
// API langganan dan zona waktu usaha saat server tersedia.

import type { Pesanan } from "./pesanan";
import { bacaSimpanan, sekaliSah } from "./simpanan";

export interface Pola {
  /** Waktu ISO saat pola disimpan. */
  waktu: string;
  /** 0 = Minggu sampai 6 = Sabtu. */
  hari: number[];
  porsi: number;
  /** hh:mm */
  jam: string;
}

export interface CatatanKirim {
  waktu: string;
  status: "Terkirim" | "Gagal";
  porsi: number;
  /** Jatah yang terpakai. Gagal karena usaha selalu 0. */
  terpakai: number;
  alasan: string;
}

export interface TujuanLangganan {
  penerima: string;
  noHp: string;
  alamatLengkap: string;
  patokan: string;
}

export interface Langganan {
  id: string;
  nomor: number;
  dibuat: string;
  /** `null` bila ditambah sendiri oleh pemilik. */
  nomorPesanan: number | null;
  /** Awalan nomor pesanannya, bila ada. */
  awalanPesanan?: string;
  pelanggan: { nama: string; noHp: string };
  tujuan: TujuanLangganan;
  /** Alergi, pantangan, atau pesan untuk dapur. */
  catatan: string;
  paket: { menuId: string; nama: string };
  /** yyyy-mm-dd, tanggal kirim paling awal. */
  mulai: string;
  /** Jam yang diminta saat memesan, usulan untuk pola pertama. */
  jam: string;
  jatahAwal: number;
  tambahan: { waktu: string; porsi: number }[];
  /** Kosong berarti hari kirimnya belum diatur pemilik. */
  pola: Pola[];
  /** Porsi khusus per tanggal. 0 berarti dilewati. */
  khusus: Record<string, number>;
  jeda: { mulai: string; akhir: string | null }[];
  berhenti: { waktu: string; alasan: string } | null;
  kirim: Record<string, CatatanKirim>;
}

export interface MenuPengganti {
  tanggal: string;
  /** Paket yang menunya diganti pada tanggal itu. */
  menuId: string;
  nama: string;
}

export interface DataLangganan {
  /** Batas perubahan pada hari sebelum kirim, urut dari yang paling lama. */
  batas: { berlaku: string; jam: string }[];
  menu: MenuPengganti[];
  langganan: Langganan[];
}

export type StatusLangganan =
  | "Perlu jadwal"
  | "Aktif"
  | "Dijeda"
  | "Selesai"
  | "Berhenti";

export interface JadwalLangganan {
  tanggal: string;
  jam: string;
  /** Porsi yang dimasak, sudah dibatasi sisa jatah. 0 bila tidak dikirim. */
  porsi: number;
  keadaan: "kirim" | "dilewati" | "dijeda";
  terkunci: boolean;
  catatan: CatatanKirim | null;
}

export type Hasil = { galat: string | null };

export const JAM_BATAS_AWAL = "18:00";
export const PORSI_MAKSIMAL = 1000;
export const ALASAN_BERHENTI_MAKSIMAL = 300;

export const kunciLangganan = (idUsaha: string) =>
  `sajiola_langganan_v1:${idUsaha}`;

/* Tanggal */

const dua = (n: number) => String(n).padStart(2, "0");

export const tanggalIso = (d: Date) =>
  `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`;

export function geserTanggal(tanggal: string, hari: number): string {
  const d = new Date(`${tanggal}T12:00`);
  d.setDate(d.getDate() + hari);
  return tanggalIso(d);
}

const hariKe = (tanggal: string) => new Date(`${tanggal}T12:00`).getDay();

const jamSah = (nilai: unknown): nilai is string =>
  typeof nilai === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(nilai);

// Tanggal yang sama muncul di ribuan catatan, jadi cukup diperiksa sekali.
const pernahSah = new Set<string>();

function tanggalSah(nilai: unknown): nilai is string {
  if (typeof nilai !== "string") return false;
  if (pernahSah.has(nilai)) return true;
  const sah =
    /^\d{4}-\d\d-\d\d$/.test(nilai) &&
    !Number.isNaN(Date.parse(`${nilai}T12:00`)) &&
    tanggalIso(new Date(`${nilai}T12:00`)) === nilai;
  if (sah) pernahSah.add(nilai);
  return sah;
}

/* Batas perubahan */

type Batas = DataLangganan["batas"];

const jamBatas = (batas: Batas, tanggal: string) =>
  batas.findLast((b) => b.berlaku <= tanggal)?.jam ?? JAM_BATAS_AWAL;

/** Saat jadwal satu tanggal terkunci: jam batas pada hari sebelumnya. */
export const waktuKunci = (batas: Batas, tanggal: string) =>
  new Date(`${geserTanggal(tanggal, -1)}T${jamBatas(batas, tanggal)}`);

export const terkunci = (batas: Batas, tanggal: string, kini: Date) =>
  kini >= waktuKunci(batas, tanggal);

interface HariKalender {
  kunci: number;
  hari: number;
  besok: string;
}
const kalender = new WeakMap<Batas, Map<string, HariKalender>>();

/** Sama untuk semua langganan, jadi tiap tanggal cukup dihitung sekali per batas. */
function hariKalender(batas: Batas, tanggal: string): HariKalender {
  let isi = kalender.get(batas);
  if (!isi) kalender.set(batas, (isi = new Map()));
  let hari = isi.get(tanggal);
  if (!hari) {
    hari = {
      kunci: waktuKunci(batas, tanggal).getTime(),
      hari: hariKe(tanggal),
      besok: geserTanggal(tanggal, 1),
    };
    isi.set(tanggal, hari);
  }
  return hari;
}

/** Tanggal terdekat yang jadwalnya masih bisa diubah. */
export function tanggalTerbuka(batas: Batas, kini: Date): string {
  let tanggal = geserTanggal(tanggalIso(kini), 1);
  while (terkunci(batas, tanggal, kini)) tanggal = geserTanggal(tanggal, 1);
  return tanggal;
}

/* Perhitungan */

const jumlah = (nilai: number[]) => nilai.reduce((n, x) => n + x, 0);

export const totalJatah = (l: Langganan) =>
  l.jatahAwal + jumlah(l.tambahan.map((t) => t.porsi));

/** Jatah yang belum terpakai, termasuk yang sudah dijadwalkan. */
export const sisaJatah = (l: Langganan) =>
  totalJatah(l) - jumlah(Object.values(l.kirim).map((k) => k.terpakai));

const sedangDijeda = (l: Langganan) => l.jeda.at(-1)?.akhir === null;

export function statusLangganan(l: Langganan): StatusLangganan {
  if (l.berhenti) return "Berhenti";
  if (sisaJatah(l) <= 0) return "Selesai";
  if (l.pola.length === 0) return "Perlu jadwal";
  return sedangDijeda(l) ? "Dijeda" : "Aktif";
}

/**
 * Jadwal dari tanggal mulai sampai `sampai`. Tanggal di luar hari kirim tidak
 * ikut, dan jadwal berhenti saat jatahnya habis.
 */
export function jadwalLangganan(
  l: Langganan,
  batas: Batas,
  sampai: string,
  kini: Date,
): JadwalLangganan[] {
  const hasil: JadwalLangganan[] = [];
  if (l.pola.length === 0) return hasil;
  let tersedia = l.jatahAwal;
  // Jatah yang baru bisa dipakai setelah waktunya: tambahan dan porsi gagal.
  let nanti = l.tambahan.map((t) => ({
    waktu: Date.parse(t.waktu),
    porsi: t.porsi,
  }));

  const waktuPola = l.pola.map((p) => Date.parse(p.waktu));
  const jeda = l.jeda.map((j) => ({
    mulai: Date.parse(j.mulai),
    akhir: j.akhir ? Date.parse(j.akhir) : Infinity,
  }));
  const berhenti = l.berhenti ? Date.parse(l.berhenti.waktu) : Infinity;

  for (let t = l.mulai, besok; t <= sampai; t = besok) {
    const { kunci, hari, besok: lanjut } = hariKalender(batas, t);
    besok = lanjut;
    if (nanti.length > 0) {
      tersedia += jumlah(nanti.filter((n) => n.waktu < kunci).map((n) => n.porsi));
      nanti = nanti.filter((n) => n.waktu >= kunci);
    }

    const pola = l.pola[waktuPola.findLastIndex((w) => w < kunci)] ?? l.pola[0]!;
    const catatan = l.kirim[t] ?? null;
    if (catatan) {
      tersedia -= catatan.porsi;
      if (catatan.porsi > catatan.terpakai) {
        nanti.push({
          waktu: Date.parse(catatan.waktu),
          porsi: catatan.porsi - catatan.terpakai,
        });
      }
      hasil.push({
        tanggal: t,
        jam: pola.jam,
        porsi: catatan.porsi,
        keadaan: "kirim",
        terkunci: true,
        catatan,
      });
      continue;
    }

    if (berhenti < kunci) continue;
    const khusus = l.khusus[t];
    const rencana = khusus ?? (pola.hari.includes(hari) ? pola.porsi : null);
    if (rencana === null) continue;
    const dijeda = jeda.some((j) => j.mulai < kunci && j.akhir >= kunci);
    const porsi =
      dijeda || rencana === 0 ? 0 : Math.max(0, Math.min(rencana, tersedia));
    if (!dijeda && rencana > 0 && porsi === 0) continue;
    tersedia -= porsi;
    hasil.push({
      tanggal: t,
      jam: pola.jam,
      porsi,
      keadaan: dijeda ? "dijeda" : rencana === 0 ? "dilewati" : "kirim",
      terkunci: kini.getTime() >= kunci,
      catatan: null,
    });
  }
  return hasil;
}

const jadwalPada = (l: Langganan, batas: Batas, tanggal: string, kini: Date) => {
  const akhir = jadwalLangganan(l, batas, tanggal, kini).at(-1);
  return akhir?.tanggal === tanggal ? akhir : null;
};

/** Tanggal porsi terakhir, atau `null` bila belum bisa diperkirakan. */
export function perkiraanHabis(
  l: Langganan,
  batas: Batas,
  kini: Date,
): string | null {
  if (statusLangganan(l) !== "Aktif") return null;
  const hariIni = tanggalIso(kini);
  const awal = l.mulai > hariIni ? l.mulai : hariIni;
  // Diperpanjang bertahap supaya paket biasa tidak menghitung bertahun-tahun.
  for (const hari of [60, 400, 2000]) {
    const kirim = jadwalLangganan(l, batas, geserTanggal(awal, hari), kini).filter(
      (j) => j.keadaan === "kirim",
    );
    const dijadwalkan = jumlah(
      kirim.map((j) => (j.catatan ? j.catatan.terpakai : j.porsi)),
    );
    if (dijadwalkan >= totalJatah(l)) return kirim.at(-1)?.tanggal ?? null;
  }
  return null;
}

export interface KirimanHari {
  langganan: Langganan;
  jadwal: JadwalLangganan;
  menu: string;
}

export interface RingkasanHari {
  terkunci: boolean;
  porsi: number;
  /** Diurutkan menurut jam lalu nama. */
  kiriman: KirimanHari[];
  dilewati: number;
  dijeda: number;
  dapur: {
    menu: string;
    porsi: number;
    catatan: { teks: string; porsi: number }[];
  }[];
}

export const namaMenu = (
  menu: MenuPengganti[],
  paket: Langganan["paket"],
  tanggal: string,
) =>
  menu.find((m) => m.tanggal === tanggal && m.menuId === paket.menuId)?.nama ??
  paket.nama;

/** Yang dimasak dan dikirim pada satu tanggal. */
export const ringkasHari = (
  data: DataLangganan,
  tanggal: string,
  kini: Date,
): RingkasanHari => ringkasBeberapaHari(data, [tanggal], kini)[0]!;

/** Sama dengan `ringkasHari` per tanggal, tetapi jadwalnya cukup disusun sekali. */
export function ringkasBeberapaHari(
  data: DataLangganan,
  tanggal: string[],
  kini: Date,
): RingkasanHari[] {
  const akhir = tanggal.reduce((a, b) => (a > b ? a : b), "");
  const perHari = new Map<string, KirimanHari[]>(tanggal.map((t) => [t, []]));
  for (const langganan of data.langganan) {
    for (const jadwal of jadwalLangganan(langganan, data.batas, akhir, kini)) {
      const hari = perHari.get(jadwal.tanggal);
      if (!hari) continue;
      const menu = namaMenu(data.menu, langganan.paket, jadwal.tanggal);
      hari.push({ langganan, jadwal, menu });
    }
  }
  return tanggal.map((t) => ringkasKiriman(data, t, kini, perHari.get(t)!));
}

function ringkasKiriman(
  data: DataLangganan,
  tanggal: string,
  kini: Date,
  semua: KirimanHari[],
): RingkasanHari {
  const kiriman = semua
    .filter((k) => k.jadwal.keadaan === "kirim")
    .sort(
      (a, b) =>
        a.jadwal.jam.localeCompare(b.jadwal.jam) ||
        a.langganan.pelanggan.nama.localeCompare(b.langganan.pelanggan.nama, "id"),
    );

  const dapur = new Map<string, RingkasanHari["dapur"][number]>();
  for (const { langganan, jadwal, menu } of kiriman) {
    const baris = dapur.get(menu) ?? { menu, porsi: 0, catatan: [] };
    baris.porsi += jadwal.porsi;
    const teks = langganan.catatan.trim();
    if (teks) {
      const sama = baris.catatan.find(
        (c) => c.teks.toLowerCase() === teks.toLowerCase(),
      );
      if (sama) sama.porsi += jadwal.porsi;
      else baris.catatan.push({ teks, porsi: jadwal.porsi });
    }
    dapur.set(menu, baris);
  }

  return {
    terkunci: terkunci(data.batas, tanggal, kini),
    porsi: jumlah(kiriman.map((k) => k.jadwal.porsi)),
    kiriman,
    dilewati: semua.filter((k) => k.jadwal.keadaan === "dilewati").length,
    dijeda: semua.filter((k) => k.jadwal.keadaan === "dijeda").length,
    dapur: [...dapur.values()].sort((a, b) => b.porsi - a.porsi),
  };
}

export type PerluDicek =
  | { jenis: "jadwal"; langganan: Langganan }
  /** Satu baris per tanggal, bukan per pelanggan. */
  | { jenis: "belum ditandai"; tanggal: string; jumlah: number }
  | { jenis: "hampir habis"; langganan: Langganan; sisa: number };

/** Yang menunggu tindakan pemilik, urut dari yang paling mendesak. */
export function perluDicek(data: DataLangganan, kini: Date): PerluDicek[] {
  const kemarin = geserTanggal(tanggalIso(kini), -1);
  const jadwal: PerluDicek[] = [];
  const lewat = new Map<string, number>();
  const habis: PerluDicek[] = [];
  for (const langganan of data.langganan) {
    const status = statusLangganan(langganan);
    if (status === "Perlu jadwal") jadwal.push({ jenis: "jadwal", langganan });
    for (const j of jadwalLangganan(langganan, data.batas, kemarin, kini)) {
      if (j.keadaan === "kirim" && !j.catatan) {
        lewat.set(j.tanggal, (lewat.get(j.tanggal) ?? 0) + 1);
      }
    }
    const sisa = sisaJatah(langganan);
    if (status === "Aktif" && sisa <= 2 * langganan.pola.at(-1)!.porsi) {
      habis.push({ jenis: "hampir habis", langganan, sisa });
    }
  }
  const belum = [...lewat]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([tanggal, banyak]): PerluDicek => ({
      jenis: "belum ditandai",
      tanggal,
      jumlah: banyak,
    }));
  return [...belum, ...jadwal, ...habis];
}

/* Simpanan */

type Objek = Record<string, unknown>;
const objek = (nilai: unknown): Objek | null =>
  typeof nilai === "object" && nilai !== null && !Array.isArray(nilai)
    ? (nilai as Objek)
    : null;
const teksSemua = (nilai: unknown, kunci: string[]) => {
  const o = objek(nilai);
  return o !== null && kunci.every((k) => typeof o[k] === "string");
};
const waktuSah = (nilai: unknown) =>
  typeof nilai === "string" && !Number.isNaN(Date.parse(nilai));
const bulat = (nilai: unknown, min: number): nilai is number =>
  Number.isSafeInteger(nilai) &&
  (nilai as number) >= min &&
  (nilai as number) <= PORSI_MAKSIMAL;
const daftarSah = (nilai: unknown, cek: (o: Objek) => boolean) =>
  Array.isArray(nilai) &&
  nilai.every((n) => {
    const o = objek(n);
    return o !== null && cek(o);
  });
const perTanggalSah = (nilai: unknown, cek: (n: unknown) => boolean) => {
  const o = objek(nilai);
  return (
    o !== null && Object.entries(o).every(([t, n]) => tanggalSah(t) && cek(n))
  );
};
const hariSah = (nilai: unknown) =>
  Array.isArray(nilai) &&
  nilai.length > 0 &&
  new Set(nilai).size === nilai.length &&
  nilai.every((h) => Number.isInteger(h) && h >= 0 && h <= 6);

const langgananSah = sekaliSah((nilai): nilai is Langganan => {
  const l = objek(nilai);
  return (
    l !== null &&
    teksSemua(l, ["id", "catatan"]) &&
    Number.isSafeInteger(l.nomor) &&
    waktuSah(l.dibuat) &&
    (l.nomorPesanan === null || Number.isSafeInteger(l.nomorPesanan)) &&
    teksSemua(l.pelanggan, ["nama", "noHp"]) &&
    teksSemua(l.tujuan, ["penerima", "noHp", "alamatLengkap", "patokan"]) &&
    teksSemua(l.paket, ["menuId", "nama"]) &&
    tanggalSah(l.mulai) &&
    jamSah(l.jam) &&
    bulat(l.jatahAwal, 1) &&
    daftarSah(l.tambahan, (t) => waktuSah(t.waktu) && bulat(t.porsi, 1)) &&
    daftarSah(
      l.pola,
      (p) =>
        waktuSah(p.waktu) && hariSah(p.hari) && bulat(p.porsi, 1) && jamSah(p.jam),
    ) &&
    perTanggalSah(l.khusus, (n) => bulat(n, 0)) &&
    daftarSah(
      l.jeda,
      (j) => waktuSah(j.mulai) && (j.akhir === null || waktuSah(j.akhir)),
    ) &&
    (l.berhenti === null ||
      (teksSemua(l.berhenti, ["waktu", "alasan"]) &&
        waktuSah(objek(l.berhenti)?.waktu))) &&
    perTanggalSah(l.kirim, (n) => {
      const k = objek(n);
      return (
        k !== null &&
        waktuSah(k.waktu) &&
        (k.status === "Terkirim" || k.status === "Gagal") &&
        typeof k.alasan === "string" &&
        bulat(k.porsi, 1) &&
        bulat(k.terpakai, 0) &&
        k.terpakai <= k.porsi
      );
    })
  );
});

interface Mentah {
  batas: Batas;
  menu: MenuPengganti[];
  langganan: unknown[];
}

function muatMentah(idUsaha: string): Mentah {
  let d: Objek | null = null;
  try {
    d = objek(bacaSimpanan(kunciLangganan(idUsaha)));
  } catch {
    // Isi rusak atau penyimpanan diblokir: mulai dari kosong.
  }
  const daftar = (nilai: unknown) => (Array.isArray(nilai) ? nilai : []);
  return {
    batas: daftar(d?.batas)
      .filter((b) => tanggalSah(objek(b)?.berlaku) && jamSah(objek(b)?.jam))
      .sort((a, b) => a.berlaku.localeCompare(b.berlaku)),
    menu: daftar(d?.menu).filter(
      (m) => teksSemua(m, ["menuId", "nama"]) && tanggalSah(objek(m)?.tanggal),
    ),
    langganan: daftar(d?.langganan),
  };
}

function simpan(idUsaha: string, data: Mentah): Hasil {
  try {
    window.localStorage.setItem(kunciLangganan(idUsaha), JSON.stringify(data));
    return { galat: null };
  } catch {
    return {
      galat: "Belum tersimpan. Penyimpanan browser penuh atau diblokir.",
    };
  }
}

/** Data satu usaha, langganan terbaru lebih dulu. Entri rusak dilewati. */
export function muatLangganan(idUsaha: string): DataLangganan {
  const mentah = muatMentah(idUsaha);
  return {
    ...mentah,
    langganan: mentah.langganan
      .filter(langgananSah)
      .sort((a, b) => b.nomor - a.nomor),
  };
}

const nomorBerikut = (langganan: unknown[]) =>
  langganan
    .filter(langgananSah)
    .reduce((besar, l) => Math.max(besar, l.nomor), 100) + 1;

/**
 * Membuat langganan dari pesanan langganan yang sudah diterima. Aman dipanggil
 * berulang kali: satu baris paket hanya menjadi satu langganan.
 */
export function tarikDariPesanan(
  idUsaha: string,
  pesanan: Pesanan[],
  kini = new Date(),
): Hasil {
  const data = muatMentah(idUsaha);
  const ada = new Set(data.langganan.map((l) => objek(l)?.id));
  const baru: Langganan[] = [];
  let nomor: number | undefined;
  for (const p of [...pesanan].sort((a, b) => a.nomor - b.nomor)) {
    if (p.status !== "Diterima") continue;
    p.paket.forEach((paket, i) => {
      const id = `lgn-${p.id}-${i}`;
      if (paket.layanan !== "Langganan" || ada.has(id)) return;
      if (!bulat(paket.jumlahPorsi, 1)) return;
      const { penerima, noHp, alamatLengkap, patokan } = p.tujuan;
      nomor ??= nomorBerikut(data.langganan);
      baru.push({
        id,
        nomor: nomor++,
        dibuat: kini.toISOString(),
        nomorPesanan: p.nomor,
        ...(p.awalan ? { awalanPesanan: p.awalan } : {}),
        pelanggan: { nama: p.pemesan.nama, noHp: p.pemesan.noHp },
        tujuan: { penerima, noHp, alamatLengkap, patokan },
        catatan: [p.catatan, paket.catatan]
          .map((c) => c.trim())
          .filter(Boolean)
          .join(", "),
        paket: { menuId: paket.menuId, nama: paket.nama },
        mulai: p.tanggal,
        jam: p.jam,
        jatahAwal: paket.jumlahPorsi,
        tambahan: [],
        pola: [],
        khusus: {},
        jeda: [],
        berhenti: null,
        kirim: {},
      });
    });
  }
  if (baru.length === 0) return { galat: null };
  return simpan(idUsaha, { ...data, langganan: [...data.langganan, ...baru] });
}

export interface IsiJadwal {
  /** Hanya dipakai saat pola pertama diatur. */
  mulai: string;
  hari: number[];
  porsi: number;
  jam: string;
}

export function periksaJadwal(isi: IsiJadwal, kini: Date): string | null {
  if (!tanggalSah(isi.mulai) || isi.mulai < tanggalIso(kini)) {
    return "Pilih tanggal mulai hari ini atau sesudahnya.";
  }
  return periksaPola(isi);
}

function periksaPola(isi: Omit<IsiJadwal, "mulai">): string | null {
  if (!hariSah(isi.hari)) return "Pilih paling sedikit satu hari kirim.";
  if (!bulat(isi.porsi, 1)) return `Isi 1 sampai ${PORSI_MAKSIMAL} porsi per kirim.`;
  return jamSah(isi.jam) ? null : "Pilih jam kirim.";
}

const polaBaru = (isi: IsiJadwal, kini: Date): Pola => ({
  waktu: kini.toISOString(),
  hari: [...isi.hari].sort((a, b) => a - b),
  porsi: isi.porsi,
  jam: isi.jam,
});

export type LanggananBaru = Pick<
  Langganan,
  "pelanggan" | "tujuan" | "catatan" | "paket"
> & { jatah: number; jadwal: IsiJadwal };

function periksaData(
  isi: Pick<Langganan, "pelanggan" | "tujuan">,
): string | null {
  if (!isi.pelanggan.nama.trim()) return "Isi nama pelanggan.";
  if (!isi.tujuan.alamatLengkap.trim()) return "Isi alamat kirim.";
  return null;
}

export function periksaLanggananBaru(
  isi: LanggananBaru,
  kini: Date,
): string | null {
  // Mengikuti urutan formulir: nama, paket, jatah, jadwal, lalu alamat.
  return (
    (isi.pelanggan.nama.trim() ? null : periksaData(isi)) ??
    (isi.paket.nama.trim() ? null : "Pilih paket.") ??
    (bulat(isi.jatah, 1) ? null : `Isi jatah 1 sampai ${PORSI_MAKSIMAL} porsi.`) ??
    periksaJadwal(isi.jadwal, kini) ??
    periksaData(isi)
  );
}

/** Langganan yang ditambah pemilik sendiri, misalnya dari WhatsApp. */
export function buatLangganan(
  idUsaha: string,
  isi: LanggananBaru,
  kini = new Date(),
): Hasil & { id: string | null } {
  const galat = periksaLanggananBaru(isi, kini);
  if (galat) return { galat, id: null };
  const data = muatMentah(idUsaha);
  const nomor = nomorBerikut(data.langganan);
  const id = `lgn-${kini.getTime()}-${nomor}`;
  const langganan: Langganan = {
    id,
    nomor,
    dibuat: kini.toISOString(),
    nomorPesanan: null,
    pelanggan: isi.pelanggan,
    tujuan: isi.tujuan,
    catatan: isi.catatan.trim(),
    paket: isi.paket,
    mulai: isi.jadwal.mulai,
    jam: isi.jadwal.jam,
    jatahAwal: isi.jatah,
    tambahan: [],
    pola: [polaBaru(isi.jadwal, kini)],
    khusus: {},
    jeda: [],
    berhenti: null,
    kirim: {},
  };
  const hasil = simpan(idUsaha, {
    ...data,
    langganan: [...data.langganan, langganan],
  });
  return { ...hasil, id: hasil.galat ? null : id };
}

/** Menjalankan satu perubahan. Isi `ubah` mengembalikan teks bila ditolak. */
function perbarui(
  idUsaha: string,
  id: string,
  ubah: (l: Langganan, data: Mentah) => Langganan | string,
): Hasil {
  const data = muatMentah(idUsaha);
  const lama = data.langganan.filter(langgananSah).find((l) => l.id === id);
  if (!lama) return { galat: "Langganan tidak ditemukan." };
  const baru = ubah(lama, data);
  if (typeof baru === "string") return { galat: baru };
  return simpan(idUsaha, {
    ...data,
    langganan: data.langganan.map((l) => (l === lama ? baru : l)),
  });
}

const SUDAH_BERHENTI = "Langganan ini sudah berhenti.";

/** Pola pertama berlaku sejak `mulai`, berikutnya sejak tanggal yang terbuka. */
export const aturJadwal = (
  idUsaha: string,
  id: string,
  isi: IsiJadwal,
  kini = new Date(),
) =>
  perbarui(idUsaha, id, (l) => {
    if (l.berhenti) return SUDAH_BERHENTI;
    const pertama = l.pola.length === 0;
    const galat = pertama ? periksaJadwal(isi, kini) : periksaPola(isi);
    if (galat) return galat;
    return {
      ...l,
      mulai: pertama ? isi.mulai : l.mulai,
      pola: [...l.pola, polaBaru(isi, kini)],
    };
  });

export const ubahData = (
  idUsaha: string,
  id: string,
  isi: Pick<Langganan, "pelanggan" | "tujuan" | "catatan">,
) =>
  perbarui(
    idUsaha,
    id,
    (l) =>
      periksaData(isi) ?? {
        ...l,
        pelanggan: isi.pelanggan,
        tujuan: isi.tujuan,
        catatan: isi.catatan.trim(),
      },
  );

/** Porsi khusus satu tanggal: 0 melewati, `null` kembali ke pola biasa. */
export const aturTanggal = (
  idUsaha: string,
  id: string,
  tanggal: string,
  porsi: number | null,
  kini = new Date(),
) =>
  perbarui(idUsaha, id, (l, data) => {
    if (l.berhenti) return SUDAH_BERHENTI;
    if (l.pola.length === 0) return "Atur hari kirim dulu.";
    if (!tanggalSah(tanggal) || tanggal < l.mulai) {
      return "Tanggal itu sebelum langganan dimulai.";
    }
    if (terkunci(data.batas, tanggal, kini)) {
      return "Jadwal tanggal itu sudah terkunci.";
    }
    if (porsi !== null && !bulat(porsi, 0)) {
      return `Isi 0 sampai ${PORSI_MAKSIMAL} porsi.`;
    }
    const khusus = { ...l.khusus };
    if (porsi === null) delete khusus[tanggal];
    else khusus[tanggal] = porsi;
    return { ...l, khusus };
  });

export const jedaLangganan = (idUsaha: string, id: string, kini = new Date()) =>
  perbarui(idUsaha, id, (l) =>
    statusLangganan(l) === "Aktif"
      ? { ...l, jeda: [...l.jeda, { mulai: kini.toISOString(), akhir: null }] }
      : "Hanya langganan aktif yang bisa dijeda.",
  );

export const lanjutkanLangganan = (
  idUsaha: string,
  id: string,
  kini = new Date(),
) =>
  perbarui(idUsaha, id, (l) =>
    !l.berhenti && sedangDijeda(l)
      ? {
          ...l,
          jeda: l.jeda.map((j) =>
            j.akhir === null ? { ...j, akhir: kini.toISOString() } : j,
          ),
        }
      : "Langganan ini tidak sedang dijeda.",
  );

/** Jadwal yang sudah terkunci tetap dikirim, sisanya dibatalkan. */
export const akhiriLangganan = (
  idUsaha: string,
  id: string,
  alasan: string,
  kini = new Date(),
) =>
  perbarui(idUsaha, id, (l) => {
    if (l.berhenti) return SUDAH_BERHENTI;
    const teks = alasan.trim();
    if (!teks) return "Isi alasan berhenti.";
    if (teks.length > ALASAN_BERHENTI_MAKSIMAL) {
      return `Alasan paling panjang ${ALASAN_BERHENTI_MAKSIMAL} huruf.`;
    }
    return { ...l, berhenti: { waktu: kini.toISOString(), alasan: teks } };
  });

export const tambahPorsi = (
  idUsaha: string,
  id: string,
  porsi: number,
  kini = new Date(),
) =>
  perbarui(idUsaha, id, (l) => {
    if (l.berhenti) return SUDAH_BERHENTI;
    if (!bulat(porsi, 1)) return `Isi 1 sampai ${PORSI_MAKSIMAL} porsi.`;
    return {
      ...l,
      tambahan: [...l.tambahan, { waktu: kini.toISOString(), porsi }],
    };
  });

export type HasilKirim =
  | { status: "Terkirim" }
  /** `hangus` hanya bila penyebabnya pelanggan dan pemilik memutuskannya. */
  | { status: "Gagal"; alasan: string; hangus: boolean };

/** Menandai satu atau banyak kiriman sekaligus. Ditolak semua bila ada yang salah. */
export function tandaiKirim(
  idUsaha: string,
  ids: string[],
  tanggal: string,
  hasil: HasilKirim,
  kini = new Date(),
): Hasil {
  if (!tanggalSah(tanggal) || tanggal > tanggalIso(kini)) {
    return { galat: "Kiriman baru bisa ditandai pada hari kirim." };
  }
  if (hasil.status === "Gagal" && !hasil.alasan.trim()) {
    return { galat: "Isi alasan gagal kirim." };
  }
  const data = muatMentah(idUsaha);
  const langganan = [...data.langganan];
  for (const id of ids) {
    const i = langganan.findIndex((l) => langgananSah(l) && l.id === id);
    if (i < 0) return { galat: "Langganan tidak ditemukan." };
    const l = langganan[i] as Langganan;
    const jadwal = jadwalPada(l, data.batas, tanggal, kini);
    if (jadwal?.keadaan !== "kirim") {
      return { galat: `Tidak ada kiriman untuk ${l.pelanggan.nama} pada tanggal itu.` };
    }
    if (jadwal.catatan) {
      return { galat: `Kiriman ${l.pelanggan.nama} sudah ditandai.` };
    }
    const terpakai =
      hasil.status === "Terkirim" || hasil.hangus ? jadwal.porsi : 0;
    if (terpakai > sisaJatah(l)) {
      return { galat: `Sisa jatah ${l.pelanggan.nama} tidak cukup.` };
    }
    langganan[i] = {
      ...l,
      kirim: {
        ...l.kirim,
        [tanggal]: {
          waktu: kini.toISOString(),
          status: hasil.status,
          porsi: jadwal.porsi,
          terpakai,
          alasan: hasil.status === "Gagal" ? hasil.alasan.trim() : "",
        },
      },
    };
  }
  return simpan(idUsaha, { ...data, langganan });
}

/** Membatalkan tanda yang salah tekan. */
export function batalkanTanda(
  idUsaha: string,
  ids: string[],
  tanggal: string,
): Hasil {
  const data = muatMentah(idUsaha);
  return simpan(idUsaha, {
    ...data,
    langganan: data.langganan.map((l) => {
      if (!langgananSah(l) || !ids.includes(l.id)) return l;
      const kirim = { ...l.kirim };
      delete kirim[tanggal];
      return { ...l, kirim };
    }),
  });
}

/** Batas baru berlaku mulai tanggal pertama yang belum terkunci. */
export function aturBatas(
  idUsaha: string,
  jam: string,
  kini = new Date(),
): Hasil {
  if (!jamSah(jam)) return { galat: "Pilih jam batas perubahan." };
  const data = muatMentah(idUsaha);
  const lama = tanggalTerbuka(data.batas, kini);
  const baru = tanggalTerbuka([{ berlaku: "0000-01-01", jam }], kini);
  const berlaku = lama > baru ? lama : baru;
  return simpan(idUsaha, {
    ...data,
    batas: [
      ...data.batas.filter((b) => b.berlaku < berlaku),
      { berlaku, jam },
    ],
  });
}

/** Jam batas yang berlaku untuk jadwal yang masih terbuka. */
export const batasSekarang = (data: DataLangganan) =>
  data.batas.at(-1)?.jam ?? JAM_BATAS_AWAL;

/** Mengganti menu satu paket pada satu tanggal, `null` kembali ke menu paket. */
export function gantiMenu(
  idUsaha: string,
  tanggal: string,
  menuId: string,
  nama: string | null,
  kini = new Date(),
): Hasil {
  const data = muatMentah(idUsaha);
  if (!tanggalSah(tanggal) || terkunci(data.batas, tanggal, kini)) {
    return { galat: "Menu tanggal itu sudah terkunci." };
  }
  if (nama !== null && !nama.trim()) return { galat: "Pilih menu pengganti." };
  const lain = data.menu.filter(
    (m) => m.tanggal !== tanggal || m.menuId !== menuId,
  );
  return simpan(idUsaha, {
    ...data,
    menu: nama === null ? lain : [...lain, { tanggal, menuId, nama: nama.trim() }],
  });
}
