// Alat yang boleh dipanggil model. Semuanya dijalankan di browser pemilik, bukan
// di server: data usaha hanya ada di sana, dan yang dikirim balik hanya ringkasannya.
import { pilihanRentang } from "../../_usaha/analitik";
import { jenisKebijakan } from "../../_usaha/aturan-usaha";

type Bentuk = {
  type: "object";
  properties: Record<
    string,
    { type: "string" | "integer"; description?: string; enum?: string[] }
  >;
  required?: string[];
  additionalProperties: false;
};
type Alat = { description: string; bentuk: Bentuk };

const teks = (description: string) => ({ type: "string" as const, description });
const pilih = (pilihan: readonly string[], description?: string) => ({
  type: "string" as const,
  enum: [...pilihan],
  description,
});
const bentuk = (
  properties: Bentuk["properties"],
  required: string[] = [],
): Bentuk => ({ type: "object", properties, required, additionalProperties: false });

/** Halaman yang bisa dibukakan lewat tombol. */
export const halaman = {
  pesanan: { label: "Buka pesanan", href: "/dashboard/pesanan" },
  catat_pesanan_acara: { label: "Catat pesanan acara", href: "/dashboard/pesanan/draf/baru" },
  langganan: { label: "Buka langganan", href: "/dashboard/langganan" },
  tambah_langganan: { label: "Tambah langganan", href: "/dashboard/langganan/baru" },
  pelanggan: { label: "Buka pelanggan", href: "/dashboard/pelanggan" },
  tambah_pelanggan: { label: "Tambah pelanggan", href: "/dashboard/pelanggan/baru" },
  menu: { label: "Buka menu", href: "/dashboard/menu" },
  tambah_menu: { label: "Tambah menu", href: "/dashboard/menu/baru" },
  laporan: { label: "Buka laporan", href: "/dashboard/laporan" },
  toko_online: { label: "Atur toko online", href: "/dashboard/toko-online" },
  basis_pengetahuan: { label: "Buka fakta toko", href: "/dashboard/agentik/basis-pengetahuan" },
  pengaturan: { label: "Buka pengaturan", href: "/dashboard/pengaturan" },
  merek: { label: "Atur merek", href: "/dashboard/pengaturan/merek" },
  pembayaran: { label: "Atur pembayaran", href: "/dashboard/pengaturan/pembayaran" },
  pengiriman: { label: "Atur pengiriman", href: "/dashboard/pengaturan/pengiriman" },
  lokasi: { label: "Atur lokasi dan libur", href: "/dashboard/pengaturan/lokasi" },
  kebijakan: { label: "Atur kebijakan", href: "/dashboard/pengaturan/kebijakan" },
  checkout: { label: "Atur checkout", href: "/dashboard/pengaturan/checkout" },
  pajak: { label: "Atur pajak", href: "/dashboard/pengaturan/pajak" },
  domain: { label: "Atur domain", href: "/dashboard/pengaturan/domain" },
} as const;

export const alatBaca = {
  lihat_pesanan: {
    description:
      "Membaca ringkasan pesanan. Pakai untuk pertanyaan tentang pesanan masuk, yang belum dijawab, atau yang akan dikirim. Nama pelanggan tidak ikut.",
    bentuk: bentuk({
      kelompok: pilih(
        ["perlu_ditinjau", "akan_dikirim", "semua"],
        "perlu_ditinjau: belum dijawab, atau ongkir dan DP-nya belum diisi",
      ),
    }),
  },
  lihat_porsi: {
    description:
      "Membaca porsi tiap menu yang harus dimasak per hari, kapasitas dapur, dan hari libur. Pakai untuk pertanyaan seperti berapa porsi besok atau apa yang harus dimasak.",
    bentuk: bentuk({
      mulai: teks("Tanggal pertama, yyyy-mm-dd. Kosong berarti hari ini."),
      hari: { type: "integer", description: "Banyaknya hari, 1 sampai 14. Bawaan 1." },
    }),
  },
  lihat_penjualan: {
    description:
      "Membaca nilai penjualan, jumlah pesanan, porsi, jumlah pelanggan, dan menu terlaris dalam satu rentang.",
    bentuk: bentuk({
      rentang: pilih(
        pilihanRentang.map((r) => r.id),
        "7, 30, atau 90 hari terakhir, bulan-ini, bulan-lalu. Bawaan 30.",
      ),
    }),
  },
  lihat_langganan: {
    description: "Membaca jumlah langganan per status, kiriman hari ini, dan yang perlu dicek.",
    bentuk: bentuk({}),
  },
  lihat_menu: {
    description:
      "Membaca daftar menu beserta id, harga, status, dan deskripsinya. Wajib dipanggil sebelum siapkan_deskripsi karena id menunya dari sini.",
    bentuk: bentuk({ cari: teks("Potongan nama menu. Kosong berarti semua.") }),
  },
  lihat_pengaturan: {
    description:
      "Membaca keadaan usaha: langkah awal yang belum selesai, layanan, kapasitas, jam dan area kirim, libur, pajak, kebijakan. Pakai saat pemilik bertanya harus mulai dari mana.",
    bentuk: bentuk({}),
  },
  buka_halaman: {
    description:
      "Menampilkan tombol ke halaman dashboard. Pakai untuk hal yang harus dikerjakan pemilik sendiri, misalnya menerima atau menolak pesanan, mengisi ongkir, DP, dan pembayaran.",
    bentuk: bentuk({ halaman: pilih(Object.keys(halaman)) }, ["halaman"]),
  },
} satisfies Record<string, Alat>;

const kebijakan = jenisKebijakan.map((k) => k.id);

/** Hanya menyiapkan kartu. Yang menyimpan adalah tombol Simpan yang ditekan pemilik. */
export const alatSiapkan = {
  siapkan_menu: {
    description:
      "Menyiapkan satu menu baru. Panggil sekali untuk setiap menu. Jika harga belum disebut, tanyakan dulu.",
    bentuk: bentuk(
      {
        nama: teks("Nama menu, paling panjang 120 huruf"),
        harga: { type: "integer", description: "Rupiah per porsi, misalnya 25000" },
        porsi: teks("Satuan jual, misalnya 1 porsi atau 1 kotak"),
        layanan: pilih(["Langganan", "Acara", "Keduanya"]),
        deskripsi: teks("Dua atau tiga kalimat tentang isi menunya. Jangan mengarang klaim gizi atau halal."),
      },
      ["nama", "harga", "deskripsi"],
    ),
  },
  siapkan_deskripsi: {
    description: "Menyiapkan deskripsi baru untuk menu yang sudah ada.",
    bentuk: bentuk(
      { menuId: teks("id dari lihat_menu"), deskripsi: teks("Dua atau tiga kalimat") },
      ["menuId", "deskripsi"],
    ),
  },
  siapkan_fakta: {
    description: "Menyiapkan satu fakta toko untuk bahan jawaban ke pelanggan. Hanya dari yang dikatakan pemilik.",
    bentuk: bentuk(
      {
        kategori: pilih(["usaha", "menu", "pengiriman", "acara", "kebijakan"]),
        judul: teks("Paling panjang 120 huruf"),
        isi: teks("Isi faktanya"),
      },
      ["kategori", "judul", "isi"],
    ),
  },
  siapkan_area: {
    description: "Menyiapkan satu area kirim beserta ongkirnya.",
    bentuk: bentuk(
      {
        nama: teks("Nama area"),
        cakupan: teks("Kecamatan atau patokan yang termasuk"),
        tarif: { type: "integer", description: "Ongkir dalam rupiah. Kosongkan bila belum disebut." },
      },
      ["nama"],
    ),
  },
  siapkan_libur: {
    description: "Menyiapkan satu tanggal dapur libur.",
    bentuk: bentuk(
      { tanggal: teks("yyyy-mm-dd"), nama: teks("Nama liburnya") },
      ["tanggal"],
    ),
  },
  siapkan_kebijakan: {
    description:
      "Menyiapkan naskah satu kebijakan toko. Bagian yang belum diketahui ditulis dalam kurung siku, misalnya [jumlah hari].",
    bentuk: bentuk(
      { kebijakan: pilih(kebijakan), isi: teks("Naskah lengkap, paragraf dipisah baris kosong") },
      ["kebijakan", "isi"],
    ),
  },
  siapkan_profil: {
    description: "Menyiapkan isian kontak usaha, slogan, atau kapasitas dapur. Isi hanya yang disebut pemilik.",
    bentuk: bentuk({
      email: teks("Email usaha"),
      telepon: teks("Nomor telepon usaha"),
      alamat: teks("Alamat usaha"),
      slogan: teks("Paling panjang 48 huruf"),
      kapasitas: { type: "integer", description: "Porsi yang sanggup dimasak dalam sehari" },
    }),
  },
} satisfies Record<string, Alat>;

export type NamaBaca = keyof typeof alatBaca;
export type NamaSiapkan = keyof typeof alatSiapkan;
export const semuaAlat: Record<string, Alat> = { ...alatBaca, ...alatSiapkan };
export const alatBacaAda = (nama: string): nama is NamaBaca => Object.hasOwn(alatBaca, nama);
export const alatSiapkanAda = (nama: string): nama is NamaSiapkan =>
  Object.hasOwn(alatSiapkan, nama);
