"use client";

import { Dialog } from "@base-ui/react/dialog";
import {
  Add01Icon,
  Cancel01Icon,
  GridViewIcon,
  ImageAdd02Icon,
  LeftToRightListBulletIcon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion, Reorder, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { muatPustaka, simpanKePustaka } from "../../_pelanggan/gambar";
import { gayaTombolIkon, gayaTombolLain, gayaTombolUtama } from "../components/bagian-formulir";
import { DashboardSelect } from "../components/dashboard-select";
import { Tulang } from "../components/rangka";
import type { MenuImage, MenuRecord } from "./menu-catalog";
import { maxPhotos, readPhotos } from "./menu-photos";
import {
  gabungFoto,
  saringFoto,
  type BerkasFoto,
  type FotoPustaka,
  type UrutanFoto,
} from "./pustaka-foto";

const gayaFokus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const makanan = ["burger", "boba", "ayam-goreng", "donat"].map((n) => `/assets/menu-demo/${n}.png`);

/** Lembar untuk memilih foto yang sudah ada atau mengunggah yang baru. */
export function PilihFoto({
  buka,
  foto,
  menus,
  onTutup,
  onSelesai,
}: {
  buka: boolean;
  /** Foto yang sudah terpasang di formulir. */
  foto: MenuImage[];
  menus: MenuRecord[];
  onTutup: () => void;
  onSelesai: (foto: MenuImage[]) => void;
}) {
  const popup = useRef<HTMLDivElement>(null);
  return (
    <Dialog.Root onOpenChange={(terbuka) => !terbuka && onTutup()} open={buka}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40 transition-opacity duration-200 starting:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup
          className="fixed inset-x-0 top-3 bottom-0 z-50 mx-auto flex max-w-[1180px] flex-col overflow-hidden rounded-t-[26px] bg-white text-ink shadow-[0_24px_80px_rgba(0,0,0,0.24)] outline-none transition-[translate,scale,opacity] duration-[320ms] ease-[cubic-bezier(0.22,1,0.36,1)] starting:translate-y-10 starting:scale-[0.98] starting:opacity-0 data-ending-style:translate-y-6 data-ending-style:opacity-0 data-ending-style:duration-150 motion-reduce:transition-none md:inset-6 md:rounded-[26px]"
          initialFocus={() =>
            // Di ponsel, fokus ke pencarian langsung memunculkan papan ketik.
            window.matchMedia("(min-width: 768px) and (pointer: fine)").matches
              ? (popup.current?.querySelector<HTMLElement>("input[type=search]") ?? popup.current)
              : popup.current
          }
          ref={popup}
        >
          <IsiPilihFoto foto={foto} menus={menus} onSelesai={onSelesai} onTutup={onTutup} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function IsiPilihFoto({
  foto,
  menus,
  onTutup,
  onSelesai,
}: {
  foto: MenuImage[];
  menus: MenuRecord[];
  onTutup: () => void;
  onSelesai: (foto: MenuImage[]) => void;
}) {
  const [dipilih, setDipilih] = useState(foto);
  const [berkas, setBerkas] = useState<BerkasFoto[] | null>(null);
  const [sibuk, setSibuk] = useState(0);
  const [galat, setGalat] = useState("");
  const [cari, setCari] = useState("");
  const [urutan, setUrutan] = useState<UrutanFoto>("baru");
  const [daftar, setDaftar] = useState(false);
  const [seret, setSeret] = useState(false);
  const unggahRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let batal = false;
    muatPustaka().then(
      (isi) => !batal && setBerkas(isi),
      // Tanpa pustaka pun, foto di menu dan unggahan baru tetap bisa dipilih.
      () => !batal && setBerkas([]),
    );
    return () => {
      batal = true;
    };
  }, []);

  const semua = gabungFoto(berkas ?? [], menus, foto);
  const tampil = saringFoto(semua, cari, urutan);
  const kosong = berkas !== null && semua.length === 0 && sibuk === 0;
  const penuh = dipilih.length >= maxPhotos;

  async function unggah(files: File[]) {
    if (files.length === 0) return;
    setGalat("");
    setCari("");
    setSibuk((n) => n + files.length);
    const { photos, error } = await readPhotos(files);
    setSibuk((n) => n - files.length);
    const kini = Date.now();
    const baru = photos.map((p, i) => ({ src: p.src, nama: p.name, dibuat: kini + i }));
    setBerkas((b) => [...baru, ...(b ?? [])]);
    setDipilih((d) =>
      [...d, ...photos.filter((p) => !d.some((x) => x.src === p.src))].slice(0, maxPhotos),
    );
    setGalat(error);
    try {
      await simpanKePustaka(baru);
    } catch {
      setGalat("Penyimpanan browser penuh. Foto ini hanya bisa dipakai untuk menu ini.");
    }
  }

  function tekan(f: FotoPustaka) {
    setDipilih((d) =>
      d.some((x) => x.src === f.src)
        ? d.filter((x) => x.src !== f.src)
        : d.length < maxPhotos
          ? [...d, { src: f.src, name: f.nama, alt: "" }]
          : d,
    );
  }

  return (
    <div
      className="relative flex min-h-0 flex-1 flex-col"
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setSeret(false);
      }}
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        setSeret(true);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setSeret(false);
        void unggah([...event.dataTransfer.files]);
      }}
      onPaste={(event) => {
        if (event.clipboardData.files.length === 0) return;
        event.preventDefault();
        void unggah([...event.clipboardData.files]);
      }}
    >
      <div className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-3 px-4 pt-4 pb-3 md:px-6 md:pt-5">
        <Dialog.Title className="mr-auto text-[17px] leading-6 font-semibold">Pilih foto</Dialog.Title>
        {kosong ? null : (
          <div className="order-last flex w-full items-center gap-2 md:order-none md:w-auto">
            <label className="relative min-w-0 flex-1 md:w-[300px] md:flex-none">
              <span className="sr-only">Cari foto</span>
              <HugeiconsIcon
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
                icon={Search01Icon}
                size={16}
                strokeWidth={1.5}
              />
              <input
                autoComplete="off"
                className={`h-9 w-full rounded-full border border-[#d8d8d8] bg-white pr-3 pl-9 text-sm text-ink placeholder:text-[#6d746f] max-md:h-10 max-md:text-base [&::-webkit-search-cancel-button]:cursor-pointer ${gayaFokus}`}
                onChange={(event) => setCari(event.target.value)}
                placeholder="Cari foto"
                type="search"
                value={cari}
              />
            </label>
            <DashboardSelect
              alignItemWithTrigger={false}
              className="w-[112px] shrink-0"
              height={36}
              id="urutan-foto"
              label="Urutkan foto"
              onChange={(nilai) => setUrutan(nilai as UrutanFoto)}
              options={[
                { value: "baru", label: "Terbaru" },
                { value: "lama", label: "Terlama" },
                { value: "nama", label: "Nama" },
              ]}
              value={urutan}
            />
            <button
              aria-label={daftar ? "Tampilkan sebagai galeri" : "Tampilkan sebagai daftar"}
              className={`${gayaTombolIkon} size-9! max-md:size-10!`}
              onClick={() => setDaftar(!daftar)}
              type="button"
            >
              <HugeiconsIcon
                aria-hidden="true"
                icon={daftar ? GridViewIcon : LeftToRightListBulletIcon}
                size={18}
                strokeWidth={1.5}
              />
            </button>
          </div>
        )}
        <Dialog.Close aria-label="Tutup" className={`${gayaTombolIkon} size-9! max-md:size-10!`}>
          <HugeiconsIcon aria-hidden="true" icon={Cancel01Icon} size={18} strokeWidth={1.5} />
        </Dialog.Close>
      </div>

      {galat ? (
        <p className="shrink-0 px-4 pb-2 text-[13px] leading-5 text-[#a33535] md:px-6" role="alert">
          {galat}
        </p>
      ) : null}

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 pt-1 pb-5 md:px-6">
        {kosong ? (
          <AjakanUnggah onUnggah={() => unggahRef.current?.click()} />
        ) : daftar ? (
          <ul aria-label="Foto" className="m-0 list-none p-0">
            {tampil.map((f) => (
              <BarisFoto
                foto={f}
                key={f.src}
                mati={penuh}
                nomor={dipilih.findIndex((x) => x.src === f.src) + 1}
                onTekan={() => tekan(f)}
              />
            ))}
          </ul>
        ) : (
          <ul
            aria-label="Foto"
            className="m-0 flex list-none flex-wrap items-start gap-2 p-0 [--baris:104px] md:gap-3 md:[--baris:168px]"
          >
            {cari ? null : (
              <li className="min-h-0 min-w-0" style={bentuk(1)}>
                <button
                  className={`group/unggah grid size-full cursor-pointer place-content-center justify-items-center gap-2 rounded-[18px] border-[1.5px] border-dashed border-[#b9c8bc] bg-[#f4f8ef] text-[13px] font-medium text-accent transition-colors hover:border-accent hover:bg-[#eaf3df] motion-reduce:transition-none ${gayaFokus}`}
                  onClick={() => unggahRef.current?.click()}
                  type="button"
                >
                  <HugeiconsIcon
                    aria-hidden="true"
                    className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/unggah:-translate-y-1 motion-reduce:transition-none"
                    icon={ImageAdd02Icon}
                    size={26}
                    strokeWidth={1.5}
                  />
                  Unggah
                </button>
              </li>
            )}
            {Array.from({ length: berkas === null ? 5 : sibuk }, (_, i) => (
              <li aria-hidden="true" key={`tulang-${i}`} style={bentuk(i % 2 ? 1.4 : 1)}>
                <Tulang className="size-full rounded-[18px]" />
              </li>
            ))}
            {berkas === null
              ? null
              : tampil.map((f) => (
                  <UbinFoto
                    foto={f}
                    key={f.src}
                    mati={penuh}
                    nomor={dipilih.findIndex((x) => x.src === f.src) + 1}
                    onTekan={() => tekan(f)}
                  />
                ))}
            {/* Menahan baris terakhir supaya fotonya tidak melebar memenuhi baris. */}
            <li aria-hidden="true" className="h-0 grow-[9999]" />
          </ul>
        )}
        {cari && tampil.length === 0 ? (
          <p className="m-auto py-12 text-center text-[13px] text-muted">
            Tidak ada foto bernama &ldquo;{cari}&rdquo;.
          </p>
        ) : null}
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-3 border-t border-line px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-6">
        <BakiFoto dipilih={dipilih} onUbah={setDipilih} />
        <div className="ml-auto flex gap-2 max-md:w-full max-md:*:flex-1">
          <button className={gayaTombolLain} onClick={onTutup} type="button">
            Batal
          </button>
          <button
            className={gayaTombolUtama}
            disabled={sibuk > 0}
            onClick={() => onSelesai(dipilih)}
            type="button"
          >
            Selesai
          </button>
        </div>
      </div>

      <AnimatePresence>
        {seret ? (
          <motion.div
            animate={{ opacity: 1 }}
            className="pointer-events-none absolute inset-2 z-20 grid place-content-center justify-items-center gap-5 rounded-[20px] border-2 border-dashed border-accent bg-[#f1f8e6]/95"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
          >
            <Makanan />
            <p className="text-lg font-semibold text-accent">Lepaskan di sini</p>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <input
        accept="image/png,image/jpeg,image/webp"
        aria-label="Unggah foto"
        className="hidden"
        multiple
        onChange={(event) => {
          void unggah([...(event.currentTarget.files ?? [])]);
          // Supaya berkas yang sama bisa dipilih lagi.
          event.currentTarget.value = "";
        }}
        ref={unggahRef}
        type="file"
      />
      <p className="sr-only" role="status">
        {sibuk > 0 ? `Mengunggah ${sibuk} foto` : `${dipilih.length} dari ${maxPhotos} foto dipilih`}
      </p>
    </div>
  );
}

/** Lebarnya sebanding dengan bentuk foto, jadi semua foto di satu baris sama tinggi. */
const bentuk = (rasio: number): CSSProperties => ({
  aspectRatio: rasio,
  flex: `${rasio} 1 calc(${rasio} * var(--baris))`,
  maxWidth: `calc(${rasio} * var(--baris) * 1.6)`,
});

const gerakNomor = { type: "spring", stiffness: 560, damping: 26 } as const;

function Nomor({ nomor }: { nomor: number }) {
  const diam = useReducedMotion();
  return (
    <span
      className={`grid size-6 shrink-0 place-items-center rounded-full transition-[background-color,opacity] duration-150 motion-reduce:transition-none ${
        nomor
          ? ""
          : "border-[1.5px] border-white bg-black/20 shadow-[0_0_0_1px_rgba(0,0,0,0.12)] md:opacity-0 md:group-hover/foto:opacity-100 md:group-focus-visible/foto:opacity-100"
      }`}
    >
      <AnimatePresence initial={false}>
        {nomor ? (
          <motion.span
            animate={{ scale: 1 }}
            className="col-start-1 row-start-1 grid size-6 place-items-center rounded-full bg-accent text-xs font-semibold text-white tabular-nums shadow-[0_2px_6px_rgba(0,0,0,0.2)]"
            exit={{ scale: 0 }}
            initial={{ scale: diam ? 1 : 0.3 }}
            transition={diam ? { duration: 0 } : gerakNomor}
          >
            {nomor}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </span>
  );
}

type PropsFoto = { foto: FotoPustaka; nomor: number; mati: boolean; onTekan: () => void };

function UbinFoto({ foto, nomor, mati, onTekan }: PropsFoto) {
  const [rasio, setRasio] = useState(1);
  return (
    <li className="min-h-0 min-w-0" style={bentuk(rasio)}>
      <button
        aria-label={`${foto.nama}${nomor ? `, pilihan ke-${nomor}` : ""}`}
        aria-pressed={nomor > 0}
        className={`group/foto relative block size-full cursor-pointer overflow-hidden rounded-[18px] p-0 transition-[background-color,opacity] duration-200 disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none ${
          nomor ? "bg-[#dcebc9]" : "bg-[#f4f5f3]"
        } ${gayaFokus}`}
        disabled={mati && !nomor}
        onClick={onTekan}
        type="button"
      >
        <span
          className={`absolute inset-0 overflow-hidden transition-[inset,border-radius] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            nomor ? "inset-2 rounded-[12px]" : "rounded-[18px]"
          }`}
        >
          <Image
            alt=""
            className="size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/foto:scale-[1.03] motion-reduce:transition-none"
            height={336}
            onLoad={({ currentTarget: g }) =>
              setRasio(Math.min(2, Math.max(0.65, g.naturalWidth / g.naturalHeight)))
            }
            src={foto.src}
            unoptimized
            width={336}
          />
          <span className="absolute inset-x-0 bottom-0 truncate bg-linear-to-t from-black/60 to-transparent px-3 pt-6 pb-2 text-left text-xs leading-4 font-medium text-white opacity-0 transition-opacity duration-150 group-hover/foto:opacity-100 group-focus-visible/foto:opacity-100 max-md:hidden motion-reduce:transition-none">
            {foto.nama}
          </span>
        </span>
        <span className="absolute top-3 left-3 max-md:top-1.5 max-md:left-1.5">
          <Nomor nomor={nomor} />
        </span>
      </button>
    </li>
  );
}

function BarisFoto({ foto, nomor, mati, onTekan }: PropsFoto) {
  return (
    <li className="border-b border-line last:border-0">
      <button
        aria-pressed={nomor > 0}
        className={`group/foto -mx-2 flex w-[calc(100%+1rem)] cursor-pointer items-center gap-3 rounded-xl px-2 py-2 text-left transition-[background-color,opacity] duration-150 disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none ${
          nomor ? "bg-[#eef6e3]" : "hover:bg-[#f5f6f4]"
        } ${gayaFokus}`}
        disabled={mati && !nomor}
        onClick={onTekan}
        type="button"
      >
        <Image
          alt=""
          className="size-12 shrink-0 rounded-[10px] bg-[#f4f5f3] object-cover"
          height={48}
          src={foto.src}
          unoptimized
          width={48}
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm leading-5 font-medium text-ink">{foto.nama}</span>
          {foto.menu.length > 0 ? (
            <span className="block truncate text-xs leading-4 text-muted">{foto.menu.join(", ")}</span>
          ) : null}
        </span>
        <Nomor nomor={nomor} />
      </button>
    </li>
  );
}

/** Foto terpilih menurut urutannya. Yang pertama menjadi foto utama. */
function BakiFoto({
  dipilih,
  onUbah,
}: {
  dipilih: MenuImage[];
  onUbah: (foto: MenuImage[]) => void;
}) {
  const diam = useReducedMotion();
  const ukuran = "size-[52px] shrink-0 rounded-[14px]";
  return (
    <div className="flex items-center gap-2">
      <Reorder.Group
        aria-label="Foto terpilih"
        as="ol"
        axis="x"
        className="m-0 flex list-none gap-2 p-0 empty:hidden"
        onReorder={onUbah}
        values={dipilih}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {dipilih.map((f, i) => (
            <Reorder.Item
              animate={{ opacity: 1, scale: 1 }}
              className={`relative cursor-grab touch-none active:cursor-grabbing ${ukuran}`}
              exit={{ opacity: 0, scale: diam ? 1 : 0.6 }}
              initial={{ opacity: 0, scale: diam ? 1 : 0.6 }}
              key={f.src}
              transition={diam ? { duration: 0 } : gerakNomor}
              value={f}
              whileDrag={diam ? undefined : { scale: 1.1, zIndex: 1 }}
            >
              <Image
                alt={f.name}
                className="pointer-events-none size-full rounded-[14px] bg-[#f4f5f3] object-cover"
                height={52}
                src={f.src}
                unoptimized
                width={52}
              />
              {i === 0 ? (
                <span className="pointer-events-none absolute inset-x-0 bottom-0 rounded-b-[14px] bg-accent text-center text-[11px] leading-4 font-medium text-white">
                  Utama
                </span>
              ) : null}
              <button
                aria-label={`Batal pilih ${f.name}`}
                className={`absolute -top-1.5 -right-1.5 grid size-5 cursor-pointer place-items-center rounded-full border-2 border-white bg-[#101010] p-0 text-white transition-colors before:absolute before:-inset-1.5 hover:bg-[#a33535] motion-reduce:transition-none ${gayaFokus}`}
                onClick={() => onUbah(dipilih.filter((x) => x.src !== f.src))}
                type="button"
              >
                <HugeiconsIcon aria-hidden="true" icon={Cancel01Icon} size={10} strokeWidth={3} />
              </button>
            </Reorder.Item>
          ))}
        </AnimatePresence>
      </Reorder.Group>
      {Array.from({ length: maxPhotos - dipilih.length }, (_, i) => (
        <span
          aria-hidden="true"
          className={`border-[1.5px] border-dashed border-[#d5dbd5] ${ukuran}`}
          key={i}
        />
      ))}
    </div>
  );
}

function Makanan() {
  const diam = useReducedMotion();
  return (
    <div aria-hidden="true" className="flex items-end gap-4 md:gap-7">
      {makanan.map((src, i) => (
        <motion.span
          animate={{ opacity: 1, rotate: [-8, 6, -5, 8][i], y: i % 3 ? -14 : 0 }}
          className="block"
          initial={diam ? false : { opacity: 0, rotate: 0, y: 46 }}
          key={src}
          transition={{ type: "spring", stiffness: 260, damping: 16, delay: i * 0.06 }}
        >
          <Image alt="" className="size-14 object-contain md:size-[84px]" height={168} src={src} width={168} />
        </motion.span>
      ))}
    </div>
  );
}

function AjakanUnggah({ onUnggah }: { onUnggah: () => void }) {
  return (
    <button
      className={`group/unggah grid flex-1 cursor-pointer place-content-center justify-items-center rounded-[20px] border-[1.5px] border-dashed border-[#b9c8bc] bg-[#f4f8ef] px-6 py-10 text-center transition-colors hover:border-accent hover:bg-[#eaf3df] motion-reduce:transition-none ${gayaFokus}`}
      onClick={onUnggah}
      type="button"
    >
      <Makanan />
      <span className="mt-8 inline-flex h-10 items-center gap-2 rounded-full bg-[#101010] px-5 text-sm font-medium text-white transition-colors group-hover/unggah:bg-[#303030] motion-reduce:transition-none">
        <HugeiconsIcon aria-hidden="true" icon={Add01Icon} size={18} strokeWidth={1.8} />
        Unggah foto
      </span>
      <span className="mt-3 text-[13px] leading-5 text-[#55625a] max-md:hidden">
        Atau seret dan tempel fotonya ke sini
      </span>
    </button>
  );
}
