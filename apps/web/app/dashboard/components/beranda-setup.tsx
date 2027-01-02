"use client";

import { Plus, X } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { memo, useRef, useState } from "react";
import { toast } from "sonner";
import { ID_USAHA } from "../../_usaha/pengaturan-usaha";
import type { IdLangkah, IdTugas } from "./langkah-beranda";
import type { useBeranda } from "./use-beranda";
import { RangkaBeranda } from "./rangka";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

type Ilustrasi = {
  src: string;
  posisi: string;
  gerak: string;
};

type Langkah = {
  judul: string;
  keterangan: string;
  ilustrasi: Ilustrasi[];
  aksi: string;
  href: string;
  tambah?: boolean;
};

const geserKiriAtas =
  "group-hover/card:-translate-x-[7px] group-hover/card:-translate-y-[7px]";
const geserKananBawah =
  "group-hover/card:translate-x-[7px] group-hover/card:translate-y-[7px]";
const geserKananAtas =
  "group-hover/card:translate-x-[7px] group-hover/card:-translate-y-[7px]";
const geserKiriBawah =
  "group-hover/card:-translate-x-[7px] group-hover/card:translate-y-[7px]";

const langkah: Record<IdLangkah, Langkah> = {
  menu: {
    judul: "Tambahkan menu untuk dijual",
    keterangan:
      "Cukup nama menu, jumlah porsi, dan harga untuk mulai menerima pesanan. Lengkapi detailnya nanti.",
    aksi: "Tambah menu",
    href: "/dashboard/menu/baru",
    tambah: true,
    ilustrasi: [
      {
        src: "/assets/beranda-v2/menu-daun-pisang.png",
        posisi: "-left-[10px] top-[96px] z-0 h-[56px] w-[65px] rotate-[8deg] blur-[2px]",
        gerak: geserKiriAtas,
      },
      {
        src: "/assets/beranda-v2/menu-rantang.png",
        posisi: "left-[112px] top-[20px] z-20 h-[100px] w-[63px] rotate-[-4deg]",
        gerak: geserKananAtas,
      },
      {
        src: "/assets/beranda-v2/menu-kotak-nasi.png",
        posisi: "left-[190px] top-[72px] z-30 h-[62px] w-[57px] rotate-[6deg]",
        gerak: geserKiriBawah,
      },
      {
        src: "/assets/beranda-v2/menu-es-teh.png",
        posisi: "left-[40px] -top-[8px] z-20 h-[70px] w-[51px] rotate-[-8deg]",
        gerak: geserKananBawah,
      },
      {
        src: "/assets/beranda-v2/menu-sambal.png",
        posisi: "left-[62px] top-[96px] z-10 h-[36px] w-[41px] rotate-[5deg]",
        gerak: geserKananAtas,
      },
    ],
  },
  kontak: {
    judul: "Lengkapi kontak usaha",
    keterangan:
      "Isi alamat dan nomor telepon atau email supaya pelanggan tahu cara menghubungimu.",
    aksi: "Lengkapi kontak",
    href: "/dashboard/pengaturan",
    ilustrasi: [
      {
        src: "/assets/beranda-v2/event-amplop.png",
        posisi: "left-[216px] -top-[6px] z-0 h-[50px] w-[66px] rotate-[10deg] blur-[2px]",
        gerak: geserKananAtas,
      },
      {
        src: "/assets/beranda-v2/customer-bubble.png",
        posisi: "left-[82px] top-[22px] z-30 h-[92px] w-[120px] rotate-[-4deg]",
        gerak: geserKiriAtas,
      },
      {
        src: "/assets/beranda-v2/customer-pin.png",
        posisi: "left-[214px] top-[64px] z-20 h-[62px] w-[46px] rotate-[8deg]",
        gerak: geserKananBawah,
      },
      {
        src: "/assets/beranda-v2/customer-kartu-2.png",
        posisi: "left-[10px] top-[78px] z-20 h-[48px] w-[70px] rotate-[-8deg]",
        gerak: geserKiriBawah,
      },
    ],
  },
  pengiriman: {
    judul: "Atur area dan ongkir",
    keterangan:
      "Tentukan daerah yang kamu antar dan ongkirnya supaya pelanggan langsung tahu biayanya.",
    aksi: "Atur pengiriman",
    href: "/dashboard/pengaturan/pengiriman",
    ilustrasi: [
      {
        src: "/assets/beranda-v2/report-pesawat.png",
        posisi: "left-[222px] -top-[4px] z-0 h-[52px] w-[60px] rotate-[8deg] blur-[2px]",
        gerak: geserKananAtas,
      },
      {
        src: "/assets/beranda-cutouts/subscription-delivery-tote.png",
        posisi: "left-[82px] top-[8px] z-30 h-[124px] w-[124px] rotate-[-3deg]",
        gerak: geserKiriAtas,
      },
      {
        src: "/assets/beranda-v2/customer-pin.png",
        posisi: "left-[28px] top-[16px] z-20 h-[66px] w-[48px] rotate-[-8deg]",
        gerak: geserKiriBawah,
      },
      {
        src: "/assets/beranda-v2/report-koin.png",
        posisi: "left-[222px] top-[80px] z-20 h-[46px] w-[44px] rotate-[8deg]",
        gerak: geserKananBawah,
      },
    ],
  },
  layanan: {
    judul: "Nyalakan layanan katering",
    keterangan:
      "Pesanan baru hanya masuk kalau Katering Langganan atau Katering Acara sudah Aktif.",
    aksi: "Pilih layanan",
    href: "/dashboard/pengaturan",
    ilustrasi: [
      {
        src: "/assets/beranda-v2/subs-panah.png",
        posisi: "left-[218px] -top-[10px] z-0 h-[60px] w-[62px] rotate-[12deg] blur-[2px]",
        gerak: geserKananAtas,
      },
      {
        src: "/assets/beranda-cutouts/event-chafing-dish.png",
        posisi: "left-[120px] top-[22px] z-30 h-[112px] w-[126px] rotate-[3deg]",
        gerak: geserKananBawah,
      },
      {
        src: "/assets/beranda-cutouts/subscription-meal-box-stack.png",
        posisi: "left-[26px] top-[10px] z-20 h-[112px] w-[108px] rotate-[-6deg]",
        gerak: geserKiriAtas,
      },
    ],
  },
  toko: {
    judul: "Atur tampilan toko",
    keterangan:
      "Ganti foto, tulisan, dan susunan halaman yang dilihat pelanggan, lalu terbitkan.",
    aksi: "Buka toko online",
    href: "/dashboard/toko-online",
    ilustrasi: [
      {
        src: "/assets/beranda-v2/menu-daun-pisang.png",
        posisi: "-left-[8px] top-[88px] z-0 h-[56px] w-[65px] rotate-[8deg] blur-[2px]",
        gerak: geserKiriBawah,
      },
      {
        src: "/assets/beranda-cutouts/customer-phone-menu.png",
        posisi: "left-[82px] top-[4px] z-30 h-[132px] w-[124px] rotate-[-4deg]",
        gerak: geserKananAtas,
      },
      {
        src: "/assets/beranda-cutouts/menu-piring-utama.png",
        posisi: "left-[192px] top-[60px] z-20 h-[76px] w-[80px] rotate-[6deg]",
        gerak: geserKananBawah,
      },
      {
        src: "/assets/beranda-cutouts/menu-es-teh.png",
        posisi: "left-[22px] top-[10px] z-20 h-[78px] w-[74px] rotate-[-8deg]",
        gerak: geserKiriAtas,
      },
    ],
  },
  merek: {
    judul: "Pasang logo usaha",
    keterangan:
      "Logo tampil di kepala toko supaya pelanggan mengenali usahamu.",
    aksi: "Pasang logo",
    href: "/dashboard/pengaturan/merek",
    ilustrasi: [
      {
        src: "/assets/beranda-v2/event-amplop.png",
        posisi: "-left-[6px] top-[88px] z-0 h-[48px] w-[62px] rotate-[-8deg] blur-[2px]",
        gerak: geserKiriBawah,
      },
      {
        src: "/assets/beranda-v2/event-pita.png",
        posisi: "left-[92px] top-[18px] z-30 h-[102px] w-[102px] rotate-[-4deg]",
        gerak: geserKiriAtas,
      },
      {
        src: "/assets/beranda-v2/menu-kotak-nasi.png",
        posisi: "left-[204px] top-[66px] z-20 h-[62px] w-[62px] rotate-[8deg]",
        gerak: geserKananBawah,
      },
      {
        src: "/assets/beranda-v2/menu-rantang.png",
        posisi: "left-[28px] top-[8px] z-20 h-[74px] w-[50px] rotate-[-8deg]",
        gerak: geserKananAtas,
      },
    ],
  },
  kapasitas: {
    judul: "Tentukan kapasitas dapur",
    keterangan:
      "Isi jumlah porsi yang sanggup dimasak dalam sehari sebagai patokan menerima pesanan.",
    aksi: "Atur kapasitas",
    href: "/dashboard/pengaturan",
    ilustrasi: [
      {
        src: "/assets/beranda-v2/menu-sambal.png",
        posisi: "left-[226px] -top-[6px] z-0 h-[54px] w-[60px] rotate-[8deg] blur-[2px]",
        gerak: geserKananAtas,
      },
      {
        src: "/assets/beranda-cutouts/menu-piring-utama.png",
        posisi: "left-[78px] top-[8px] z-30 h-[126px] w-[130px] rotate-[-3deg]",
        gerak: geserKiriAtas,
      },
      {
        src: "/assets/beranda-cutouts/menu-sayur-asem.png",
        posisi: "left-[200px] top-[66px] z-20 h-[74px] w-[76px] rotate-[6deg]",
        gerak: geserKananBawah,
      },
      {
        src: "/assets/beranda-v2/subs-sendok.png",
        posisi: "left-[20px] top-[34px] z-20 h-[62px] w-[58px] rotate-[-14deg]",
        gerak: geserKiriBawah,
      },
    ],
  },
  pelanggan: {
    judul: "Kumpulkan data pelanggan",
    keterangan:
      "Simpan data pelanggan supaya pesanan dan langganan berikutnya lebih cepat dibuat.",
    aksi: "Tambah pelanggan",
    href: "/dashboard/pelanggan/baru",
    ilustrasi: [
      {
        src: "/assets/beranda-v2/customer-bubble.png",
        posisi: "left-[220px] -top-[8px] z-0 h-[46px] w-[62px] rotate-[10deg] blur-[2px]",
        gerak: geserKiriBawah,
      },
      {
        src: "/assets/beranda-v2/customer-pin.png",
        posisi: "left-[107px] top-[20px] z-30 h-[100px] w-[70px] rotate-[-4deg]",
        gerak: geserKananAtas,
      },
      {
        src: "/assets/beranda-v2/customer-kartu.png",
        posisi: "left-[16px] top-[22px] z-20 h-[52px] w-[80px] rotate-[-7deg]",
        gerak: geserKananBawah,
      },
      {
        src: "/assets/beranda-v2/customer-kartu-2.png",
        posisi: "left-[196px] top-[76px] z-20 h-[52px] w-[72px] rotate-[6deg]",
        gerak: geserKiriAtas,
      },
    ],
  },
  kebijakan: {
    judul: "Tulis kebijakan toko",
    keterangan:
      "Jelaskan aturan pembatalan dan pengiriman. Contoh isiannya sudah tersedia.",
    aksi: "Tulis kebijakan",
    href: "/dashboard/pengaturan/kebijakan",
    ilustrasi: [
      {
        src: "/assets/beranda-v2/report-kaca.png",
        posisi: "left-[222px] -top-[4px] z-0 h-[60px] w-[58px] rotate-[10deg] blur-[2px]",
        gerak: geserKananAtas,
      },
      {
        src: "/assets/beranda-v2/report-papan.png",
        posisi: "left-[106px] top-[16px] z-30 h-[108px] w-[72px] rotate-[-5deg]",
        gerak: geserKiriAtas,
      },
      {
        src: "/assets/beranda-v2/event-amplop.png",
        posisi: "left-[196px] top-[78px] z-20 h-[46px] w-[64px] rotate-[8deg]",
        gerak: geserKananBawah,
      },
      {
        src: "/assets/beranda-v2/event-kardus.png",
        posisi: "left-[18px] top-[56px] z-20 h-[62px] w-[66px] rotate-[-7deg]",
        gerak: geserKiriBawah,
      },
    ],
  },
  langganan: {
    judul: "Catat langganan pertama",
    keterangan:
      "Pilih pelanggan, paket, dan hari kirimnya. Jadwal pengantarannya disusun otomatis.",
    aksi: "Buat langganan",
    href: "/dashboard/langganan/baru",
    ilustrasi: [
      {
        src: "/assets/beranda-v2/subs-panah.png",
        posisi: "left-[212px] -top-[12px] z-0 h-[70px] w-[72px] rotate-[10deg] blur-[2px]",
        gerak: geserKananAtas,
      },
      {
        src: "/assets/beranda-v2/subs-kotak.png",
        posisi: "left-[92px] top-[20px] z-30 h-[100px] w-[100px] rotate-[-2deg]",
        gerak: geserKiriAtas,
      },
      {
        src: "/assets/beranda-v2/subs-kalender.png",
        posisi: "left-[10px] top-[14px] z-20 h-[52px] w-[69px] rotate-[-6deg]",
        gerak: geserKananBawah,
      },
      {
        src: "/assets/beranda-v2/subs-sendok.png",
        posisi: "left-[228px] top-[84px] z-20 h-[46px] w-[44px] rotate-[12deg]",
        gerak: geserKananAtas,
      },
      {
        src: "/assets/beranda-v2/subs-garpu.png",
        posisi: "left-[12px] top-[86px] z-20 h-[44px] w-[44px] rotate-[-14deg]",
        gerak: geserKiriBawah,
      },
    ],
  },
  acara: {
    judul: "Catat pesanan acara",
    keterangan:
      "Simpan pesanan acara beserta jumlah porsi dan tanggal pengantarannya.",
    aksi: "Buat pesanan",
    href: "/dashboard/pesanan/draf/baru",
    ilustrasi: [
      {
        src: "/assets/beranda-v2/event-pita.png",
        posisi: "left-[226px] -top-[10px] z-0 h-[64px] w-[62px] rotate-[12deg] blur-[2px]",
        gerak: geserKiriBawah,
      },
      {
        src: "/assets/beranda-v2/event-tumpeng.png",
        posisi: "left-[60px] top-[18px] z-30 h-[102px] w-[104px] rotate-[-3deg]",
        gerak: geserKananAtas,
      },
      {
        src: "/assets/beranda-v2/event-kardus.png",
        posisi: "left-[200px] top-[76px] z-20 h-[58px] w-[67px] rotate-[7deg]",
        gerak: geserKiriAtas,
      },
      {
        src: "/assets/beranda-v2/event-amplop.png",
        posisi: "left-[14px] top-[92px] z-10 h-[38px] w-[52px] rotate-[-9deg]",
        gerak: geserKananBawah,
      },
    ],
  },
  laporan: {
    judul: "Pantau laporan usaha",
    keterangan:
      "Lihat nilai pesanan, porsi, dan menu terlaris dari satu halaman.",
    aksi: "Buka laporan",
    href: "/dashboard/laporan",
    ilustrasi: [
      {
        src: "/assets/beranda-v2/report-kaca.png",
        posisi: "left-[220px] top-[84px] z-0 h-[60px] w-[57px] rotate-[-10deg] blur-[2px]",
        gerak: geserKiriBawah,
      },
      {
        src: "/assets/beranda-v2/report-grafik.png",
        posisi: "left-[88px] top-[18px] z-30 h-[104px] w-[107px] rotate-[-2deg]",
        gerak: geserKananAtas,
      },
      {
        src: "/assets/beranda-v2/report-papan.png",
        posisi: "left-[20px] top-[14px] z-20 h-[74px] w-[47px] rotate-[-8deg]",
        gerak: geserKiriAtas,
      },
      {
        src: "/assets/beranda-v2/report-koin.png",
        posisi: "left-[232px] top-[10px] z-20 h-[46px] w-[42px] rotate-[6deg]",
        gerak: geserKananBawah,
      },
      {
        src: "/assets/beranda-v2/report-pesawat.png",
        posisi: "left-[22px] top-[92px] z-20 h-[36px] w-[43px] rotate-[10deg]",
        gerak: geserKiriBawah,
      },
    ],
  },
};

const tugas: Record<IdTugas, Pick<Langkah, "aksi" | "ilustrasi">> = {
  pesanan: {
    aksi: "Tinjau pesanan",
    ilustrasi: [
      {
        src: "/assets/beranda-v2/event-amplop.png",
        posisi: "left-[216px] -top-[4px] z-0 h-[48px] w-[64px] rotate-[10deg] blur-[2px]",
        gerak: geserKananAtas,
      },
      {
        src: "/assets/beranda-v2/menu-kotak-nasi.png",
        posisi: "left-[90px] top-[20px] z-30 h-[102px] w-[106px] rotate-[-4deg]",
        gerak: geserKiriAtas,
      },
      {
        src: "/assets/beranda-v2/report-papan.png",
        posisi: "left-[24px] top-[20px] z-20 h-[78px] w-[52px] rotate-[-8deg]",
        gerak: geserKiriBawah,
      },
      {
        src: "/assets/beranda-v2/customer-bubble.png",
        posisi: "left-[206px] top-[78px] z-20 h-[46px] w-[60px] rotate-[6deg]",
        gerak: geserKananBawah,
      },
    ],
  },
  kiriman: {
    aksi: "Lihat hari ini",
    ilustrasi: [
      {
        src: "/assets/beranda-v2/report-pesawat.png",
        posisi: "left-[222px] -top-[4px] z-0 h-[52px] w-[60px] rotate-[8deg] blur-[2px]",
        gerak: geserKananAtas,
      },
      {
        src: "/assets/beranda-cutouts/subscription-delivery-tote.png",
        posisi: "left-[82px] top-[8px] z-30 h-[124px] w-[124px] rotate-[-3deg]",
        gerak: geserKiriAtas,
      },
      {
        src: "/assets/beranda-v2/subs-kotak.png",
        posisi: "left-[14px] top-[58px] z-20 h-[66px] w-[66px] rotate-[-7deg]",
        gerak: geserKiriBawah,
      },
      {
        src: "/assets/beranda-v2/customer-pin.png",
        posisi: "left-[222px] top-[64px] z-20 h-[62px] w-[46px] rotate-[8deg]",
        gerak: geserKananBawah,
      },
    ],
  },
  tandai: {
    aksi: "Tandai kiriman",
    ilustrasi: [
      {
        src: "/assets/beranda-v2/report-kaca.png",
        posisi: "left-[222px] top-[82px] z-0 h-[56px] w-[54px] rotate-[-10deg] blur-[2px]",
        gerak: geserKiriBawah,
      },
      {
        src: "/assets/beranda-cutouts/subscription-calendar.png",
        posisi: "left-[76px] top-[4px] z-30 h-[132px] w-[136px] rotate-[-4deg]",
        gerak: geserKananAtas,
      },
      {
        src: "/assets/beranda-v2/report-papan.png",
        posisi: "left-[20px] top-[28px] z-20 h-[78px] w-[52px] rotate-[-9deg]",
        gerak: geserKiriAtas,
      },
    ],
  },
  dicek: {
    aksi: "Periksa",
    ilustrasi: langkah.langganan.ilustrasi,
  },
};

const gerakIlustrasi =
  "opacity-95 transition-[translate,rotate,scale,opacity] duration-[1100ms] [transition-timing-function:cubic-bezier(0.2,0.8,0,1)] group-hover/card:opacity-100 motion-reduce:transition-none motion-reduce:translate-none!";

/** Baris di layar lebar selalu penuh. Sisanya dibuka lewat tombol. */
const KOLOM = 3;
const tombolPil = `inline-flex h-8 cursor-pointer items-center rounded-full border border-line bg-white px-3.5 text-xs leading-4 font-medium text-ink transition-colors duration-150 hover:bg-black/5 motion-reduce:transition-none ${focusRing}`;

/** Satu ruas per langkah. Terisi bergiliran saat terlihat, lalu satu per satu tiap langkah beres. */
function RuasLangkah({ selesai, jumlah }: { selesai: number; jumlah: number }) {
  const wadah = useRef<HTMLDivElement>(null);
  const terlihat = useInView(wadah, { once: true });
  const tenang = useReducedMotion();
  const terisi = terlihat || tenang;
  return (
    <div
      aria-labelledby="langkah-selesai"
      aria-valuemax={jumlah}
      aria-valuemin={0}
      aria-valuenow={selesai}
      className="flex shrink-0 gap-[2px] max-[359px]:hidden"
      ref={wadah}
      role="progressbar"
    >
      {Array.from({ length: jumlah }, (_, i) => (
        <span
          className="h-3 w-[5px] overflow-hidden rounded-[3px] bg-white/20"
          key={i}
        >
          <motion.span
            animate={{ scaleY: terisi && i < selesai ? 1 : 0 }}
            className="block h-full origin-bottom rounded-[3px] bg-[#9fe64a]"
            initial={false}
            transition={{
              delay: tenang ? 0 : i * 0.045,
              duration: tenang ? 0 : 0.4,
              ease: [0.22, 1, 0.36, 1],
            }}
          />
        </span>
      ))}
    </div>
  );
}

const kunciCiut = `sajiola_pil_langkah_v1:${ID_USAHA}`;

/**
 * Kemajuan langkah awal yang mengambang di bawah layar. Bisa diciutkan ke pinggir,
 * dan pilihannya diingat. Hanya dipasang setelah simpanan browser terbaca.
 */
function PilLangkah({
  selesai,
  jumlah,
  sisa,
  semua,
  onSisa,
}: {
  selesai: number;
  jumlah: number;
  sisa: number;
  semua: boolean;
  onSisa: () => void;
}) {
  const [ciut, setCiut] = useState(() => {
    try {
      return window.localStorage.getItem(kunciCiut) === "1";
    } catch {
      return false;
    }
  });
  /** Tombol yang ditekan hilang, jadi fokusnya pindah ke penggantinya. */
  const [ditekan, setDitekan] = useState(false);
  const tenang = useReducedMotion();

  function atur(nilai: boolean) {
    setCiut(nilai);
    setDitekan(true);
    try {
      window.localStorage.setItem(kunciCiut, nilai ? "1" : "0");
    } catch {
      // Penyimpanan diblokir: pilihannya berlaku sampai halaman dimuat ulang.
    }
  }

  const gerak = {
    animate: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: tenang ? 1 : 0.9, y: tenang ? 0 : 8 },
    initial: { opacity: 0, scale: tenang ? 1 : 0.9, y: tenang ? 0 : 12 },
    transition: { duration: tenang ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] as const },
  };
  const gaya =
    "pointer-events-auto flex h-9 items-center rounded-full bg-[linear-gradient(100deg,#0a0a0a_45%,#2c4a10)] text-xs leading-4 font-medium whitespace-nowrap text-white shadow-[0_6px_20px_rgba(0,0,0,0.22)] max-md:h-11";

  return (
    <div
      className={`pointer-events-none sticky bottom-5 z-10 mt-6 flex max-md:bottom-[calc(1rem+var(--nav-ponsel))] ${ciut ? "justify-end" : "justify-center"}`}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {ciut ? (
          <motion.button
            key="ciut"
            {...gerak}
            aria-expanded={false}
            aria-label={`${selesai} dari ${jumlah} langkah awal selesai, buka`}
            autoFocus={ditekan}
            className={`${gaya} origin-right cursor-pointer gap-2 pr-3 pl-2 hover:bg-[linear-gradient(100deg,#1c1c1c_30%,#35684a)] ${focusRing}`}
            onClick={() => atur(false)}
            type="button"
          >
            <svg aria-hidden="true" className="size-5 shrink-0 -rotate-90" fill="none" viewBox="0 0 20 20">
              <circle cx="10" cy="10" r="7.5" stroke="white" strokeOpacity="0.25" strokeWidth="3" />
              <circle
                cx="10"
                cy="10"
                pathLength={jumlah}
                r="7.5"
                stroke="#9fe64a"
                strokeDasharray={`${selesai} ${jumlah}`}
                strokeWidth="3"
              />
            </svg>
            <span className="tabular-nums">
              {selesai}/{jumlah}
            </span>
          </motion.button>
        ) : (
          <motion.div key="penuh" {...gerak} className={`${gaya} gap-2.5 pr-1 pl-4`}>
            <p className="tabular-nums" id="langkah-selesai">
              {selesai} dari {jumlah}
              <span className="max-sm:sr-only"> langkah awal selesai</span>
            </p>
            <RuasLangkah jumlah={jumlah} selesai={selesai} />
            <div className="flex items-center">
              {sisa > 0 ? (
                <button
                  aria-expanded={semua}
                  className="h-7 cursor-pointer rounded-full bg-white px-3 text-ink transition-colors duration-150 hover:bg-[#e9f5cf] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9fe64a] motion-reduce:transition-none max-md:h-9"
                  onClick={onSisa}
                  type="button"
                >
                  <span className="max-sm:sr-only">Tampilkan </span>
                  <span className="max-sm:inline-block max-sm:first-letter:uppercase">
                    {semua ? "lebih sedikit" : `${sisa} lainnya`}
                  </span>
                </button>
              ) : null}
              <button
                aria-label="Ciutkan langkah awal"
                autoFocus={ditekan}
                className="grid size-7 cursor-pointer place-items-center rounded-full text-white/70 transition-colors duration-150 hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#9fe64a] motion-reduce:transition-none max-md:size-9"
                onClick={() => atur(true)}
                title="Ciutkan"
                type="button"
              >
                <X aria-hidden="true" size={14} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Tidak dirender ulang saat panel asisten dibuka atau pemilik mengetik. */
export const BerandaSetup = memo(function BerandaSetup({
  isi,
  aturTutup,
}: ReturnType<typeof useBeranda>) {
  const [semua, setSemua] = useState(false);
  const [status, setStatus] = useState("");
  const statusRef = useRef<HTMLParagraphElement>(null);
  const daftar = useRef<HTMLUListElement>(null);
  const tenang = useReducedMotion();
  if (!isi) return <RangkaBeranda />;

  const { tersisa, ditutup, selesai, semua: jumlah } = isi.langkah;
  const kuota = (isi.tugas.length > KOLOM ? 3 : 2) * KOLOM - isi.tugas.length;
  const kartu: (Langkah & { id: string; tutup?: IdLangkah })[] = [
    ...isi.tugas.map((t) => ({ ...tugas[t.id], ...t, id: `tugas-${t.id}` })),
    ...(semua ? tersisa : tersisa.slice(0, kuota)).map((id) => ({
      ...langkah[id],
      id,
      tutup: id,
    })),
  ];

  function kabarkan(pesan: string) {
    setStatus(pesan);
    statusRef.current?.focus({ preventScroll: true });
  }

  function ubah(id: IdLangkah[], tutup: boolean) {
    if (aturTutup(id, tutup)) return true;
    toast.error("Belum tersimpan. Penyimpanan browser penuh atau diblokir.");
    return false;
  }

  /** Tombolnya mengambang, jadi kartu yang baru dibuka digulirkan ke layar. */
  function bukaSisa() {
    setSemua(!semua);
    requestAnimationFrame(() =>
      daftar.current?.lastElementChild?.scrollIntoView({
        behavior: tenang ? "auto" : "smooth",
        block: "end",
      }),
    );
  }

  function sembunyikan(id: IdLangkah) {
    if (!ubah([id], true)) return;
    kabarkan("");
    toast(`${langkah[id].judul} ditutup.`, {
      action: { label: "Urungkan", onClick: () => ubah([id], false) },
    });
  }

  return (
    <section aria-label="Tugas dan langkah awal katering">
      <p
        aria-live="polite"
        className="sr-only"
        ref={statusRef}
        role="status"
        tabIndex={-1}
      >
        {status}
      </p>
      {kartu.length ? (
        <ul
          className="relative isolate grid grid-cols-1 justify-items-center gap-4 sm:grid-cols-2 lg:grid-cols-3"
          ref={daftar}
        >
          <AnimatePresence initial={false} mode="popLayout">
            {kartu.map((item, urutan) => (
              <motion.li
                animate={{ opacity: 1, scale: 1 }}
                className="group/card relative flex h-[344px] scroll-mb-20 w-full max-w-[300px] flex-col rounded-[20px] border border-line bg-white p-[7px]"
                exit={{ opacity: 0, scale: tenang ? 1 : 0.96 }}
                initial={{ opacity: 0, scale: tenang ? 1 : 0.96 }}
                key={item.id}
                layout={tenang ? false : "position"}
                transition={{ duration: tenang ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <div
                  aria-hidden="true"
                  className="relative h-[140px] w-full overflow-hidden rounded-[13px] bg-[#f5f6f7]"
                >
                  {item.ilustrasi.map((ilustrasi) => (
                    <Image
                      alt=""
                      className={`absolute object-contain ${gerakIlustrasi} ${ilustrasi.posisi} ${ilustrasi.gerak}`}
                      height={600}
                      key={ilustrasi.src}
                      loading={urutan < KOLOM ? "eager" : "lazy"}
                      sizes="136px"
                      src={ilustrasi.src}
                      width={600}
                    />
                  ))}
                  {item.tambah ? (
                    <div
                      aria-hidden="true"
                      className="absolute left-[190px] top-[14px] z-40 grid size-[40px] place-items-center rounded-[12px] border-[1.5px] border-dashed border-[#c4cad3] bg-white text-muted"
                    >
                      <Plus size={20} />
                    </div>
                  ) : null}
                </div>
                <div className="min-h-0 flex-1 px-3 pt-3">
                  <h3 className="text-[15px] font-medium leading-[1.25] text-ink">
                    {item.judul}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-[1.375] text-muted">
                    {item.keterangan}
                  </p>
                </div>
                <div className="flex h-10 shrink-0 items-start px-3">
                  <Link
                    className={`inline-flex h-7 items-center rounded-full border border-line px-3 text-xs leading-4 font-medium text-ink no-underline hover:bg-black/5 ${focusRing}`}
                    href={item.href}
                  >
                    {item.aksi}
                  </Link>
                </div>
                {item.tutup ? (
                  <button
                    aria-label={`Tutup ${item.judul}`}
                    className={`absolute top-4 right-4 z-50 grid size-6 cursor-pointer place-items-center rounded-full border-0 bg-white/80 p-0 text-ink shadow-[0_2px_8px_rgba(0,0,0,0.12)] transition-opacity focus-visible:opacity-100 sm:opacity-0 group-focus-within/card:opacity-100 group-hover/card:opacity-100 ${focusRing}`}
                    onClick={() => sembunyikan(item.tutup!)}
                    type="button"
                  >
                    <X aria-hidden="true" size={16} />
                  </button>
                ) : null}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <p className="py-6 text-center text-sm text-muted">
          {ditutup.length > 0
            ? "Langkah yang tersisa kamu tutup. Pesanan dan kiriman tetap muncul di sini."
            : "Semua langkah awal sudah selesai. Pesanan dan kiriman yang perlu diurus muncul di sini."}
        </p>
      )}
      {ditutup.length > 0 ? (
        <div className="mt-6 flex justify-center">
          <button
            className={tombolPil}
            onClick={() => {
              if (ubah(ditutup, false)) kabarkan("Langkah yang ditutup tampil lagi.");
            }}
            type="button"
          >
            Tampilkan {ditutup.length} yang ditutup
          </button>
        </div>
      ) : null}
      {selesai < jumlah ? (
        <PilLangkah
          jumlah={jumlah}
          onSisa={bukaSisa}
          selesai={selesai}
          semua={semua}
          sisa={tersisa.length - kuota}
        />
      ) : null}
    </section>
  );
});
