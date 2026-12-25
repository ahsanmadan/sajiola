"use client";

import { X } from "@phosphor-icons/react";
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
};

const langkah: Langkah[] = [
  {
    judul: "Tambahkan menu untuk dijual",
    keterangan:
      "Cukup nama menu, jumlah porsi, dan harga untuk mulai menerima pesanan. Lengkapi detailnya nanti.",
    ilustrasi: [
      {
        src: "/assets/beranda-cutouts/menu-piring-utama.png",
        posisi: "left-0 top-[5px] z-20 h-[130px] w-[130px]",
        gerak:
          "group-hover/card:-translate-x-1 group-hover/card:-translate-y-1 group-hover/card:rotate-[-3deg] group-hover/card:scale-[1.03]",
      },
      {
        src: "/assets/beranda-cutouts/menu-sayur-asem.png",
        posisi: "left-[119px] top-[45px] z-10 h-[76px] w-[76px]",
        gerak:
          "group-hover/card:translate-x-1 group-hover/card:translate-y-1 group-hover/card:rotate-[3deg] group-hover/card:scale-[1.04]",
      },
      {
        src: "/assets/beranda-cutouts/menu-sambal.png",
        posisi: "left-[171px] top-[76px] z-30 h-[54px] w-[54px]",
        gerak:
          "group-hover/card:translate-x-1 group-hover/card:-translate-y-1 group-hover/card:rotate-[-4deg] group-hover/card:scale-[1.05]",
      },
      {
        src: "/assets/beranda-cutouts/menu-es-teh.png",
        posisi: "left-[207px] top-0 z-20 h-[138px] w-[76px]",
        gerak:
          "group-hover/card:translate-x-1 group-hover/card:-translate-y-1 group-hover/card:rotate-[3deg] group-hover/card:scale-[1.03]",
      },
    ],
  },
  {
    judul: "Atur paket langganan",
    keterangan:
      "Tentukan pilihan paket dan jadwal pengantarannya supaya pelanggan bisa berlangganan.",
    ilustrasi: [
      {
        src: "/assets/beranda-cutouts/subscription-meal-box-stack.png",
        posisi: "left-[9px] top-[8px] z-20 h-[120px] w-[120px]",
        gerak:
          "group-hover/card:-translate-x-1 group-hover/card:-translate-y-1 group-hover/card:rotate-[-2deg] group-hover/card:scale-[1.03]",
      },
      {
        src: "/assets/beranda-cutouts/subscription-delivery-tote.png",
        posisi: "left-[159px] top-[5px] z-10 h-[124px] w-[124px]",
        gerak:
          "group-hover/card:translate-x-1 group-hover/card:translate-y-1 group-hover/card:rotate-[3deg] group-hover/card:scale-[1.03]",
      },
      {
        src: "/assets/beranda-cutouts/subscription-calendar.png",
        posisi: "left-[105px] top-[57px] z-30 h-[72px] w-[72px]",
        gerak:
          "group-hover/card:translate-x-1 group-hover/card:-translate-y-1 group-hover/card:rotate-[-3deg] group-hover/card:scale-[1.04]",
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
        src: "/assets/beranda-cutouts/event-chafing-dish.png",
        posisi: "left-[3px] top-[6px] z-20 h-[122px] w-[136px]",
        gerak:
          "group-hover/card:-translate-x-1 group-hover/card:-translate-y-1 group-hover/card:rotate-[-2deg] group-hover/card:scale-[1.03]",
      },
      {
        src: "/assets/beranda-cutouts/event-snack-platter.png",
        posisi: "left-[114px] top-[46px] z-10 h-[86px] w-[121px]",
        gerak:
          "group-hover/card:translate-x-1 group-hover/card:translate-y-1 group-hover/card:rotate-[3deg] group-hover/card:scale-[1.04]",
      },
      {
        src: "/assets/beranda-cutouts/event-serving-tongs.png",
        posisi: "left-[190px] top-[7px] z-30 h-[96px] w-[88px]",
        gerak:
          "group-hover/card:translate-x-1 group-hover/card:-translate-y-1 group-hover/card:rotate-[-3deg] group-hover/card:scale-[1.04]",
      },
    ],
    href: "/dashboard/pesanan/draf/baru",
  },
  {
    judul: "Kumpulkan data pelanggan",
    keterangan:
      "Simpan data pelanggan supaya pesanan dan langganan berikutnya lebih cepat dibuat.",
    ilustrasi: [
      {
        src: "/assets/beranda-cutouts/customer-phone-menu.png",
        posisi: "left-[31px] top-0 z-10 h-[140px] w-[104px]",
        gerak:
          "group-hover/card:-translate-x-1 group-hover/card:-translate-y-1 group-hover/card:rotate-[-3deg] group-hover/card:scale-[1.03]",
      },
      {
        src: "/assets/beranda-cutouts/customer-profile-cards.png",
        posisi: "left-[151px] top-[27px] z-20 h-[101px] w-[101px]",
        gerak:
          "group-hover/card:translate-x-1 group-hover/card:translate-y-1 group-hover/card:rotate-[3deg] group-hover/card:scale-[1.04]",
      },
    ],
  },
  {
    judul: "Pantau laporan usaha",
    keterangan: "Lihat pesanan, langganan, dan pendapatan dari satu halaman.",
    ilustrasi: [
      {
        src: "/assets/beranda-cutouts/report-tablet-chart.png",
        posisi: "left-[33px] top-0 z-10 h-[140px] w-[110px]",
        gerak:
          "group-hover/card:-translate-x-1 group-hover/card:-translate-y-1 group-hover/card:rotate-[-2deg] group-hover/card:scale-[1.03]",
      },
      {
        src: "/assets/beranda-cutouts/report-chart-papers.png",
        posisi: "left-[157px] top-[22px] z-20 h-[108px] w-[108px]",
        gerak:
          "group-hover/card:translate-x-1 group-hover/card:translate-y-1 group-hover/card:rotate-[3deg] group-hover/card:scale-[1.04]",
      },
    ],
  },
];

const gerakIlustrasi =
  "opacity-95 transition-[translate,rotate,scale,opacity] duration-[1100ms] [transition-timing-function:cubic-bezier(0.2,0.8,0,1)] group-hover/card:opacity-100 motion-reduce:transition-none";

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
