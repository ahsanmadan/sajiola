"use client";

import {
  ArrowsClockwise,
  BookOpen,
  ClockCounterClockwise,
  Code,
  CreditCard,
  Handshake,
  Keyboard,
  MagnifyingGlass,
  Package,
  Question,
  Storefront,
  Truck,
  UsersThree,
  X,
} from "@phosphor-icons/react";
import {
  Dialog as DialogUI,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@ui-sdk/react/dialog";
import { useState, type ComponentType } from "react";
import { Dialog } from "@/components/animate-ui/dialog";
import {
  Bagian,
  Baris,
  Catatan,
  gayaIsian,
  Kartu,
  Lencana,
  Pemisah,
  TombolPil,
} from "./potongan";
import { SubHalaman } from "./sub-halaman";

export type SubHalamanUmum =
  | "log-perubahan"
  | "pusat-bantuan"
  | "pekerjakan-mitra"
  | "log-aktivitas";

type BarisPintasan = { label: string; kunci: string[] };

const grupPintasan: {
  judul: string;
  baris: BarisPintasan[];
}[] = [
  {
    judul: "Pintasan umum",
    baris: [
      { label: "Bantuan keyboard", kunci: ["?"] },
      { label: "Fokuskan bilah filter", kunci: ["F"] },
      { label: "Buka Beranda", kunci: ["O", "H"] },
      { label: "Buka Pesanan", kunci: ["O", "P"] },
      { label: "Buka Langganan", kunci: ["O", "L"] },
      { label: "Buka Menu dan Porsi", kunci: ["O", "M"] },
      { label: "Profil Anda", kunci: ["M", "E"] },
      { label: "Keluar", kunci: ["B", "Y", "E"] },
    ],
  },
  {
    judul: "Menambahkan item ke usaha Anda",
    baris: [
      { label: "Tambahkan menu", kunci: ["A", "M"] },
      { label: "Tambahkan paket langganan", kunci: ["A", "L"] },
      { label: "Tambahkan paket acara", kunci: ["A", "E"] },
      { label: "Tambahkan pesanan", kunci: ["A", "O"] },
      { label: "Tambahkan pelanggan", kunci: ["A", "U"] },
      { label: "Tambahkan wilayah antar", kunci: ["A", "W"] },
      { label: "Tambahkan jadwal libur", kunci: ["A", "H"] },
      { label: "Tambahkan promo", kunci: ["A", "D"] },
    ],
  },
  {
    judul: "Menavigasi panel admin Anda",
    baris: [
      { label: "Buka Beranda", kunci: ["G", "H"] },
      { label: "Buka Pesanan", kunci: ["G", "O"] },
      { label: "Buka Pesanan: Draf", kunci: ["G", "O", "D"] },
      { label: "Buka Pesanan: Terjadwal", kunci: ["G", "O", "T"] },
      { label: "Buka Langganan", kunci: ["G", "L"] },
      { label: "Buka Langganan: Aktif", kunci: ["G", "L", "A"] },
      { label: "Buka Menu dan Porsi", kunci: ["G", "M"] },
      { label: "Buka Menu dan Porsi: Porsi harian", kunci: ["G", "M", "P"] },
      { label: "Buka Pelanggan", kunci: ["G", "C"] },
      { label: "Buka Laporan", kunci: ["G", "R"] },
      { label: "Buka Laporan: Pendapatan", kunci: ["G", "R", "P"] },
      { label: "Buka Pengaturan", kunci: ["G", "S"] },
    ],
  },
  {
    judul: "Menavigasi pengaturan",
    baris: [
      { label: "Buka Pengaturan: Umum", kunci: ["G", "S", "G"] },
      { label: "Buka Pengaturan: Pengguna", kunci: ["G", "S", "U"] },
      { label: "Buka Pengaturan: Pembayaran", kunci: ["G", "S", "P"] },
      { label: "Buka Pengaturan: Akun pelanggan", kunci: ["G", "S", "A"] },
      {
        label: "Buka Pengaturan: Pengiriman dan pengantaran",
        kunci: ["G", "S", "D"],
      },
      { label: "Buka Pengaturan: Lokasi", kunci: ["G", "S", "L"] },
      { label: "Buka Pengaturan: Notifikasi", kunci: ["G", "S", "N"] },
      { label: "Buka Pengaturan: Kebijakan", kunci: ["G", "S", "K"] },
    ],
  },
];

function GrupPintasan({
  judul,
  baris,
}: {
  judul: string;
  baris: BarisPintasan[];
}) {
  return (
    <div>
      <h3 className="text-[13px] leading-[22px] font-semibold text-[#101010]">
        {judul}
      </h3>
      <ul className="mt-0.5">
        {baris.map((item) => (
          <li
            className="flex items-center justify-between gap-3 py-1 even:bg-[#f7f7f7]"
            key={item.label}
          >
            <span className="min-w-0 text-[13px] leading-5 text-[#101010]">
              {item.label}
            </span>
            <span className="flex shrink-0 gap-1">
              {item.kunci.map((kunci, urutan) => (
                <kbd
                  className="grid size-7 min-w-7 place-items-center rounded-[4px] bg-[#f2f2f2] px-2 text-[14px] leading-none font-medium text-[#101010] uppercase"
                  key={`${kunci}-${urutan}`}
                >
                  {kunci}
                </kbd>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DialogPintasanKeyboard({ onTutup }: { onTutup: () => void }) {
  return (
    <DialogUI
      onOpenChange={(terbuka) => {
        if (!terbuka) onTutup();
      }}
      open
    >
      <DialogBackdrop className="fixed inset-0 z-50 bg-black/40" />
      <DialogContent
        className="z-50 flex max-h-[calc(100dvh-60px)] w-[min(980px,calc(100vw-2rem))] flex-col gap-0 overflow-hidden rounded-[20px] border-0 bg-white p-0 shadow-[0_16px_48px_rgba(0,0,0,0.24)] focus:outline-none"
        initialFocus="content"
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#e3e3e3] px-5 py-4">
          <DialogTitle className="text-[14px] leading-[22px] font-semibold text-[#101010]">
            Pintasan Keyboard
          </DialogTitle>
          <DialogClose
            aria-label="Tutup"
            className="grid size-7 shrink-0 place-items-center rounded-full text-[#4a4a4a] transition-colors hover:bg-[#f2f2f2] hover:text-[#101010] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]"
          >
            <X aria-hidden="true" size={16} />
          </DialogClose>
        </div>
        <div className="min-h-0 overflow-y-auto px-5 pt-1 pb-4">
          <div className="grid gap-5 md:grid-cols-3">
            <div className="flex flex-col gap-5">
              <GrupPintasan
                baris={grupPintasan[0].baris}
                judul={grupPintasan[0].judul}
              />
              <GrupPintasan
                baris={grupPintasan[1].baris}
                judul={grupPintasan[1].judul}
              />
            </div>
            <div>
              <GrupPintasan
                baris={grupPintasan[2].baris}
                judul={grupPintasan[2].judul}
              />
            </div>
            <div>
              <GrupPintasan
                baris={grupPintasan[3].baris}
                judul={grupPintasan[3].judul}
              />
            </div>
          </div>
        </div>
      </DialogContent>
    </DialogUI>
  );
}

export function SumberDaya({
  onBuka,
}: {
  onBuka: (halaman: SubHalamanUmum) => void;
}) {
  const [dialogPintasan, setDialogPintasan] = useState(false);

  return (
    <>
      <Bagian judul="Sumber Daya">
        <Kartu>
          <Baris
            ikon={ArrowsClockwise}
            judul="Log perubahan"
            onClick={() => onBuka("log-perubahan")}
            panah
          />
          <Pemisah />
          <Baris
            ikon={Question}
            judul="Pusat Bantuan Sajiola"
            onClick={() => onBuka("pusat-bantuan")}
            panah
          />
          <Pemisah />
          <Baris
            ikon={Code}
            judul="Pekerjakan Mitra Sajiola"
            onClick={() => onBuka("pekerjakan-mitra")}
            panah
          />
        </Kartu>
        <div className="mt-3">
          <Kartu>
            <Baris
              ikon={Keyboard}
              judul="Pintasan keyboard"
              onClick={() => setDialogPintasan(true)}
              panah
            />
            <Pemisah />
            <Baris
              ikon={ClockCounterClockwise}
              judul="Log aktivitas usaha"
              onClick={() => onBuka("log-aktivitas")}
              panah
            />
          </Kartu>
        </div>
      </Bagian>

      {dialogPintasan ? (
        <DialogPintasanKeyboard onTutup={() => setDialogPintasan(false)} />
      ) : null}
    </>
  );
}

const daftarPerubahan = [
  {
    tanggal: "18 Desember 2026",
    jenis: "Baru",
    judul: "Pengaturan usaha dengan delapan menu",
    isi: "Halaman Umum, Pengguna, Pembayaran, Akun pelanggan, Pengiriman dan pengantaran, Lokasi, Notifikasi, dan Kebijakan kini tersedia dengan kontrol khusus katering.",
  },
  {
    tanggal: "12 Desember 2026",
    jenis: "Baru",
    judul: "Dashboard dan navigasi usaha",
    isi: "Sidebar dashboard mengarah ke Beranda, Pesanan, Langganan, Menu dan Porsi, Pelanggan, Laporan, dan Pengaturan.",
  },
  {
    tanggal: "5 Desember 2026",
    jenis: "Perbaikan",
    judul: "Komponen pilihan dan dialog yang seragam",
    isi: "Semua bidang pilih memakai Animate UI, sedangkan menu dan dialog memakai ui-sdk agar perilaku keyboard dan fokus konsisten.",
  },
  {
    tanggal: "28 November 2026",
    jenis: "Baru",
    judul: "Landing page Sajiola",
    isi: "Halaman depan Sajiola memperkenalkan alur pemesanan katering langganan dan katering acara.",
  },
];

export function HalamanLogPerubahan({
  onKembali,
}: {
  onKembali: () => void;
}) {
  return (
    <SubHalaman
      induk="Umum"
      judul="Log perubahan"
      keterangan="Pembaruan fitur dan perbaikan Sajiola untuk usaha katering"
      onKembali={onKembali}
    >
      <div className="grid gap-3">
        {daftarPerubahan.map((item) => (
          <Kartu key={item.judul}>
            <article className="p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[12px] leading-[18px] text-[#4a4a4a]">
                  {item.tanggal}
                </span>
                <Lencana hijau={item.jenis === "Baru"}>{item.jenis}</Lencana>
              </div>
              <h2 className="mt-2 text-[15px] leading-5 font-semibold text-[#101010]">
                {item.judul}
              </h2>
              <p className="mt-1 text-[13px] leading-5 text-[#4a4a4a]">
                {item.isi}
              </p>
            </article>
          </Kartu>
        ))}
      </div>
      <Catatan className="mt-3">
        Catatan perubahan di atas masih berupa contoh statis. Riwayat rilis
        resmi belum dikelola dari sistem (TBD).
      </Catatan>
    </SubHalaman>
  );
}

const topikBantuan: {
  judul: string;
  ikon: ComponentType<{ className?: string; size?: number }>;
  ringkasan: string;
  isi: string;
}[] = [
  {
    judul: "Mengelola profil usaha",
    ikon: Storefront,
    ringkasan: "Atur nama usaha, halaman publik, dan wilayah layanan.",
    isi: "Buka Pengaturan lalu pilih Umum. Di bagian Profil dan halaman usaha, gunakan tombol Ubah untuk mengganti slug halaman publik dan tombol Atur untuk menentukan wilayah layanan. Ringkasan perubahan langsung tampil di halaman Umum.",
  },
  {
    judul: "Mengatur Katering Langganan",
    ikon: ArrowsClockwise,
    ringkasan: "Atur status layanan dan kapasitas pesanan langganan.",
    isi: "Buka Pengaturan lalu pilih Umum. Di bagian Layanan, ubah status Katering Langganan menjadi Aktif agar pesanan baru dapat masuk. Atur juga cutoff pemesanan, mode kapasitas, dan besar kuota di bagian Pengaturan default.",
  },
  {
    judul: "Mengatur Katering Acara",
    ikon: Package,
    ringkasan: "Siapkan layanan pesanan acara dan kapasitasnya.",
    isi: "Buka Pengaturan lalu pilih Umum. Di bagian Layanan, atur status Katering Acara. Kapasitas Katering Acara berbagi kuota yang sama dengan Katering Langganan sehingga besar kuota perlu disesuaikan.",
  },
  {
    judul: "Pengiriman dan pengantaran",
    ikon: Truck,
    ringkasan: "Atur zona, kurir internal, dan jadwal pengantaran.",
    isi: "Buka Pengaturan lalu pilih Pengiriman dan pengantaran. Tambahkan zona pengantaran, atur kurir internal atau kurir eksternal, dan lengkapi dokumen pengiriman yang dipakai tim dapur.",
  },
  {
    judul: "Pembayaran dan pengembalian dana",
    ikon: CreditCard,
    ringkasan: "Kelola kanal pembayaran dan aturan pembatalan.",
    isi: "Buka Pengaturan lalu pilih Pembayaran untuk mengatur kanal pembayaran dan verifikasi pembayaran. Aturan pengembalian dana dan pembatalan diatur di halaman Kebijakan.",
  },
  {
    judul: "Akun pelanggan",
    ikon: UsersThree,
    ringkasan: "Atur pendaftaran dan akses akun pelanggan.",
    isi: "Buka Pengaturan lalu pilih Akun pelanggan untuk mengatur cara pelanggan masuk dan data yang diminta saat pendaftaran. Pengaturan notifikasi pelanggan tersedia di halaman Notifikasi.",
  },
];

export function HalamanPusatBantuan({
  onKembali,
}: {
  onKembali: () => void;
}) {
  const [cari, setCari] = useState("");
  const [topikTerpilih, setTopikTerpilih] = useState<
    (typeof topikBantuan)[number] | null
  >(null);
  const kataCari = cari.trim().toLowerCase();
  const topikTampil = kataCari
    ? topikBantuan.filter((topik) =>
        `${topik.judul} ${topik.ringkasan} ${topik.isi}`
          .toLowerCase()
          .includes(kataCari),
      )
    : topikBantuan;

  return (
    <SubHalaman
      induk="Umum"
      judul="Pusat Bantuan Sajiola"
      keterangan="Panduan singkat memakai Sajiola untuk usaha katering"
      onKembali={onKembali}
    >
      <div className="relative">
        <MagnifyingGlass
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#4a4a4a]"
          size={16}
        />
        <input
          aria-label="Cari topik bantuan"
          className={`${gayaIsian} pl-9`}
          onChange={(e) => setCari(e.target.value)}
          placeholder="Cari topik bantuan"
          type="search"
          value={cari}
        />
      </div>

      <Bagian judul="Telusuri berdasarkan topik">
        {topikTampil.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {topikTampil.map((topik) => {
              const Ikon = topik.ikon;
              return (
                <button
                  className="rounded-[20px] border border-[#e3e3e3] bg-white p-4 text-left transition-colors hover:bg-[#fafafa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]"
                  key={topik.judul}
                  onClick={() => setTopikTerpilih(topik)}
                  type="button"
                >
                  <Ikon
                    aria-hidden="true"
                    className="shrink-0 text-[#4a4a4a]"
                    size={20}
                  />
                  <span className="mt-2 block text-[13px] leading-5 font-medium text-[#101010]">
                    {topik.judul}
                  </span>
                  <span className="mt-0.5 block text-[13px] leading-5 text-[#4a4a4a]">
                    {topik.ringkasan}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <Kartu>
            <p className="px-4 py-6 text-center text-[13px] leading-5 text-[#4a4a4a]">
              Tidak ada topik yang cocok dengan pencarian.
            </p>
          </Kartu>
        )}
      </Bagian>
      <Catatan className="mt-3">
        Panduan lengkap dan pencarian di seluruh artikel belum tersedia (TBD).
      </Catatan>

      {topikTerpilih ? (
        <Dialog
          buka
          judul={topikTerpilih.judul}
          onTutup={() => setTopikTerpilih(null)}
          footer={
            <TombolPil gelap onClick={() => setTopikTerpilih(null)}>
              Tutup
            </TombolPil>
          }
        >
          <p className="text-[13px] leading-5 text-[#4a4a4a]">
            {topikTerpilih.isi}
          </p>
        </Dialog>
      ) : null}
    </SubHalaman>
  );
}

const layananMitra: {
  judul: string;
  ikon: ComponentType<{ className?: string; size?: number }>;
  isi: string;
}[] = [
  {
    judul: "Penyiapan menu dan paket",
    ikon: BookOpen,
    isi: "Bantu susun menu harian, paket langganan, dan paket acara.",
  },
  {
    judul: "Migrasi data usaha",
    ikon: ArrowsClockwise,
    isi: "Bantu pindahkan daftar pelanggan, menu, dan jadwal dari catatan lama.",
  },
  {
    judul: "Pelatihan tim dapur dan pengantaran",
    ikon: Handshake,
    isi: "Bantu tim memahami alur pesanan, kapasitas, dan pengantaran.",
  },
];

export function HalamanPekerjakanMitra({
  onKembali,
}: {
  onKembali: () => void;
}) {
  return (
    <SubHalaman
      induk="Umum"
      judul="Pekerjakan Mitra Sajiola"
      keterangan="Temukan bantuan untuk menyiapkan dan memindahkan usaha katering ke Sajiola"
      onKembali={onKembali}
    >
      <Kartu>
        <p className="p-4 text-[13px] leading-5 text-[#4a4a4a]">
          Butuh bantuan untuk menyiapkan usaha katering di Sajiola? Mitra dapat
          membantu menyiapkan menu, memindahkan data, dan melatih tim.
        </p>
      </Kartu>

      <Bagian judul="Layanan yang dapat dibantu mitra">
        <div className="grid gap-3 sm:grid-cols-3">
          {layananMitra.map((layanan) => {
            const Ikon = layanan.ikon;
            return (
              <Kartu key={layanan.judul}>
                <div className="p-4">
                  <Ikon
                    aria-hidden="true"
                    className="shrink-0 text-[#4a4a4a]"
                    size={20}
                  />
                  <h3 className="mt-2 text-[13px] leading-5 font-medium text-[#101010]">
                    {layanan.judul}
                  </h3>
                  <p className="mt-0.5 text-[13px] leading-5 text-[#4a4a4a]">
                    {layanan.isi}
                  </p>
                </div>
              </Kartu>
            );
          })}
        </div>
      </Bagian>

      <Catatan className="mt-3">
        Daftar mitra resmi, pendaftaran mitra, dan kontak mitra belum tersedia
        (TBD).
      </Catatan>
    </SubHalaman>
  );
}
