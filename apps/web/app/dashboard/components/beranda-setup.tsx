"use client";

import { Plus, X } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";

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
  aksi?: string;
  href?: string;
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

const langkah: Langkah[] = [
  {
    judul: "Tambahkan menu untuk dijual",
    keterangan:
      "Cukup nama menu, jumlah porsi, dan harga untuk mulai menerima pesanan. Lengkapi detailnya nanti.",
    aksi: "Tambah menu",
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
    href: "/dashboard/menu/baru",
  },
  {
    judul: "Atur paket langganan",
    keterangan:
      "Tentukan pilihan paket dan jadwal pengantarannya supaya pelanggan bisa berlangganan.",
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
  {
    judul: "Catat pesanan acara",
    keterangan:
      "Simpan pesanan acara beserta jumlah porsi dan tanggal pengantarannya.",
    aksi: "Buat pesanan",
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
    href: "/dashboard/pesanan/draf/baru",
  },
  {
    judul: "Kumpulkan data pelanggan",
    keterangan:
      "Simpan data pelanggan supaya pesanan dan langganan berikutnya lebih cepat dibuat.",
    aksi: "Tambah pelanggan",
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
    href: "/dashboard/pelanggan/baru",
  },
  {
    judul: "Pantau laporan usaha",
    keterangan: "Lihat nilai pesanan, porsi, dan menu terlaris dari satu halaman.",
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
];

const gerakIlustrasi =
  "opacity-95 transition-[translate,rotate,scale,opacity] duration-[1100ms] [transition-timing-function:cubic-bezier(0.2,0.8,0,1)] group-hover/card:opacity-100 motion-reduce:transition-none motion-reduce:translate-none!";

export function BerandaSetup() {
  const [disembunyikan, setDisembunyikan] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const statusRef = useRef<HTMLParagraphElement>(null);
  const terlihat = langkah.filter((item) => !disembunyikan.includes(item.judul));

  function sembunyikan(judul: string) {
    setDisembunyikan((sebelumnya) => [...sebelumnya, judul]);
    setStatus(`${judul} disembunyikan untuk sesi ini.`);
    statusRef.current?.focus();
  }

  return (
    <section aria-label="Langkah awal katering">
      <p
        aria-live="polite"
        className="sr-only"
        ref={statusRef}
        role="status"
        tabIndex={-1}
      >
        {status}
      </p>
      {terlihat.length ? (
        <ul className="grid grid-cols-1 justify-items-center gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {terlihat.map((item) => (
            <li
              className="group/card relative flex h-[344px] w-full max-w-[300px] flex-col rounded-[20px] border border-line p-[7px]"
              key={item.judul}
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
                    src={ilustrasi.src}
                    width={600}
                  />
                ))}
                {item.tambah ? (
                  <div
                    aria-hidden="true"
                    className="absolute left-[232px] top-[10px] z-40 grid size-[40px] place-items-center rounded-[12px] border-[1.5px] border-dashed border-[#c4cad3] bg-white text-muted"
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
                {item.href ? (
                  <Link
                    className={`inline-flex h-7 items-center rounded-full border border-line px-3 text-xs leading-4 font-medium text-ink no-underline hover:bg-black/5 ${focusRing}`}
                    href={item.href}
                  >
                    {item.aksi}
                  </Link>
                ) : (
                  <span className="inline-flex h-7 items-center rounded-full border border-line bg-[#fafafa] px-3 text-xs leading-4 font-medium text-muted">
                    Segera hadir
                  </span>
                )}
              </div>
              <button
                aria-label={`Sembunyikan ${item.judul}`}
                className={`absolute top-4 right-4 grid size-6 place-items-center rounded-full border-0 bg-white/80 p-0 text-ink shadow-[0_2px_8px_rgba(0,0,0,0.12)] transition-opacity focus-visible:opacity-100 sm:opacity-0 group-focus-within/card:opacity-100 group-hover/card:opacity-100 ${focusRing}`}
                onClick={() => sembunyikan(item.judul)}
                type="button"
              >
                <X aria-hidden="true" size={16} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <p className="text-sm text-muted">
            Semua langkah disembunyikan untuk sesi ini.
          </p>
          <button
            className={`rounded-full border border-line px-4 py-2 text-[13px] font-medium text-ink hover:bg-black/5 ${focusRing}`}
            onClick={() => {
              setDisembunyikan([]);
              setStatus("Semua langkah ditampilkan kembali.");
              statusRef.current?.focus();
            }}
            type="button"
          >
            Tampilkan lagi
          </button>
        </div>
      )}
    </section>
  );
}
