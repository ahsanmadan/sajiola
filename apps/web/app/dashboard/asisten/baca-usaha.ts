// Ringkasan usaha yang boleh dibaca model. Nama, nomor, alamat, dan catatan
// pelanggan sengaja tidak pernah disalin ke hasilnya.
import {
  hitungAnalitik,
  kebutuhanPorsi,
  pilihanRentang,
  porsiMendatang,
  rentangDari,
} from "../../_usaha/analitik";
import { jenisKebijakan, type AturanUsaha } from "../../_usaha/aturan-usaha";
import {
  geserTanggal,
  perluDicek,
  ringkasHari,
  statusLangganan,
  tanggalIso,
  type DataLangganan,
} from "../../_usaha/langganan";
import type { PengaturanUsaha } from "../../_usaha/pengaturan-usaha";
import {
  kodePesanan,
  perluKeputusan,
  sudahKeluar,
  totalPesanan,
  type Pesanan,
} from "../../_usaha/pesanan";
import { halaman, type NamaBaca } from "./alat";

export interface MenuRingkas {
  id: string;
  nama: string;
  harga: number;
  porsi: string;
  layanan: string;
  status: string;
  deskripsi: string;
}

export interface SumberUsaha {
  nama: string;
  pesanan: Pesanan[];
  langganan: DataLangganan;
  aturan: AturanUsaha;
  layanan: PengaturanUsaha;
  menu: MenuRingkas[];
  /** Langkah awal di Beranda yang belum beres. */
  langkah: string[];
  kini: Date;
}

export interface Tautan {
  label: string;
  href: string;
}
export type HasilBaca = Record<string, unknown> & { tautan: Tautan[] };

const namaHari = new Intl.DateTimeFormat("id-ID", { weekday: "long" });
const hariDari = (tanggal: string) => namaHari.format(new Date(`${tanggal}T00:00`));
const tanggalSah = (t: unknown): t is string =>
  typeof t === "string" &&
  /^\d{4}-\d\d-\d\d$/.test(t) &&
  !Number.isNaN(Date.parse(t)) &&
  geserTanggal(t, 0) === t;

const DAFTAR_MAKSIMAL = 10;
const HARI_TERJAUH = 60;
const tautanPesanan = (p: Pesanan): Tautan => ({
  label: `Buka ${kodePesanan(p)}`,
  href: `/dashboard/pesanan?buka=${encodeURIComponent(p.id)}`,
});

function pesanan(masukan: Record<string, unknown>, s: SumberUsaha): HasilBaca {
  const hariIni = tanggalIso(s.kini);
  const ditinjau = s.pesanan.filter(perluKeputusan);
  const dikirim = s.pesanan.filter(
    (p) => p.status === "Diterima" && p.tanggal >= hariIni && !sudahKeluar(p),
  );
  const dipilih =
    masukan.kelompok === "akan_dikirim"
      ? dikirim
      : masukan.kelompok === "semua"
        ? s.pesanan
        : ditinjau;
  // Yang paling dekat tanggal kirimnya lebih dulu, kecuali saat melihat semuanya.
  const urut =
    masukan.kelompok === "semua"
      ? dipilih
      : [...dipilih].sort((a, b) => `${a.tanggal}${a.jam}`.localeCompare(`${b.tanggal}${b.jam}`));
  return {
    jumlahSemua: s.pesanan.length,
    perluDitinjau: ditinjau.length,
    akanDikirim: dikirim.length,
    cocok: dipilih.length,
    daftar: urut.slice(0, DAFTAR_MAKSIMAL).map((p) => ({
      kode: kodePesanan(p),
      status: p.status,
      tanggalKirim: p.tanggal,
      hari: hariDari(p.tanggal),
      jam: p.jam,
      menu: p.paket.map((i) => `${i.nama}, ${i.jumlahPorsi} porsi`),
      total: totalPesanan(p),
      kurang: [
        ...(p.status === "Menunggu konfirmasi" ? ["belum dijawab"] : []),
        ...(p.status === "Diterima" && p.ongkir === null ? ["ongkir belum diisi"] : []),
        ...(p.status === "Diterima" && p.caraBayar === "dp" && p.dp === null
          ? ["DP belum diisi"]
          : []),
      ],
    })),
    tautan:
      urut.length > 0 && urut.length <= 3 ? urut.map(tautanPesanan) : [halaman.pesanan],
  };
}

function porsi(masukan: Record<string, unknown>, s: SumberUsaha): HasilBaca {
  const hariIni = tanggalIso(s.kini);
  const terjauh = geserTanggal(hariIni, HARI_TERJAUH);
  const diminta = tanggalSah(masukan.mulai) ? masukan.mulai : hariIni;
  const mulai = diminta < hariIni ? hariIni : diminta > terjauh ? terjauh : diminta;
  const hari = Math.min(14, Math.max(1, Math.trunc(Number(masukan.hari)) || 1));
  const jarak = Math.round(
    (Date.parse(`${mulai}T12:00Z`) - Date.parse(`${hariIni}T12:00Z`)) / 86_400_000,
  );
  const jumlah = porsiMendatang(s.pesanan, s.langganan, s.kini, jarak + hari).slice(jarak);
  const perMenu = kebutuhanPorsi(s.pesanan, s.langganan, s.kini, jarak + hari).slice(jarak);
  const { kapasitas, libur } = s.aturan;
  const pertama = jumlah.find((h) => h.langganan + h.acara > 0);
  return {
    hariIni,
    kapasitasPerHari: kapasitas ?? "tidak dibatasi",
    hari: jumlah.map((h, i) => {
      const total = h.langganan + h.acara;
      const tutup = libur.find((l) => l.tanggal === h.tanggal);
      return {
        tanggal: h.tanggal,
        hari: hariDari(h.tanggal),
        porsi: total,
        dariLangganan: h.langganan,
        dariAcara: h.acara,
        ...(kapasitas === null ? {} : { sisaKapasitas: Math.max(0, kapasitas - total) }),
        ...(tutup ? { libur: tutup.nama || "Dapur libur" } : {}),
        belumDikirim: perMenu[i]!.menu.map((m) => ({ menu: m.nama, porsi: m.porsi })),
      };
    }),
    tautan: !pertama
      ? [halaman.langganan]
      : [
          ...(pertama.langganan > 0
            ? [{ label: "Lihat jadwal kirim", href: `/dashboard/langganan?tanggal=${pertama.tanggal}` }]
            : []),
          ...(pertama.acara > 0 ? [halaman.pesanan] : []),
        ],
  };
}

function penjualan(masukan: Record<string, unknown>, s: SumberUsaha): HasilBaca {
  const pilihan = pilihanRentang.find((r) => r.id === masukan.rentang) ?? pilihanRentang[1];
  const rentang = rentangDari(pilihan.id, s.kini);
  const { metrik, rincian, menu } = hitungAnalitik(s.pesanan, s.langganan, rentang);
  const angka = ({ nilai, sebelum }: { nilai: number; sebelum: number }) => ({
    sekarang: nilai,
    periodeSebelumnya: sebelum,
  });
  return {
    rentang: pilihan.label,
    ...rentang,
    nilaiPenjualan: angka(metrik.nilai),
    pesananDiterima: angka(metrik.pesanan),
    porsi: angka(metrik.porsi),
    jumlahPelanggan: angka(metrik.pelanggan),
    rataRataPerPesanan: rincian.rataRata,
    menungguJawaban: rincian.menunggu,
    ditolak: rincian.ditolak,
    menuTerlaris: [...menu]
      .sort((a, b) => b.porsi - a.porsi)
      .slice(0, 5)
      .map((m) => ({ menu: m.nama, porsi: m.porsi, nilai: m.nilai, pesanan: m.pesanan })),
    tautan: [{ label: halaman.laporan.label, href: `${halaman.laporan.href}?rentang=${pilihan.id}` }],
  };
}

function langganan(_: Record<string, unknown>, s: SumberUsaha): HasilBaca {
  const status: Record<string, number> = {};
  for (const l of s.langganan.langganan) {
    const nama = statusLangganan(l);
    status[nama] = (status[nama] ?? 0) + 1;
  }
  const hari = ringkasHari(s.langganan, tanggalIso(s.kini), s.kini);
  const dicek = perluDicek(s.langganan, s.kini);
  const ada = dicek.length > 0;
  return {
    jumlah: s.langganan.langganan.length,
    status,
    hariIni: {
      kiriman: hari.kiriman.length,
      porsi: hari.porsi,
      belumDitandai: hari.kiriman.filter((k) => !k.jadwal.catatan).length,
    },
    perluDicek: {
      belumPunyaHariKirim: dicek.filter((d) => d.jenis === "jadwal").length,
      jatahHampirHabis: dicek.filter((d) => d.jenis === "hampir habis").length,
      kirimanLewatBelumDitandai: dicek.reduce(
        (n, d) => n + (d.jenis === "belum ditandai" ? d.jumlah : 0),
        0,
      ),
    },
    tautan: [
      ada
        ? { label: "Lihat yang perlu dicek", href: "/dashboard/langganan?tampil=dicek" }
        : halaman.langganan,
    ],
  };
}

const MENU_MAKSIMAL = 40;
function menu(masukan: Record<string, unknown>, s: SumberUsaha): HasilBaca {
  const cari =
    typeof masukan.cari === "string" ? masukan.cari.trim().toLocaleLowerCase("id") : "";
  const cocok = s.menu.filter((m) => m.nama.toLocaleLowerCase("id").includes(cari));
  return {
    jumlahSemua: s.menu.length,
    cocok: cocok.length,
    menu: cocok.slice(0, MENU_MAKSIMAL).map((m) => ({
      ...m,
      deskripsi: m.deskripsi.slice(0, cocok.length > 5 ? 120 : 1200),
    })),
    tautan: [s.menu.length > 0 ? halaman.menu : halaman.tambah_menu],
  };
}

function pengaturan(_: Record<string, unknown>, { aturan, layanan, ...s }: SumberUsaha): HasilBaca {
  const { kontak, pengiriman, pajak } = aturan;
  return {
    namaUsaha: s.nama,
    langkahAwalBelumSelesai: s.langkah,
    jumlahMenu: s.menu.length,
    // Kontaknya sendiri tidak perlu dikirim untuk mengetahui mana yang kosong.
    kontakTerisi: {
      email: kontak.email !== "",
      telepon: kontak.telepon !== "",
      alamat: kontak.alamat !== "",
    },
    layanan: { langganan: layanan.statusLangganan, kateringAcara: layanan.statusAcara },
    slogan: aturan.merek.slogan || "belum diisi",
    kapasitasPerHari: aturan.kapasitas ?? "belum dibatasi",
    jamKirim: pengiriman.jam,
    areaKirim: pengiriman.area.map(({ nama, cakupan, tarif }) => ({
      nama,
      cakupan,
      tarif: tarif ?? "diisi per pesanan",
    })),
    terimaDiLuarArea: pengiriman.luarArea,
    libur: aturan.libur.filter((l) => l.tanggal >= tanggalIso(s.kini)).slice(0, 20),
    pajak: pajak.aktif ? { persen: pajak.tarif, sudahTermasukHarga: pajak.termasuk } : "tidak aktif",
    kebijakan: Object.fromEntries(
      jenisKebijakan.map(({ id, label }) => {
        const k = aturan.kebijakan[id];
        return [label, k.tampil ? "tampil di toko" : k.isi ? "draf" : "belum ditulis"];
      }),
    ),
    tautan: [halaman.pengaturan],
  };
}

function bukaHalaman(masukan: Record<string, unknown>): HasilBaca {
  const nama = String(masukan.halaman);
  if (!Object.hasOwn(halaman, nama)) throw new Error("Halaman itu tidak ada.");
  return {
    catatan: "Tombolnya sudah tampil. Pemilik yang menekannya.",
    tautan: [halaman[nama as keyof typeof halaman]],
  };
}

const pembaca: Record<
  NamaBaca,
  (masukan: Record<string, unknown>, sumber: SumberUsaha) => HasilBaca
> = {
  lihat_pesanan: pesanan,
  lihat_porsi: porsi,
  lihat_penjualan: penjualan,
  lihat_langganan: langganan,
  lihat_menu: menu,
  lihat_pengaturan: pengaturan,
  buka_halaman: bukaHalaman,
};

export const bacaUsaha = (nama: NamaBaca, masukan: unknown, sumber: SumberUsaha): HasilBaca =>
  pembaca[nama](
    typeof masukan === "object" && masukan !== null ? (masukan as Record<string, unknown>) : {},
    sumber,
  );
