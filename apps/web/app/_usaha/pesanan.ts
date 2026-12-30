// Kontrak pesanan antara checkout pelanggan dan dashboard pemilik. Berkas ini
// sama persis di kedua sisi. Checkout membuat, dashboard memutuskan.
// shortcut: simpanan di browser ini saja, ganti dengan API pesanan saat tersedia.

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
  /** `null` untuk pesanan tanpa paket acara: cara bayarnya belum ditetapkan. */
  caraBayar: "dp" | "lunas" | null;
  paket: PaketPesanan[];
  /** Rupiah. `null` sampai pemilik menerima pesanan. */
  ongkir: number | null;
  /** Rupiah. Hanya diisi bila pelanggan memilih DP. */
  dp: number | null;
  /** Alasan penolakan, kosong bila tidak ditolak. */
  alasan: string;
}

export type PesananBaru = Omit<
  Pesanan,
  "id" | "nomor" | "dibuat" | "status" | "ongkir" | "dp" | "alasan"
>;

export type KeputusanPesanan =
  | { status: "Diterima"; ongkir: number; dp: number | null }
  | { status: "Ditolak"; alasan: string };

export const ALASAN_MAKSIMAL = 300;

export const kunciPesanan = (idUsaha: string) =>
  `sajiola_pesanan_v1:${idUsaha}`;

export const subtotalPesanan = (p: Pick<Pesanan, "paket">) =>
  p.paket.reduce((n, i) => n + i.hargaPerPorsi * i.jumlahPorsi, 0);

export const totalPesanan = (p: Pick<Pesanan, "paket" | "ongkir">) =>
  subtotalPesanan(p) + (p.ongkir ?? 0);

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
    p?.jumlahPorsi !== 0
  );
}

function pesananSah(nilai: unknown): nilai is Pesanan {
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
    (p.dp === null || rupiah(p.dp))
  );
}

function muatMentah(idUsaha: string): unknown[] {
  try {
    const data: unknown = JSON.parse(
      window.localStorage.getItem(kunciPesanan(idUsaha)) ?? "[]",
    );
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
    status: "Menunggu konfirmasi",
    ongkir: null,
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
  if (pesanan.status !== "Menunggu konfirmasi") {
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
  const total = subtotalPesanan(pesanan) + keputusan.ongkir;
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
