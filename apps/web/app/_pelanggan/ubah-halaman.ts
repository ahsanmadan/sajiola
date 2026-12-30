// Semua perubahan halaman oleh editor. Fungsinya murni: menerima halaman lama,
// mengembalikan halaman baru, atau halaman yang sama bila tidak ada perubahan.
import {
  bisaTambah,
  buatBagian,
  buatBlok,
  definisiBagian,
  semuaBagian,
  type Atur,
  type Bagian,
  type Blok,
  type Halaman,
  type JenisBagian,
  type JenisBlok,
} from "./halaman";

export interface Temuan {
  bagian: Bagian;
  /** Terisi bila id menunjuk blok di dalam bagian itu. */
  blok?: Blok;
}

export function cari(h: Halaman, id: string | null): Temuan | null {
  for (const bagian of semuaBagian(h)) {
    if (bagian.id === id) return { bagian };
    const blok = bagian.blok.find((b) => b.id === id);
    if (blok) return { bagian, blok };
  }
  return null;
}

function gantiBagian(
  h: Halaman,
  id: string,
  ubah: <B extends Bagian>(b: B) => B,
): Halaman {
  if (h.pengumuman.id === id) return { ...h, pengumuman: ubah(h.pengumuman) };
  if (h.kepala.id === id) return { ...h, kepala: ubah(h.kepala) };
  return { ...h, bagian: h.bagian.map((b) => (b.id === id ? ubah(b) : b)) };
}

const gantiBlok = (
  h: Halaman,
  idBagian: string,
  ubah: (blok: Blok[]) => Blok[],
) => gantiBagian(h, idBagian, (b) => ({ ...b, blok: ubah(b.blok) }));

export const bisaHapus = ({ bagian, blok }: Temuan) =>
  Boolean(blok) ||
  (bagian.jenis !== "pengumuman" && !definisiBagian[bagian.jenis].wajib);

export const bisaSembunyi = ({ bagian, blok }: Temuan) =>
  Boolean(blok) || !definisiBagian[bagian.jenis].wajib;

export const bisaGandakan = (h: Halaman, { bagian, blok }: Temuan) => {
  if (blok) return bagian.blok.length < (definisiBagian[bagian.jenis].blok?.maks ?? 0);
  return (
    bagian.jenis !== "pengumuman" &&
    bagian.jenis !== "kepala" &&
    bisaTambah(h, bagian.jenis)
  );
};

/** Mengubah isian bagian atau blok yang ditunjuk `id`. */
export function isi(h: Halaman, id: string, baru: Atur): Halaman {
  const kena = cari(h, id);
  if (!kena) return h;
  return kena.blok
    ? gantiBlok(h, kena.bagian.id, (blok) =>
        blok.map((b) =>
          b.id === id ? { ...b, atur: { ...b.atur, ...baru } } : b,
        ),
      )
    : gantiBagian(h, id, (b) => ({ ...b, atur: { ...b.atur, ...baru } }));
}

export const gantiLatar = (
  h: Halaman,
  id: string,
  latar: Bagian["latar"],
): Halaman => gantiBagian(h, id, (b) => ({ ...b, latar }));

export function sembunyikan(h: Halaman, id: string): Halaman {
  const kena = cari(h, id);
  if (!kena || !bisaSembunyi(kena)) return h;
  return kena.blok
    ? gantiBlok(h, kena.bagian.id, (blok) =>
        blok.map((b) => (b.id === id ? { ...b, sembunyi: !b.sembunyi } : b)),
      )
    : gantiBagian(h, id, (b) => ({ ...b, sembunyi: !b.sembunyi }));
}

export function hapus(h: Halaman, id: string): Halaman {
  const kena = cari(h, id);
  if (!kena || !bisaHapus(kena)) return h;
  return kena.blok
    ? gantiBlok(h, kena.bagian.id, (blok) => blok.filter((b) => b.id !== id))
    : { ...h, bagian: h.bagian.filter((b) => b.id !== id) };
}

const sisip = <T>(isiDaftar: T[], letak: number, baru: T) => [
  ...isiDaftar.slice(0, letak),
  baru,
  ...isiDaftar.slice(letak),
];

/** Mengembalikan halaman dan id salinannya, atau `null` bila sudah penuh. */
export function gandakan(
  h: Halaman,
  id: string,
): { halaman: Halaman; id: string } | null {
  const kena = cari(h, id);
  if (!kena || !bisaGandakan(h, kena)) return null;
  const { bagian, blok } = kena;
  const idSalinan = crypto.randomUUID();
  if (blok) {
    const letak = bagian.blok.indexOf(blok) + 1;
    return {
      id: idSalinan,
      halaman: gantiBlok(h, bagian.id, (b) =>
        sisip(b, letak, { ...blok, id: idSalinan }),
      ),
    };
  }
  const letak = h.bagian.findIndex((b) => b.id === id);
  const salinan = {
    ...h.bagian[letak]!,
    id: idSalinan,
    blok: bagian.blok.map((b) => ({ ...b, id: crypto.randomUUID() })),
  };
  return {
    id: idSalinan,
    halaman: { ...h, bagian: sisip(h.bagian, letak + 1, salinan) },
  };
}

/** Bagian baru ditaruh tepat di bawah `setelah`, atau paling bawah. */
export function tambahBagian(
  h: Halaman,
  jenis: JenisBagian,
  setelah: string | null,
): { halaman: Halaman; id: string } | null {
  if (!bisaTambah(h, jenis)) return null;
  const baru = buatBagian(jenis);
  const idSetelah = cari(h, setelah)?.bagian.id;
  const letak = h.bagian.findIndex((b) => b.id === idSetelah);
  return {
    id: baru.id,
    halaman: {
      ...h,
      bagian: sisip(h.bagian, letak < 0 ? h.bagian.length : letak + 1, baru),
    },
  };
}

export function tambahBlok(
  h: Halaman,
  idBagian: string,
  jenis: JenisBlok,
): { halaman: Halaman; id: string } | null {
  const bagian = cari(h, idBagian)?.bagian;
  const aturan = bagian && definisiBagian[bagian.jenis].blok;
  if (!aturan?.jenis.includes(jenis) || bagian!.blok.length >= aturan.maks) {
    return null;
  }
  const baru = buatBlok(jenis);
  return {
    id: baru.id,
    halaman: gantiBlok(h, idBagian, (b) => [...b, baru]),
  };
}

function menurut<T extends { id: string }>(isiDaftar: T[], ids: string[]): T[] {
  const urut = ids.flatMap((id) => isiDaftar.find((b) => b.id === id) ?? []);
  // Urutan yang tidak lengkap diabaikan supaya tidak ada bagian yang hilang.
  return urut.length === isiDaftar.length ? urut : isiDaftar;
}

/** Urutan baru hasil geser. `idBagian` diisi bila yang digeser adalah blok. */
export const urutkan = (
  h: Halaman,
  ids: string[],
  idBagian?: string,
): Halaman =>
  idBagian
    ? gantiBlok(h, idBagian, (blok) => menurut(blok, ids))
    : { ...h, bagian: menurut(h.bagian, ids) };

/** Menaikkan (-1) atau menurunkan (1) satu tingkat. */
export function geser(h: Halaman, id: string, arah: -1 | 1): Halaman {
  const kena = cari(h, id);
  if (!kena) return h;
  const ids = (kena.blok ? kena.bagian.blok : h.bagian).map((b) => b.id);
  const dari = ids.indexOf(id);
  const ke = dari + arah;
  if (dari < 0 || ke < 0 || ke >= ids.length) return h;
  [ids[dari], ids[ke]] = [ids[ke]!, ids[dari]!];
  return urutkan(h, ids, kena.blok ? kena.bagian.id : undefined);
}
