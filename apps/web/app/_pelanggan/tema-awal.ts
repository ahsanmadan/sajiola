import { buatBagian, type Halaman, type HurufToko } from "./halaman";
import { paletWarna, type WarnaToko } from "./warna";

/** Isi milik pemilik yang dibawa saat tema diganti. */
export interface IsiAwal {
  nama: string;
  logo?: string;
  judul: string;
  sambutan?: string;
  foto?: string;
}

interface TemaAwal {
  id: string;
  nama: string;
  isi: string;
  warna: WarnaToko;
  huruf: HurufToko;
  susun: (isi: IsiAwal) => Halaman["bagian"];
}

const warna = (nama: string) =>
  paletWarna.find((p) => p.nama === nama)!.warna;

const pembuka = ({ judul, sambutan }: IsiAwal) =>
  [
    ["judul", { teks: judul }],
    ["teks", { teks: sambutan ?? "" }],
  ] as [("judul" | "teks" | "tombol"), Record<string, string>?][];

// Bagian yang butuh cerita pemilik (Keunggulan, Teks dan foto) tidak dipasang
// otomatis, supaya toko baru tidak menampilkan kalimat isian.
export const temaAwal: TemaAwal[] = [
  {
    id: "etalase",
    nama: "Etalase foto",
    isi: "Foto selayar penuh, lalu galeri menu dari tepi ke tepi.",
    warna: warna("Pandan"),
    huruf: "membulat",
    susun: (isi) => [
      buatBagian(
        "spanduk",
        {
          atur: {
            susunan: "layar",
            foto: isi.foto ?? "/assets/toko/spanduk.webp",
            fotoPonsel: isi.foto ? "" : "/assets/toko/spanduk-ponsel.webp",
          },
          latar: "gelap",
          blok: [
            ...pembuka(isi),
            ["tombol"],
            ["tombol", { teks: "Untuk acara", tujuan: "acara", gaya: "garis" }],
          ],
        },
        "spanduk",
      ),
      buatBagian("menu", { atur: { gaya: "galeri" } }, "menu"),
      buatBagian("berjalan", {}, "berjalan"),
      buatBagian(
        "foto",
        {
          atur: { foto: "/assets/toko/dapur.webp", sisi: "kiri" },
          latar: "gelap",
          blok: [
            ["judul", { teks: "Pesan untuk banyak orang" }],
            [
              "teks",
              { teks: "Pilih menu acara, lalu tulis jumlah porsinya. Pantangan dan alergi bisa dicatat di tiap pesanan." },
            ],
            ["tombol", { teks: "Lihat menu acara", tujuan: "acara" }],
          ],
        },
        "foto",
      ),
      buatBagian("kategori", { atur: { gaya: "kartu" } }, "kategori"),
      buatBagian("cara", {}, "cara"),
      buatBagian("wilayah", { latar: "terang" }, "wilayah"),
    ],
  },
  {
    id: "pintu",
    nama: "Dua pintu",
    isi: "Pelanggan memilih Langganan atau Acara dulu.",
    warna: warna("Pandan"),
    huruf: "membulat",
    susun: (isi) => [
      buatBagian(
        "spanduk",
        { atur: { susunan: "polos" }, latar: "terang", blok: pembuka(isi) },
        "spanduk",
      ),
      buatBagian("layanan", {}, "layanan"),
      buatBagian("menu", { atur: { gaya: "petak" } }, "menu"),
      buatBagian("cara", { latar: "terang" }, "cara"),
    ],
  },
  {
    id: "spanduk",
    nama: "Spanduk foto",
    isi: "Foto besar di atas, menu berjajar di rak.",
    warna: warna("Sambal"),
    huruf: "anggun",
    susun: (isi) => [
      buatBagian(
        "spanduk",
        {
          atur: {
            susunan: "foto",
            foto: isi.foto ?? "/assets/beranda-pexels/acara-buffet.jpg",
          },
          latar: "gelap",
          blok: [...pembuka(isi), ["tombol"]],
        },
        "spanduk",
      ),
      buatBagian("kategori", { atur: { gaya: "baris" }, latar: "warna" }, "kategori"),
      buatBagian("menu", { atur: { gaya: "rak" } }, "menu"),
      buatBagian("cara", { latar: "kedua" }, "cara"),
      buatBagian("wilayah", { latar: "gelap" }, "wilayah"),
    ],
  },
  {
    id: "daftar",
    nama: "Daftar menu",
    isi: "Menu langsung terbaca satu per satu.",
    warna: warna("Telang"),
    huruf: "rapi",
    susun: (isi) => [
      buatBagian(
        "spanduk",
        {
          atur: { susunan: "belah", foto: isi.foto ?? "" },
          latar: "warna",
          blok: [...pembuka(isi), ["tombol"]],
        },
        "spanduk",
      ),
      buatBagian("menu", { atur: { gaya: "baris" } }, "menu"),
      buatBagian("cara", { latar: "gelap" }, "cara"),
      buatBagian("wilayah", { latar: "kedua" }, "wilayah"),
    ],
  },
  {
    id: "dapur",
    nama: "Dapur terbuka",
    isi: "Foto dapur di atas, kategori dulu, lalu menunya.",
    warna: warna("Rempah"),
    huruf: "klasik",
    susun: (isi) => [
      buatBagian(
        "spanduk",
        {
          atur: { susunan: "layar", foto: isi.foto ?? "/assets/toko/dapur.webp" },
          latar: "gelap",
          blok: [...pembuka(isi), ["tombol"]],
        },
        "spanduk",
      ),
      buatBagian("kategori", { atur: { gaya: "kartu" }, latar: "terang" }, "kategori"),
      buatBagian("menu", { atur: { gaya: "rak" } }, "menu"),
      buatBagian("berjalan", {}, "berjalan"),
      buatBagian("cara", { latar: "gelap" }, "cara"),
      buatBagian("wilayah", { latar: "warna" }, "wilayah"),
    ],
  },
];

export function halamanDariTema(
  idTema: string,
  isi: IsiAwal,
  warnaToko?: WarnaToko,
): Halaman {
  const tema = temaAwal.find((t) => t.id === idTema) ?? temaAwal[0]!;
  return {
    versi: 1,
    tema: { warna: warnaToko ?? tema.warna, huruf: tema.huruf, gerak: "hidup" },
    pengumuman: buatBagian("pengumuman", {}, "pengumuman"),
    kepala: buatBagian(
      "kepala",
      { atur: { nama: isi.nama, logo: isi.logo ?? "" } },
      "kepala",
    ),
    bagian: tema.susun(isi),
  };
}

/** Mengganti tema tanpa menghilangkan nama, logo, pengumuman, dan kalimat pembuka pemilik. */
export function gantiTema(halaman: Halaman, idTema: string): Halaman {
  const spanduk = halaman.bagian.find((b) => b.jenis === "spanduk");
  const teks = (jenis: "judul" | "teks") =>
    spanduk?.blok.find((b) => b.jenis === jenis)?.atur.teks;
  // Foto bawaan tema lama tidak ikut, supaya tema baru tampil dengan fotonya.
  const foto = spanduk?.atur.foto;
  return {
    ...halamanDariTema(idTema, {
      nama: halaman.kepala.atur.nama ?? "",
      judul: teks("judul") ?? "Tulis judul di sini",
      sambutan: teks("teks"),
      foto: foto && !foto.startsWith("/assets/") ? foto : undefined,
    }),
    pengumuman: halaman.pengumuman,
    kepala: halaman.kepala,
  };
}

/** Memindahkan simpanan `sajiola_tampilan_toko_v1`. Hasilnya masih harus dibaca `bacaHalaman`. */
export function dariTampilanLama(nilai: unknown, awal: IsiAwal): unknown {
  if (typeof nilai !== "object" || nilai === null) return null;
  const lama = nilai as Record<string, unknown>;
  const teks = (kunci: string) =>
    typeof lama[kunci] === "string" ? (lama[kunci] as string) : undefined;
  return halamanDariTema(
    teks("tataLetak") ?? "pintu",
    {
      nama: teks("nama") ?? awal.nama,
      logo: teks("logo"),
      judul: teks("tagline") ?? awal.judul,
      sambutan: teks("sambutan"),
      foto: teks("banner"),
    },
    lama.warna as WarnaToko | undefined,
  );
}
