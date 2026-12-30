import {
  alamatAwal,
  infoLangganan,
  KUNCI_AKUN,
  profilAwal,
  type AlamatPelanggan,
  type DataAkunTersimpan,
  type JadwalKirim,
  type LanggananAktif,
  type ProfilPelanggan,
} from "./data-akun";

export interface AkunDimuat {
  profil: ProfilPelanggan;
  alamat: AlamatPelanggan[];
  status: LanggananAktif["status"];
  /** Tanggal (yyyy-mm-dd) yang dilewati pelanggan. */
  dilewati: string[];
  rusak: boolean;
}

type Objek = Record<string, unknown>;
const objek = (nilai: unknown): Objek | null =>
  typeof nilai === "object" && nilai !== null ? (nilai as Objek) : null;
const semuaTeks = (nilai: Objek, kunci: string[]) =>
  kunci.every((k) => typeof nilai[k] === "string");

const awal = (): AkunDimuat => ({
  profil: profilAwal,
  alamat: alamatAwal,
  status: "Aktif",
  dilewati: [],
  rusak: false,
});

/**
 * Membaca data akun tersimpan bagian demi bagian. Bagian yang bentuknya salah
 * diganti data contoh, dan `rusak` memberi tahu pemanggilnya.
 */
export function muatAkun(): AkunDimuat {
  const hasil = awal();
  try {
    const teks = window.localStorage.getItem(KUNCI_AKUN);
    if (!teks) return hasil;
    const data = objek(JSON.parse(teks));
    if (!data) return { ...hasil, rusak: true };

    const profil = objek(data.profil);
    if (
      profil &&
      semuaTeks(profil, ["nama", "email", "noHp"]) &&
      Array.isArray(profil.pantangan) &&
      profil.pantangan.every((p) => typeof p === "string")
    ) {
      hasil.profil = profil as unknown as ProfilPelanggan;
    } else {
      hasil.rusak = true;
    }

    const alamatBaik = (nilai: unknown) => {
      const a = objek(nilai);
      return (
        a !== null &&
        semuaTeks(a, [
          "id",
          "label",
          "penerima",
          "noHp",
          "alamatLengkap",
          "patokan",
          "latitude",
          "longitude",
        ]) &&
        typeof a.utama === "boolean"
      );
    };
    if (Array.isArray(data.alamat) && data.alamat.every(alamatBaik)) {
      hasil.alamat = data.alamat as AlamatPelanggan[];
    } else {
      hasil.rusak = true;
    }

    const langganan = objek(data.langganan);
    if (
      langganan &&
      (langganan.status === "Aktif" || langganan.status === "Dijeda") &&
      Array.isArray(langganan.jadwalMendatang)
    ) {
      hasil.status = langganan.status;
      hasil.dilewati = langganan.jadwalMendatang.flatMap((entri) => {
        const j = objek(entri);
        return j && j.dilewati === true && typeof j.tanggal === "string"
          ? [j.tanggal]
          : [];
      });
    } else {
      hasil.rusak = true;
    }
    return hasil;
  } catch {
    return { ...awal(), rusak: true };
  }
}

/**
 * Menyimpan akun ke penyimpanan perangkat. Mengembalikan `false` bila penyimpanan
 * gagal, misalnya penuh atau diblokir, lalu perubahan hanya berlaku di sesi ini.
 */
export function simpanAkun(akun: AkunDimuat, jadwal: JadwalKirim[]): boolean {
  const data: DataAkunTersimpan = {
    profil: akun.profil,
    alamat: akun.alamat,
    langganan: {
      ...infoLangganan,
      status: akun.status,
      jadwalMendatang: jadwal.map((j) => ({
        ...j,
        dilewati: akun.dilewati.includes(j.tanggal),
      })),
    },
  };
  try {
    window.localStorage.setItem(KUNCI_AKUN, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
