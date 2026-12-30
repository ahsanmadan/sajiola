"use client";

import {
  AddressBook,
  AppWindow,
  ArticleNyTimes,
  ArrowsHorizontal,
  CaretRight,
  CheckCircle,
  Columns,
  CursorClick,
  DotsSixVertical,
  Eye,
  EyeSlash,
  ForkKnife,
  Image,
  type Icon,
  ListChecks,
  ListNumbers,
  Lock,
  MapPin,
  Megaphone,
  NumberCircleOne,
  Paragraph,
  Plus,
  Question,
  SquaresFour,
  TextAlignLeft,
  TextH,
  Textbox,
} from "@phosphor-icons/react";
import { motion, Reorder, useDragControls } from "motion/react";
import { useState, type ReactNode } from "react";
import {
  definisiBagian,
  definisiBlok,
  type Bagian,
  type Blok,
  type Halaman,
  type JenisBagian,
  type JenisBlok,
  type JenisTetap,
} from "@/app/_pelanggan/halaman";
import { fokus, TombolIkon } from "./potongan";

interface AksiDaftar {
  pilihan: string | null;
  onPilih: (id: string) => void;
  onSembunyi: (id: string) => void;
  onUrutkan: (ids: string[], idBagian?: string) => void;
  onSelesaiGeser: () => void;
  onGeser: (id: string, arah: -1 | 1) => void;
  onTambahBlok: (idBagian: string, jenis: JenisBlok) => void;
}

/** Ikon tiap bagian dan blok, supaya daftar mudah dipindai. */
const ikon: Record<JenisBagian | JenisTetap | JenisBlok, Icon> = {
  pengumuman: Megaphone,
  kepala: AppWindow,
  spanduk: Image,
  layanan: Columns,
  menu: ForkKnife,
  kategori: SquaresFour,
  keunggulan: ListChecks,
  cara: ListNumbers,
  foto: ArticleNyTimes,
  berjalan: ArrowsHorizontal,
  wilayah: MapPin,
  judul: TextH,
  teks: TextAlignLeft,
  tombol: CursorClick,
  poin: CheckCircle,
  langkah: NumberCircleOne,
  paragraf: Paragraph,
  tulisan: Textbox,
  tanya: Question,
  kontak: AddressBook,
};

/** Cincin fokus di atas latar biru baris terpilih. */
const fokusTerang =
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white";

const namaBlok = (b: Blok) => (b.atur.judul ?? b.atur.teks ?? "").trim();
const namaBagian = (b: Bagian) =>
  (b.atur.judul ?? b.atur.nama ?? b.atur.teks ?? "").trim() ||
  b.blok.map(namaBlok).find(Boolean) ||
  "";

/** Satu baris di daftar: pegangan geser, ikon, nama, dan tombol tampilkan. */
function Baris({
  id,
  label,
  Ikon,
  isi,
  sembunyi,
  bisaSembunyi,
  depan,
  pegangan,
  aksi,
}: {
  id: string;
  label: string;
  Ikon: Icon;
  isi: string;
  sembunyi: boolean;
  bisaSembunyi: boolean;
  /** Tombol buka tutup blok, atau ruang kosongnya. */
  depan?: ReactNode;
  pegangan: ReactNode;
  aksi: AksiDaftar;
}) {
  const aktif = aksi.pilihan === id;
  const tulisan = aktif
    ? sembunyi
      ? "text-white/80"
      : "text-white"
    : sembunyi
      ? "text-[#6b6b6b]"
      : "text-[#101010]";
  return (
    <div
      className={`group flex items-center rounded-lg pr-1 ${aktif ? "bg-[#1f5e9e]" : "hover:bg-[#f3f3f3]"}`}
    >
      {pegangan}
      {depan}
      <button
        aria-current={aktif ? "true" : undefined}
        className={`flex min-h-9 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md px-1 py-1 text-left max-lg:min-h-11 ${aktif ? fokusTerang : fokus} ${tulisan}`}
        onClick={() => aksi.onPilih(id)}
        type="button"
      >
        <Ikon
          aria-hidden="true"
          className={`shrink-0 ${aktif ? "text-white" : "text-[#4a4a4a]"}`}
          size={16}
        />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="w-full truncate text-[13px] leading-4 font-medium">
            {label}
          </span>
          {isi ? (
            <span
              className={`w-full truncate text-[12px] leading-4 ${aktif ? "text-white/90" : "text-[#5c5c5c]"}`}
            >
              {isi}
            </span>
          ) : null}
        </span>
      </button>
      {bisaSembunyi ? (
        <TombolIkon
          aria-pressed={sembunyi}
          className={
            sembunyi || aktif
              ? ""
              : "lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100"
          }
          gelap={aktif}
          label={`Sembunyikan ${label}`}
          onClick={() => aksi.onSembunyi(id)}
        >
          {sembunyi ? (
            <EyeSlash aria-hidden="true" size={16} />
          ) : (
            <Eye aria-hidden="true" size={16} />
          )}
        </TombolIkon>
      ) : null}
    </div>
  );
}

const gayaPegangan = (aktif: boolean) =>
  `grid h-9 w-7 shrink-0 place-items-center rounded-md max-lg:h-11 max-lg:w-9 ${aktif ? "text-white" : "text-[#6b6b6b]"}`;

/** Baris yang bisa digeser dengan tetikus, jari, atau tombol panah. */
function BisaGeser({
  id,
  label,
  aksi,
  children,
}: {
  id: string;
  label: string;
  aksi: AksiDaftar;
  children: (pegangan: ReactNode) => ReactNode;
}) {
  const kendali = useDragControls();
  const aktif = aksi.pilihan === id;
  return (
    <Reorder.Item
      as="li"
      className="relative list-none bg-white"
      dragControls={kendali}
      dragListener={false}
      onDragEnd={aksi.onSelesaiGeser}
      // Keyboard memakai pegangan di dalamnya, jadi barisnya tidak ikut Tab.
      tabIndex={-1}
      value={id}
      whileDrag={{
        zIndex: 10,
        boxShadow: "0 6px 20px rgba(0,0,0,0.18)",
        borderRadius: 10,
      }}
    >
      {children(
        <button
          aria-label={`Geser ${label}. Tekan panah atas atau panah bawah.`}
          className={`${gayaPegangan(aktif)} cursor-grab touch-none active:cursor-grabbing ${aktif ? fokusTerang : `${fokus} hover:text-[#101010]`}`}
          onKeyDown={(e) => {
            if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
            e.preventDefault();
            aksi.onGeser(id, e.key === "ArrowUp" ? -1 : 1);
          }}
          onPointerDown={(e) => kendali.start(e)}
          type="button"
        >
          <DotsSixVertical aria-hidden="true" size={16} weight="bold" />
        </button>,
      )}
    </Reorder.Item>
  );
}

const Terkunci = ({ aktif = false }: { aktif?: boolean }) => (
  <span className={gayaPegangan(aktif)} title="Tidak bisa digeser">
    <Lock aria-hidden="true" size={13} />
  </span>
);

function IsiBagian({
  bagian,
  pegangan,
  aksi,
}: {
  bagian: Bagian;
  pegangan: ReactNode;
  aksi: AksiDaftar;
}) {
  const def = definisiBagian[bagian.jenis];
  const aktif = aksi.pilihan === bagian.id;
  const terpilih =
    aktif || bagian.blok.some((b) => b.id === aksi.pilihan);
  const [buka, setBuka] = useState<boolean | null>(null);
  const terbuka = buka ?? terpilih;
  const aturan = def.blok;
  const nama = namaBagian(bagian);

  return (
    <>
      <Baris
        aksi={aksi}
        bisaSembunyi={!def.wajib}
        depan={
          aturan ? (
            <button
              aria-expanded={terbuka}
              aria-label={`Blok di ${def.label}`}
              className={`grid h-9 w-6 shrink-0 cursor-pointer place-items-center rounded-md max-lg:h-11 max-lg:w-9 ${aktif ? `text-white ${fokusTerang}` : `text-[#4a4a4a] hover:text-[#101010] ${fokus}`}`}
              onClick={() => setBuka(!terbuka)}
              type="button"
            >
              <CaretRight
                aria-hidden="true"
                className={`transition-transform motion-reduce:transition-none ${terbuka ? "rotate-90" : ""}`}
                size={12}
                weight="bold"
              />
            </button>
          ) : (
            <span className="w-6 shrink-0 max-lg:w-9" />
          )
        }
        id={bagian.id}
        Ikon={ikon[bagian.jenis]}
        isi={nama === def.label ? "" : nama}
        label={def.label}
        pegangan={pegangan}
        sembunyi={bagian.sembunyi}
      />
      {aturan && terbuka ? (
        <div className="pb-1 pl-7">
          <Reorder.Group
            as="ul"
            axis="y"
            className="m-0 p-0"
            onReorder={(ids: string[]) => aksi.onUrutkan(ids, bagian.id)}
            values={bagian.blok.map((b) => b.id)}
          >
            {bagian.blok.map((b) => {
              const label = definisiBlok[b.jenis].label;
              return (
                <BisaGeser aksi={aksi} id={b.id} key={b.id} label={label}>
                  {(peganganBlok) => (
                    <Baris
                      aksi={aksi}
                      bisaSembunyi
                      id={b.id}
                      Ikon={ikon[b.jenis]}
                      isi={namaBlok(b)}
                      label={label}
                      pegangan={peganganBlok}
                      sembunyi={b.sembunyi}
                    />
                  )}
                </BisaGeser>
              );
            })}
          </Reorder.Group>
          {bagian.blok.length < aturan.maks ? (
            <div className="flex flex-wrap gap-1 pt-1 pl-1">
              {aturan.jenis.map((j) => (
                <button
                  className={`inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-[12px] font-medium text-[#1f5e9e] hover:bg-[#e3eefb] max-lg:min-h-11 ${fokus}`}
                  key={j}
                  onClick={() => aksi.onTambahBlok(bagian.id, j)}
                  type="button"
                >
                  <Plus aria-hidden="true" size={12} weight="bold" />
                  {definisiBlok[j].label}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </>
  );
}

const JudulKelompok = ({ children }: { children: ReactNode }) => (
  <h2 className="px-2 pt-4 pb-1.5 text-[12px] leading-4 font-semibold text-[#5c5c5c]">
    {children}
  </h2>
);

export function DaftarBagian({
  halaman,
  onTambah,
  ...aksi
}: AksiDaftar & { halaman: Halaman; onTambah: () => void }) {
  return (
    <motion.div
      className="min-h-0 flex-1 overflow-y-auto px-2 pb-6"
      layoutScroll
    >
      {halaman.tambahan ? null : (
        <>
          <JudulKelompok>Bagian atas</JudulKelompok>
          {[halaman.pengumuman, halaman.kepala].map((b) => (
            <IsiBagian
              aksi={aksi}
              bagian={b}
              key={b.id}
              pegangan={<Terkunci aktif={aksi.pilihan === b.id} />}
            />
          ))}
        </>
      )}
      <JudulKelompok>Isi halaman</JudulKelompok>
      <Reorder.Group
        as="ul"
        axis="y"
        className="m-0 p-0"
        onReorder={(ids: string[]) => aksi.onUrutkan(ids)}
        values={halaman.bagian.map((b) => b.id)}
      >
        {halaman.bagian.map((b) => (
          <BisaGeser
            aksi={aksi}
            id={b.id}
            key={b.id}
            label={definisiBagian[b.jenis].label}
          >
            {(pegangan) => (
              <IsiBagian aksi={aksi} bagian={b} pegangan={pegangan} />
            )}
          </BisaGeser>
        ))}
      </Reorder.Group>
      <button
        className={`mt-1 flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-lg px-2 text-[13px] font-semibold text-[#1f5e9e] hover:bg-[#e3eefb] max-lg:min-h-11 ${fokus}`}
        onClick={onTambah}
        type="button"
      >
        <Plus aria-hidden="true" size={14} weight="bold" />
        Tambah bagian
      </button>
      {halaman.tambahan ? (
        <p className="px-2 pt-4 text-[12px] leading-4 text-[#5c5c5c]">
          Nama toko, pengumuman, warna, dan huruf mengikuti beranda toko yang
          sudah terbit.
        </p>
      ) : null}
      <JudulKelompok>Bagian bawah</JudulKelompok>
      <p className="flex min-h-9 items-center gap-1 px-1 text-[13px] text-[#4a4a4a]">
        <Terkunci />
        Kaki halaman Sajiola
      </p>
    </motion.div>
  );
}
