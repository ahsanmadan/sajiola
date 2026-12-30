// Model halaman toko: susunan bagian, blok, dan isiannya. Berkas ini murni
// (tanpa React), supaya bisa dipakai editor, halaman toko, API, dan tes.
import { gambarSah, paletWarna, warnaSah, type WarnaToko } from "./warna";

/** Semua isian disimpan sebagai teks. Kosong berarti belum diisi. */
export type Atur = Record<string, string>;

export type Bidang = { kunci: string; label: string; bantuan?: string } & (
  | { jenis: "teks"; maks: number; panjang?: true }
  | { jenis: "gambar" }
  | { jenis: "pilihan"; opsi: { nilai: string; label: string }[] }
);

export const pilihanLatar = ["terang", "warna", "kedua", "gelap"] as const;
export type Latar = (typeof pilihanLatar)[number];

export const pilihanHuruf = [
  "membulat",
  "tegas",
  "klasik",
  "anggun",
  "rapi",
] as const;
export type HurufToko = (typeof pilihanHuruf)[number];

/** `tenang` mematikan semua gerak hias, tanpa menghilangkan isinya. */
export const pilihanGerak = ["hidup", "tenang"] as const;
export type GerakToko = (typeof pilihanGerak)[number];

export interface Blok {
  id: string;
  jenis: JenisBlok;
  sembunyi: boolean;
  atur: Atur;
}

export interface Bagian<J extends string = JenisBagian | JenisTetap> {
  id: string;
  jenis: J;
  sembunyi: boolean;
  latar: Latar;
  atur: Atur;
  blok: Blok[];
}

export interface TemaToko {
  warna: WarnaToko;
  huruf: HurufToko;
  gerak: GerakToko;
}

export interface Halaman {
  versi: 1;
  /** Halaman selain beranda: tanpa bagian yang bekerja dengan daftar menu. */
  tambahan?: true;
  tema: TemaToko;
  /** Selalu di atas dan tidak bisa digeser. */
  pengumuman: Bagian<"pengumuman">;
  kepala: Bagian<"kepala">;
  bagian: Bagian<JenisBagian>[];
}

interface DefinisiBlok {
  label: string;
  bidang: Bidang[];
  bawaan: Atur;
}

const teks = (
  kunci: string,
  label: string,
  maks: number,
  lain: { panjang?: true; bantuan?: string } = {},
): Bidang => ({ jenis: "teks", kunci, label, maks, ...lain });

export type JenisBlok =
  | "judul"
  | "teks"
  | "tombol"
  | "poin"
  | "langkah"
  | "paragraf"
  | "tanya";

export const definisiBlok: Record<JenisBlok, DefinisiBlok> = {
  judul: {
    label: "Judul",
    bidang: [teks("teks", "Judul", 60)],
    bawaan: { teks: "Tulis judul di sini" },
  },
  teks: {
    label: "Teks",
    bidang: [teks("teks", "Teks", 400, { panjang: true })],
    bawaan: { teks: "Ceritakan usaha Anda dalam satu atau dua kalimat." },
  },
  tombol: {
    label: "Tombol",
    bidang: [
      teks("teks", "Tulisan tombol", 30),
      {
        jenis: "pilihan",
        kunci: "tujuan",
        label: "Menuju ke",
        opsi: [
          { nilai: "menu", label: "Semua menu" },
          { nilai: "langganan", label: "Menu langganan" },
          { nilai: "acara", label: "Menu acara" },
          { nilai: "akun", label: "Akun pelanggan" },
        ],
      },
      {
        jenis: "pilihan",
        kunci: "gaya",
        label: "Gaya",
        opsi: [
          { nilai: "penuh", label: "Penuh" },
          { nilai: "garis", label: "Garis" },
        ],
      },
    ],
    bawaan: { teks: "Lihat menu", tujuan: "menu", gaya: "penuh" },
  },
  poin: {
    label: "Poin",
    bidang: [
      teks("judul", "Judul poin", 40),
      teks("teks", "Penjelasan", 140, { panjang: true }),
    ],
    bawaan: {
      judul: "Tulis satu keunggulan",
      teks: "Jelaskan dengan contoh nyata dari dapur Anda.",
    },
  },
  langkah: {
    label: "Langkah",
    bidang: [
      teks("judul", "Judul langkah", 40),
      teks("teks", "Penjelasan", 140, { panjang: true }),
    ],
    bawaan: { judul: "Tulis langkahnya", teks: "" },
  },
  paragraf: {
    label: "Paragraf",
    bidang: [
      teks("judul", "Judul kecil", 60, { bantuan: "Boleh kosong." }),
      teks("teks", "Isi", 2000, { panjang: true }),
    ],
    bawaan: { judul: "", teks: "Tulis isinya di sini." },
  },
  tanya: {
    label: "Pertanyaan",
    bidang: [
      teks("judul", "Pertanyaan", 120),
      teks("teks", "Jawaban", 600, { panjang: true }),
    ],
    bawaan: {
      judul: "Tulis pertanyaan yang sering masuk",
      teks: "Jawab singkat dan jelas.",
    },
  },
};

export type JenisTetap = "pengumuman" | "kepala";
export type JenisBagian =
  | "spanduk"
  | "layanan"
  | "menu"
  | "kategori"
  | "keunggulan"
  | "cara"
  | "foto"
  | "berjalan"
  | "wilayah"
  | "tulisan"
  | "tanya"
  | "kontak";

export interface DefinisiBagian {
  label: string;
  /** Satu kalimat untuk daftar pilihan "Tambah bagian". */
  isi: string;
  bidang: Bidang[];
  latar: Latar[];
  latarAwal: Latar;
  bawaan: Atur;
  blok?: { jenis: JenisBlok[]; maks: number; awal: [JenisBlok, Atur?][] };
  /** Paling banyak berapa kali dipakai di satu halaman. */
  maks: number;
  /** Tidak bisa dihapus atau disembunyikan. */
  wajib?: true;
  /** Bekerja dengan daftar menu, jadi hanya ada di beranda toko. */
  beranda?: true;
}

const semuaLatar = [...pilihanLatar];
const pembuka: JenisBlok[] = ["judul", "teks", "tombol"];

export const definisiBagian: Record<JenisBagian | JenisTetap, DefinisiBagian> = {
  pengumuman: {
    label: "Pengumuman",
    isi: "Satu kalimat di paling atas halaman.",
    bidang: [teks("teks", "Pengumuman", 120)],
    latar: ["warna", "kedua", "gelap"],
    latarAwal: "gelap",
    bawaan: { teks: "" },
    maks: 1,
  },
  kepala: {
    label: "Kepala",
    isi: "Nama dan logo toko.",
    bidang: [
      teks("nama", "Nama toko", 40),
      { jenis: "gambar", kunci: "logo", label: "Logo" },
      {
        jenis: "pilihan",
        kunci: "susunan",
        label: "Letak nama toko",
        opsi: [
          { nilai: "kiri", label: "Kiri" },
          { nilai: "tengah", label: "Tengah" },
        ],
      },
    ],
    latar: ["terang", "warna", "gelap"],
    latarAwal: "terang",
    bawaan: { nama: "Toko Anda", logo: "", susunan: "kiri" },
    maks: 1,
    wajib: true,
  },
  spanduk: {
    label: "Spanduk",
    isi: "Pembuka halaman dengan foto besar atau tulisan besar.",
    bidang: [
      {
        jenis: "pilihan",
        kunci: "susunan",
        label: "Susunan",
        opsi: [
          { nilai: "layar", label: "Foto selayar penuh" },
          { nilai: "foto", label: "Foto dengan papan tulisan" },
          { nilai: "belah", label: "Foto di samping" },
          { nilai: "polos", label: "Tulisan saja" },
        ],
      },
      { jenis: "gambar", kunci: "foto", label: "Foto" },
      {
        jenis: "gambar",
        kunci: "fotoPonsel",
        label: "Foto untuk ponsel",
        bantuan: "Boleh kosong. Ponsel memakai foto utama.",
      },
    ],
    latar: semuaLatar,
    latarAwal: "warna",
    bawaan: { susunan: "layar", foto: "", fotoPonsel: "" },
    blok: { jenis: pembuka, maks: 5, awal: [["judul"], ["teks"], ["tombol"]] },
    maks: 1,
  },
  layanan: {
    label: "Pilihan layanan",
    isi: "Dua pintu besar: Langganan dan Acara.",
    bidang: [
      teks("langganan", "Kalimat Langganan", 90),
      teks("acara", "Kalimat Acara", 90),
    ],
    latar: ["terang"],
    latarAwal: "terang",
    bawaan: {
      langganan: "Diantar rutin sesuai jadwal yang Anda pilih.",
      acara: "Sekali antar untuk rapat, syukuran, atau hajatan.",
    },
    maks: 1,
    beranda: true,
  },
  menu: {
    label: "Menu",
    isi: "Semua menu Aktif dari dashboard, lengkap dengan pencarian.",
    bidang: [
      teks("judul", "Judul", 40),
      {
        jenis: "pilihan",
        kunci: "gaya",
        label: "Gaya",
        opsi: [
          { nilai: "galeri", label: "Galeri foto" },
          { nilai: "petak", label: "Petak berwarna" },
          { nilai: "rak", label: "Rak hidangan" },
          { nilai: "baris", label: "Baris ringkas" },
        ],
      },
    ],
    latar: ["terang"],
    latarAwal: "terang",
    bawaan: { judul: "Semua menu", gaya: "galeri" },
    maks: 1,
    wajib: true,
    beranda: true,
  },
  kategori: {
    label: "Kategori menu",
    isi: "Pintasan ke tiap kategori yang ada di Menu.",
    bidang: [
      teks("judul", "Judul", 60),
      {
        jenis: "pilihan",
        kunci: "gaya",
        label: "Gaya",
        opsi: [
          { nilai: "kartu", label: "Kartu foto" },
          { nilai: "baris", label: "Baris" },
        ],
      },
    ],
    latar: semuaLatar,
    latarAwal: "terang",
    bawaan: { judul: "Pilih kategori", gaya: "kartu" },
    maks: 1,
    beranda: true,
  },
  keunggulan: {
    label: "Keunggulan",
    isi: "Dua sampai empat alasan memilih dapur Anda.",
    bidang: [teks("judul", "Judul", 60)],
    latar: semuaLatar,
    latarAwal: "gelap",
    bawaan: { judul: "Kenapa memesan di sini" },
    blok: { jenis: ["poin"], maks: 4, awal: [["poin"], ["poin"], ["poin"]] },
    maks: 2,
  },
  cara: {
    label: "Cara pesan",
    isi: "Urutan memesan, dari memilih menu sampai diantar.",
    bidang: [teks("judul", "Judul", 60)],
    latar: semuaLatar,
    latarAwal: "warna",
    bawaan: { judul: "Cara pesan" },
    blok: {
      jenis: ["langkah"],
      maks: 5,
      awal: [
        ["langkah", { judul: "Pilih menu", teks: "Buka menu yang cocok, lalu lihat isinya." }],
        ["langkah", { judul: "Atur porsi", teks: "Tulis jumlah porsi dan pantangan bila ada." }],
        ["langkah", { judul: "Periksa keranjang", teks: "Pastikan menu dan jumlahnya sudah benar." }],
      ],
    },
    maks: 1,
  },
  foto: {
    label: "Teks dan foto",
    isi: "Cerita singkat dengan foto di sampingnya.",
    bidang: [
      { jenis: "gambar", kunci: "foto", label: "Foto" },
      {
        jenis: "pilihan",
        kunci: "sisi",
        label: "Letak foto",
        opsi: [
          { nilai: "kiri", label: "Kiri" },
          { nilai: "kanan", label: "Kanan" },
        ],
      },
    ],
    latar: semuaLatar,
    latarAwal: "kedua",
    bawaan: { foto: "", sisi: "kanan" },
    blok: { jenis: pembuka, maks: 5, awal: [["judul"], ["teks"]] },
    maks: 5,
  },
  berjalan: {
    label: "Teks berjalan",
    isi: "Satu baris tulisan besar yang terus bergerak.",
    bidang: [
      teks("teks", "Tulisan", 80, {
        bantuan: "Boleh kosong. Isinya memakai nama kategori menu Anda.",
      }),
    ],
    latar: semuaLatar,
    latarAwal: "kedua",
    bawaan: { teks: "" },
    maks: 2,
  },
  wilayah: {
    label: "Wilayah antar",
    isi: "Wilayah layanan yang diisi di Pengaturan.",
    bidang: [
      teks("judul", "Judul", 60),
      teks("teks", "Keterangan", 200, { panjang: true }),
    ],
    latar: semuaLatar,
    latarAwal: "gelap",
    bawaan: { judul: "Kami mengantar ke", teks: "" },
    maks: 1,
  },
  tulisan: {
    label: "Tulisan",
    isi: "Teks panjang, misalnya cerita usaha atau kebijakan.",
    bidang: [teks("judul", "Judul", 60)],
    latar: semuaLatar,
    latarAwal: "terang",
    bawaan: { judul: "" },
    blok: { jenis: ["paragraf"], maks: 12, awal: [["paragraf"]] },
    maks: 3,
  },
  tanya: {
    label: "Tanya jawab",
    isi: "Pertanyaan yang sering masuk. Jawabannya terbuka saat ditekan.",
    bidang: [teks("judul", "Judul", 60)],
    latar: semuaLatar,
    latarAwal: "terang",
    bawaan: { judul: "Tanya jawab" },
    blok: { jenis: ["tanya"], maks: 12, awal: [["tanya"], ["tanya"]] },
    maks: 2,
  },
  kontak: {
    label: "Kontak",
    isi: "WhatsApp, telepon, email, alamat, dan jam buka.",
    bidang: [
      teks("judul", "Judul", 60),
      teks("whatsapp", "Nomor WhatsApp", 20, { bantuan: "Contoh: 0812 3456 7890" }),
      teks("telepon", "Nomor telepon", 20),
      teks("email", "Email", 80),
      teks("alamat", "Alamat", 200, { panjang: true }),
      teks("jam", "Jam buka", 120, { panjang: true }),
    ],
    latar: semuaLatar,
    latarAwal: "warna",
    bawaan: {
      judul: "Hubungi kami",
      whatsapp: "",
      telepon: "",
      email: "",
      alamat: "",
      jam: "",
    },
    maks: 1,
  },
};

export const BAGIAN_MAKSIMAL = 20;
const jenisTetap = new Set<string>(["pengumuman", "kepala"] satisfies JenisTetap[]);
/** Jenis yang bisa digeser dan ditambah, sesuai urutan di daftar pilihan. */
export const jenisBagian = Object.keys(definisiBagian).filter(
  (j) => !jenisTetap.has(j),
) as JenisBagian[];

const idBaru = () => crypto.randomUUID();

export const buatBlok = (
  jenis: JenisBlok,
  atur: Atur = {},
  id = idBaru(),
): Blok => ({
  id,
  jenis,
  sembunyi: false,
  atur: { ...definisiBlok[jenis].bawaan, ...atur },
});

/** `id` diisi untuk tema awal, supaya hasil di server dan browser sama. */
export function buatBagian<J extends JenisBagian | JenisTetap>(
  jenis: J,
  isi: { atur?: Atur; latar?: Latar; blok?: [JenisBlok, Atur?][] } = {},
  id = idBaru(),
): Bagian<J> {
  const def = definisiBagian[jenis];
  return {
    id,
    jenis,
    sembunyi: false,
    latar: isi.latar ?? def.latarAwal,
    atur: { ...def.bawaan, ...isi.atur },
    blok: (isi.blok ?? def.blok?.awal ?? []).map(([j, atur], n) =>
      buatBlok(j, atur, `${id}-${n}`),
    ),
  };
}

export const semuaBagian = (h: Halaman): Bagian[] => [
  h.pengumuman,
  h.kepala,
  ...h.bagian,
];

/** Jenis bagian yang boleh ada di halaman ini. */
export const jenisUntuk = (h: Pick<Halaman, "tambahan">) =>
  jenisBagian.filter((j) => !h.tambahan || !definisiBagian[j].beranda);

/** Jumlah satu jenis masih di bawah batas, dan halaman belum penuh. */
export const bisaTambah = (h: Halaman, jenis: JenisBagian) =>
  jenisUntuk(h).includes(jenis) &&
  h.bagian.length < BAGIAN_MAKSIMAL &&
  h.bagian.filter((b) => b.jenis === jenis).length < definisiBagian[jenis].maks;

// ---- Membaca data dari luar ----

type Data = Record<string, unknown>;
const objek = (nilai: unknown): Data =>
  typeof nilai === "object" && nilai !== null && !Array.isArray(nilai)
    ? (nilai as Data)
    : {};
const daftar = (nilai: unknown): unknown[] =>
  Array.isArray(nilai) ? nilai : [];

function bacaAtur(nilai: unknown, bidang: Bidang[], bawaan: Atur): Atur {
  const data = objek(nilai);
  return Object.fromEntries(
    bidang.map((b) => {
      const isi = data[b.kunci];
      const cadangan = bawaan[b.kunci] ?? "";
      if (typeof isi !== "string") return [b.kunci, cadangan];
      if (b.jenis === "teks") return [b.kunci, isi.slice(0, b.maks)];
      if (b.jenis === "gambar") return [b.kunci, gambarSah(isi) ? isi : ""];
      return [b.kunci, b.opsi.some((o) => o.nilai === isi) ? isi : cadangan];
    }),
  );
}

const polaId = /^[\w-]{1,64}$/;

/** Id dipakai sebagai kunci dan penanda elemen, jadi harus aman dan tunggal. */
function bacaId(nilai: unknown, terpakai: Set<string>): string | null {
  if (typeof nilai !== "string" || !polaId.test(nilai) || terpakai.has(nilai)) {
    return null;
  }
  terpakai.add(nilai);
  return nilai;
}

function bacaBagian<J extends JenisBagian | JenisTetap>(
  nilai: unknown,
  jenis: J,
  terpakai: Set<string>,
): Bagian<J> | null {
  const data = objek(nilai);
  const def = definisiBagian[jenis];
  const id = bacaId(data.id, terpakai);
  if (!id) return null;
  return {
    id,
    jenis,
    sembunyi: data.sembunyi === true && !def.wajib,
    latar: def.latar.find((l) => l === data.latar) ?? def.latarAwal,
    atur: bacaAtur(data.atur, def.bidang, def.bawaan),
    blok: daftar(data.blok)
      .flatMap((b): Blok[] => {
        const isi = objek(b);
        const jenisBlok = def.blok?.jenis.find((j) => j === isi.jenis);
        const idBlok = jenisBlok && bacaId(isi.id, terpakai);
        if (!jenisBlok || !idBlok) return [];
        const defBlok = definisiBlok[jenisBlok];
        return [
          {
            id: idBlok,
            jenis: jenisBlok,
            sembunyi: isi.sembunyi === true,
            atur: bacaAtur(isi.atur, defBlok.bidang, defBlok.bawaan),
          },
        ];
      })
      .slice(0, def.blok?.maks ?? 0),
  };
}

/**
 * Membaca halaman dari simpanan atau pesan. Yang tidak dikenal dibuang, isian
 * yang salah kembali ke bawaan. `null` berarti bukan data halaman.
 */
export function bacaHalaman(nilai: unknown): Halaman | null {
  const data = objek(nilai);
  if (data.versi !== 1) return null;
  const terpakai = new Set<string>();
  const tema = objek(data.tema);
  const hasil: Halaman = {
    versi: 1,
    ...(data.tambahan === true ? { tambahan: true } : {}),
    tema: {
      warna: warnaSah(tema.warna)
        ? {
            gelap: tema.warna.gelap,
            langganan: tema.warna.langganan,
            acara: tema.warna.acara,
          }
        : paletWarna[0]!.warna,
      huruf: pilihanHuruf.find((h) => h === tema.huruf) ?? "membulat",
      gerak: pilihanGerak.find((g) => g === tema.gerak) ?? "hidup",
    },
    pengumuman:
      bacaBagian(data.pengumuman, "pengumuman", terpakai) ??
      buatBagian("pengumuman", {}, "pengumuman"),
    kepala:
      bacaBagian(data.kepala, "kepala", terpakai) ??
      buatBagian("kepala", {}, "kepala"),
    bagian: [],
  };
  for (const b of daftar(data.bagian)) {
    const jenis = jenisBagian.find((j) => j === objek(b).jenis);
    if (!jenis || !bisaTambah(hasil, jenis)) continue;
    const bagian = bacaBagian(b, jenis, terpakai);
    if (bagian) hasil.bagian.push(bagian);
  }
  // Toko tanpa menu tidak berguna, jadi bagian ini selalu ada di beranda.
  if (!hasil.tambahan && !hasil.bagian.some((b) => b.jenis === "menu")) {
    let id = "menu-wajib";
    while (terpakai.has(id)) id += "-1";
    hasil.bagian.push(buatBagian("menu", {}, id));
  }
  return hasil;
}

export interface TemuanHalaman {
  /** Bagian atau blok yang harus dibuka. */
  id: string;
  kunci: string;
  pesan: string;
}

/** Hal yang harus dibetulkan sebelum halaman boleh diterbitkan. */
export function periksaHalaman(h: Halaman): TemuanHalaman[] {
  const temuan: TemuanHalaman[] = h.kepala.atur.nama?.trim()
    ? []
    : [{ id: h.kepala.id, kunci: "nama", pesan: "Isi nama toko." }];
  if (h.tambahan && h.bagian.every((b) => b.sembunyi)) {
    temuan.push({ id: "", kunci: "", pesan: "Tambahkan satu bagian dulu." });
  }
  for (const bagian of h.bagian) {
    if (bagian.sembunyi) continue;
    if (
      bagian.jenis === "kontak" &&
      Object.entries(bagian.atur).every(([k, isi]) => k === "judul" || !isi.trim())
    ) {
      temuan.push({
        id: bagian.id,
        kunci: "whatsapp",
        pesan: "Isi paling sedikit satu kontak, atau sembunyikan bagiannya.",
      });
    }
    for (const blok of bagian.blok) {
      // Isian bawaan tombol sudah layak tayang, yang lain berupa petunjuk.
      if (blok.sembunyi || blok.jenis === "tombol") continue;
      for (const [kunci, contoh] of Object.entries(definisiBlok[blok.jenis].bawaan)) {
        if (contoh && blok.atur[kunci] === contoh) {
          temuan.push({
            id: blok.id,
            kunci,
            pesan: `Ganti tulisan contoh di ${definisiBagian[bagian.jenis].label}, atau kosongkan.`,
          });
        }
      }
    }
  }
  return temuan;
}
