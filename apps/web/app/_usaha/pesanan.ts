// Kontrak pesanan antara checkout pelanggan dan dashboard pemilik. Berkas ini
// sama persis di kedua sisi. Checkout membuat, dashboard memutuskan.
// shortcut: simpanan di browser ini saja, ganti dengan API pesanan saat tersedia.

import { bacaSimpanan, sekaliSah } from "./simpanan";

export const statusPesanan = [
  "Menunggu konfirmasi",
  "Diterima",
  "Ditolak",
] as const;
export type StatusPesanan = (typeof statusPesanan)[number];

const layananPesanan = ["Langganan", "Katering Acara", "Keduanya"] as const;

/** Nama dan harga disalin saat memesan, jadi tidak ikut berubah dengan menu. */
export interface PaketPesanan {
  menuId: string;
  nama: string;
  layanan: (typeof layananPesanan)[number];
  hargaPerPorsi: number;
  jumlahPorsi: number;
  catatan: string;
  /** Pemilik mengecualikan menu ini dari pajak. */
  bebasPajak?: true;
}

/** Aturan pajak saat memesan. Disalin, jadi tidak ikut berubah dengan pengaturan. */
export interface PajakPesanan {
  /** Persen. */
  tarif: number;
  /** Harga menu sudah termasuk pajak. */
  termasuk: boolean;
  /** Ongkir ikut dikenai pajak. */
  ongkir: boolean;
}

export interface TujuanPesanan {
  penerima: string;
  noHp: string;
  alamatLengkap: string;
  patokan: string;
  /** Kosong bila pelanggan tidak mengisi titik peta. */
  latitude: string;
  longitude: string;
}

/** Pembayaran belum tersedia, jadi semua pesanan berarti belum dibayar. */
export interface Pesanan {
  id: string;
  nomor: number;
  /** Ditulis di depan nomor, misalnya AFH-. */
  awalan?: string;
  /** Waktu memesan dalam format ISO. */
  dibuat: string;
  status: StatusPesanan;
  pemesan: { nama: string; noHp: string; email: string };
  tujuan: TujuanPesanan;
  /** yyyy-mm-dd */
  tanggal: string;
  /** hh:mm */
  jam: string;
  /** Alergi atau pantangan. */
  catatan: string;
  /** Catatan khusus untuk dapur. */
  dapur?: string;
  perusahaan?: string;
  /** Nama area kirim yang dipilih pelanggan. */
  area?: string;
  /** Nama lokasi bila diambil sendiri. `tujuan` lalu berisi alamat lokasi itu. */
  ambil?: string;
  /** Tidak ada bila usaha tidak mengenakan pajak saat memesan. */
  pajak?: PajakPesanan;
  /** `null` untuk pesanan tanpa paket acara: cara bayarnya belum ditetapkan. */
  caraBayar: "dp" | "lunas" | null;
  paket: PaketPesanan[];
  /** Rupiah. `null` sampai pemilik mengisinya. */
  ongkir: number | null;
  /** Rupiah. Hanya diisi bila pelanggan memilih DP. */
  dp: number | null;
  /** Alasan penolakan, kosong bila tidak ditolak. */
  alasan: string;
  /** Waktu ISO tiap tahap di `tahapPesanan` yang sudah dilewati, berurutan. */
  tahap?: string[];
}

export type PesananBaru = Omit<
  Pesanan,
  "id" | "nomor" | "dibuat" | "status" | "ongkir" | "dp" | "alasan" | "tahap"
> & {
  /** Diisi bila ongkirnya sudah pasti saat memesan. */
  ongkir?: number;
};

export type KeputusanPesanan =
  | { status: "Diterima"; ongkir: number; dp: number | null }
  | { status: "Ditolak"; alasan: string };

export const ALASAN_MAKSIMAL = 300;

export const kunciPesanan = (idUsaha: string) =>
  `sajiola_pesanan_v1:${idUsaha}`;

export const subtotalPesanan = (p: Pick<Pesanan, "paket">) =>
  p.paket.reduce((n, i) => n + i.hargaPerPorsi * i.jumlahPorsi, 0);

type Tagihan = Pick<Pesanan, "paket" | "ongkir" | "pajak">;

/** Pajak di dalam atau di atas `harga`, rupiah bulat. */
export const hitungPajak = (
  harga: number,
  { tarif, termasuk }: Pick<PajakPesanan, "tarif" | "termasuk">,
) =>
  Math.round(
    termasuk ? harga - harga / (1 + tarif / 100) : (harga * tarif) / 100,
  );

export function pajakPesanan({ paket, ongkir, pajak }: Tagihan): number {
  if (!pajak) return 0;
  const kena = subtotalPesanan({ paket: paket.filter((i) => !i.bebasPajak) });
  return hitungPajak(kena + (pajak.ongkir ? (ongkir ?? 0) : 0), pajak);
}

/** Pajak yang belum ada di harga menu, jadi menambah total. */
export const pajakDitambahkan = (p: Tagihan) =>
  p.pajak && !p.pajak.termasuk ? pajakPesanan(p) : 0;

export const totalPesanan = (p: Tagihan) =>
  subtotalPesanan(p) + (p.ongkir ?? 0) + pajakDitambahkan(p);

/** Nomor yang dibaca orang, misalnya AFH-1001. */
export const kodePesanan = ({ awalan, nomor }: Pick<Pesanan, "awalan" | "nomor">) =>
  `${awalan || "#"}${nomor}`;

/** Belum dijawab, atau diterima otomatis tetapi ongkir atau DP-nya belum diisi. */
export const perluKeputusan = (
  p: Pick<Pesanan, "status" | "ongkir" | "caraBayar" | "dp">,
) =>
  p.status === "Menunggu konfirmasi" ||
  (p.status === "Diterima" &&
    (p.ongkir === null || (p.caraBayar === "dp" && p.dp === null)));

/** Langganan dikirim berkali-kali, jadi diikuti di jadwalnya, bukan di sini. */
export const punyaAcara = (p: Pick<Pesanan, "paket">) =>
  p.paket.some((i) => i.layanan !== "Langganan");

const tahapKirim = ["Dimasak", "Siap dikirim", "Dalam pengiriman", "Terkirim"] as const;
const tahapAmbil = ["Dimasak", "Siap diambil", "Diambil"] as const;
export type Tahap = (typeof tahapKirim)[number] | (typeof tahapAmbil)[number];

export const tahapPesanan = (p: Pick<Pesanan, "ambil">): readonly Tahap[] =>
  p.ambil ? tahapAmbil : tahapKirim;

/** Tahap terakhir yang dilewati, atau `null` bila belum mulai dimasak. */
export const tahapKini = (p: Pick<Pesanan, "ambil" | "tahap">): Tahap | null =>
  tahapPesanan(p)[(p.tahap?.length ?? 0) - 1] ?? null;

/**
 * Tahap yang bisa ditandai pemilik sekarang, atau `null` bila tidak ada.
 * shortcut: belum menunggu pembayaran, wajibkan setelah gateway tersedia.
 */
export const tahapBerikut = (p: Pesanan): Tahap | null =>
  p.status === "Diterima" && !perluKeputusan(p) && punyaAcara(p)
    ? (tahapPesanan(p)[p.tahap?.length ?? 0] ?? null)
    : null;

export const kelompokPesanan = [
  "Menunggu konfirmasi",
  "Diterima",
  "Diproses",
  "Selesai",
  "Ditolak",
] as const;

export const kelompokDari = (p: Pesanan): (typeof kelompokPesanan)[number] => {
  const lewat = p.tahap?.length ?? 0;
  if (p.status !== "Diterima" || lewat === 0) return p.status;
  return lewat === tahapPesanan(p).length ? "Selesai" : "Diproses";
};

/** Makanannya sudah keluar dari dapur. */
export const sudahKeluar = (p: Pesanan) =>
  ["Dalam pengiriman", "Terkirim", "Diambil"].includes(tahapKini(p) ?? "");

type Objek = Record<string, unknown>;
const objek = (nilai: unknown): Objek | null =>
  typeof nilai === "object" && nilai !== null ? (nilai as Objek) : null;
const semuaTeks = (nilai: Objek | null, kunci: string[]) =>
  nilai !== null && kunci.every((k) => typeof nilai[k] === "string");
const rupiah = (nilai: unknown) =>
  typeof nilai === "number" && Number.isSafeInteger(nilai) && nilai >= 0;

function paketSah(nilai: unknown): boolean {
  const p = objek(nilai);
  return (
    semuaTeks(p, ["menuId", "nama", "catatan"]) &&
    layananPesanan.some((l) => l === p?.layanan) &&
    rupiah(p?.hargaPerPorsi) &&
    rupiah(p?.jumlahPorsi) &&
    p?.jumlahPorsi !== 0 &&
    (p?.bebasPajak === undefined || p.bebasPajak === true)
  );
}

function pajakSah(nilai: unknown): boolean {
  const p = objek(nilai);
  return (
    p !== null &&
    typeof p.tarif === "number" &&
    p.tarif >= 0 &&
    p.tarif <= 100 &&
    typeof p.termasuk === "boolean" &&
    typeof p.ongkir === "boolean"
  );
}

const pesananSah = sekaliSah((nilai): nilai is Pesanan => {
  const p = objek(nilai);
  return (
    p !== null &&
    semuaTeks(p, ["id", "dibuat", "tanggal", "jam", "catatan", "alasan"]) &&
    !Number.isNaN(Date.parse(p.dibuat as string)) &&
    /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(`${p.tanggal}T${p.jam}`) &&
    !Number.isNaN(Date.parse(`${p.tanggal}T${p.jam}`)) &&
    Number.isSafeInteger(p.nomor) &&
    statusPesanan.some((s) => s === p.status) &&
    semuaTeks(objek(p.pemesan), ["nama", "noHp", "email"]) &&
    semuaTeks(objek(p.tujuan), [
      "penerima",
      "noHp",
      "alamatLengkap",
      "patokan",
      "latitude",
      "longitude",
    ]) &&
    (p.caraBayar === null || p.caraBayar === "dp" || p.caraBayar === "lunas") &&
    Array.isArray(p.paket) &&
    p.paket.length > 0 &&
    p.paket.every(paketSah) &&
    (p.ongkir === null || rupiah(p.ongkir)) &&
    (p.dp === null || rupiah(p.dp)) &&
    [p.awalan, p.dapur, p.perusahaan, p.area, p.ambil].every(
      (t) => t === undefined || typeof t === "string",
    ) &&
    (p.pajak === undefined || pajakSah(p.pajak)) &&
    (p.tahap === undefined ||
      (p.status === "Diterima" &&
        Array.isArray(p.tahap) &&
        p.tahap.length <= tahapPesanan(p as Pick<Pesanan, "ambil">).length &&
        p.tahap.every((t) => typeof t === "string" && !Number.isNaN(Date.parse(t)))))
  );
});

function muatMentah(idUsaha: string): unknown[] {
  try {
    const data = bacaSimpanan(kunciPesanan(idUsaha));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function simpan(idUsaha: string, data: unknown[]): boolean {
  try {
    window.localStorage.setItem(kunciPesanan(idUsaha), JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

/** Pesanan satu usaha, yang terbaru lebih dulu. Entri rusak dilewati. */
export const muatPesanan = (idUsaha: string): Pesanan[] =>
  muatMentah(idUsaha)
    .filter(pesananSah)
    .sort((a, b) => b.nomor - a.nomor);

/** Mengembalikan `null` bila penyimpanan browser penuh atau diblokir. */
export function buatPesanan(
  idUsaha: string,
  isi: PesananBaru,
  terimaOtomatis = false,
): Pesanan | null {
  const mentah = muatMentah(idUsaha);
  const nomor =
    mentah
      .filter(pesananSah)
      .reduce((besar, p) => Math.max(besar, p.nomor), 1000) + 1;
  const kini = new Date();
  const pesanan: Pesanan = {
    ...isi,
    id: `psn-${kini.getTime()}-${nomor}`,
    nomor,
    dibuat: kini.toISOString(),
    status: terimaOtomatis ? "Diterima" : "Menunggu konfirmasi",
    ongkir: isi.ongkir ?? null,
    dp: null,
    alasan: "",
  };
  return simpan(idUsaha, [...mentah, pesanan]) ? pesanan : null;
}

/** Pesan kesalahan keputusan pemilik, atau `null` bila boleh disimpan. */
export function periksaKeputusan(
  pesanan: Pesanan,
  keputusan: KeputusanPesanan,
): string | null {
  if (!perluKeputusan(pesanan)) {
    return "Pesanan ini sudah diputuskan.";
  }
  if (keputusan.status === "Ditolak") {
    const alasan = keputusan.alasan.trim();
    if (!alasan) return "Isi alasan penolakan.";
    return alasan.length > ALASAN_MAKSIMAL
      ? `Alasan paling panjang ${ALASAN_MAKSIMAL} huruf.`
      : null;
  }
  if (!rupiah(keputusan.ongkir)) return "Isi ongkir, atau 0 bila gratis.";
  if (pesanan.caraBayar !== "dp") {
    return keputusan.dp === null ? null : "Pesanan ini tidak memakai DP.";
  }
  const total = totalPesanan({ ...pesanan, ongkir: keputusan.ongkir });
  return rupiah(keputusan.dp) && keputusan.dp! > 0 && keputusan.dp! < total
    ? null
    : "Isi DP lebih dari 0 dan kurang dari total.";
}

/**
 * Menyimpan keputusan pemilik. `galat` terisi bila keputusannya tidak sah,
 * pesanannya sudah diputuskan di tab lain, atau penyimpanan gagal.
 */
export function putuskanPesanan(
  idUsaha: string,
  id: string,
  keputusan: KeputusanPesanan,
): { galat: string | null } {
  const mentah = muatMentah(idUsaha);
  const lama = mentah.filter(pesananSah).find((p) => p.id === id);
  if (!lama) return { galat: "Pesanan tidak ditemukan." };
  const galat = periksaKeputusan(lama, keputusan);
  if (galat) return { galat };
  const baru: Pesanan =
    keputusan.status === "Ditolak"
      ? { ...lama, status: "Ditolak", alasan: keputusan.alasan.trim() }
      : {
          ...lama,
          status: "Diterima",
          ongkir: keputusan.ongkir,
          dp: keputusan.dp,
        };
  return simpan(
    idUsaha,
    mentah.map((p) => (p === lama ? baru : p)),
  )
    ? { galat: null }
    : { galat: "Keputusan tidak tersimpan. Penyimpanan browser penuh atau diblokir." };
}

function ubahTahap(
  idUsaha: string,
  id: string,
  ubah: (p: Pesanan) => string[] | null,
): { galat: string | null } {
  const mentah = muatMentah(idUsaha);
  const lama = mentah.filter(pesananSah).find((p) => p.id === id);
  if (!lama) return { galat: "Pesanan tidak ditemukan." };
  const tahap = ubah(lama);
  if (!tahap) return { galat: "Pesanan ini sudah diubah di tab lain." };
  return simpan(
    idUsaha,
    mentah.map((p) => (p === lama ? { ...lama, tahap } : p)),
  )
    ? { galat: null }
    : { galat: "Tahap tidak tersimpan. Penyimpanan browser penuh atau diblokir." };
}

/** Menandai `tahap`, hanya bila memang itu tahap berikutnya. */
export const tandaiTahap = (
  idUsaha: string,
  id: string,
  tahap: Tahap,
  kini = new Date(),
) =>
  ubahTahap(idUsaha, id, (p) =>
    tahapBerikut(p) === tahap ? [...(p.tahap ?? []), kini.toISOString()] : null,
  );

/** Membatalkan `tahap`, hanya bila memang itu tahap terakhir. */
export const urungkanTahap = (idUsaha: string, id: string, tahap: Tahap) =>
  ubahTahap(idUsaha, id, (p) =>
    tahapKini(p) === tahap ? (p.tahap ?? []).slice(0, -1) : null,
  );
