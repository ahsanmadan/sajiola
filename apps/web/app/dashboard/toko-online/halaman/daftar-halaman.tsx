"use client";

import { Menu } from "@animate-ui/react/primitives/base-ui/menu";
import { DotsThree, Files, MagnifyingGlass, X } from "@phosphor-icons/react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useReducedMotion,
} from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Dialog } from "@/components/animate-ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/animate-ui/select";
import { muatAkses } from "@/app/_pelanggan/akses-toko";
import {
  alamatHalaman,
  buatHalamanLain,
  duplikatHalamanLain,
  HALAMAN_MAKSIMAL,
  hapusHalamanLain,
  muatHalamanLain,
  pulihkanHalamanLain,
  statusHalaman,
  templatHalaman,
  ubahHalamanLain,
  type HalamanLain,
  type IdTemplat,
} from "@/app/_pelanggan/halaman-lain";
import {
  ID_USAHA,
  muatPengaturanUsaha,
  pengaturanAwal,
} from "../../../_usaha/pengaturan-usaha";
import {
  muatPreferensi,
  sedangTutup,
} from "../../../_usaha/preferensi-toko";
import { DashboardPageHeading } from "../../components/dashboard-page-heading";
import { alamatEditor, fokus, gerak, pilAbu } from "../gaya";
import { Status } from "./status";

const saringan = ["Semua", "Terlihat", "Tersembunyi", "Draf"] as const;
const urutan = ["Terbaru diubah", "Judul"] as const;
const utama = `inline-flex h-8 cursor-pointer items-center justify-center rounded-full bg-[#1a1a1a] px-3.5 text-[13px] leading-5 font-semibold text-white transition-colors hover:bg-[#2e2e2e] max-md:h-11 ${gerak} ${fokus}`;
const isiMenu =
  "flex min-h-8 cursor-pointer items-center rounded-lg px-2 text-[13px] leading-5 text-[#101010] no-underline outline-none data-highlighted:bg-[#f2f2f2] max-md:min-h-11";
const centang = "size-4 cursor-pointer accent-[#1a1a1a]";
/** Bidang klik 44 px di ponsel untuk kotak centang. */
const bidangCentang =
  "relative z-10 grid size-11 cursor-pointer place-items-center md:size-8";

export function DaftarHalaman() {
  const router = useRouter();
  const diam = useReducedMotion();
  const [data, setData] = useState<{
    semua: HalamanLain[];
    slug: string;
    privat: boolean;
    tutup: boolean;
  } | null>(null);
  const [saring, setSaring] = useState<(typeof saringan)[number]>("Semua");
  const [cari, setCari] = useState("");
  const [urut, setUrut] = useState<(typeof urutan)[number]>("Terbaru diubah");
  const [dipilih, setDipilih] = useState<string[]>([]);
  const [tambah, setTambah] = useState(false);
  const tombolTambah = useRef<HTMLButtonElement>(null);
  const kotakCari = useRef<HTMLInputElement>(null);
  const centangSemua = useRef<HTMLInputElement | null>(null);

  const muat = useCallback(
    () =>
      setData({
        semua: muatHalamanLain(ID_USAHA),
        slug: (muatPengaturanUsaha() ?? pengaturanAwal).slug,
        privat: muatAkses(ID_USAHA).privat,
        tutup: sedangTutup(muatPreferensi(ID_USAHA)),
      }),
    [],
  );

  useEffect(() => {
    muat();
    window.addEventListener("storage", muat);
    return () => window.removeEventListener("storage", muat);
  }, [muat]);

  const semua = data?.semua ?? [];
  const kunci = cari.trim().toLocaleLowerCase("id-ID");
  const tampil = semua
    .filter(
      (h) =>
        (saring === "Semua" || statusHalaman(h) === saring) &&
        `${h.judul} ${h.slug}`.toLocaleLowerCase("id-ID").includes(kunci),
    )
    .sort((a, b) =>
      urut === "Judul"
        ? a.judul.localeCompare(b.judul, "id-ID")
        : b.diperbarui.localeCompare(a.diperbarui),
    );
  // Yang tersaring keluar tidak ikut kena aksi massal.
  const terpilih = tampil.filter((h) => dipilih.includes(h.id));

  const gagal = () => {
    toast.error("Belum tersimpan. Penyimpanan browser penuh atau diblokir.");
    muat();
  };

  function buat(templat: IdTemplat) {
    const baru = buatHalamanLain(ID_USAHA, templat);
    if (baru) {
      router.push(`${alamatEditor}?halaman=${baru.id}`);
    } else {
      toast.error(
        muatHalamanLain(ID_USAHA).length >= HALAMAN_MAKSIMAL
          ? `Sudah ${HALAMAN_MAKSIMAL} halaman. Hapus satu dulu.`
          : "Halaman belum dibuat. Penyimpanan browser penuh atau diblokir.",
      );
    }
  }

  function duplikat(id: string) {
    if (!duplikatHalamanLain(ID_USAHA, id)) {
      toast.error(
        semua.length >= HALAMAN_MAKSIMAL
          ? `Sudah ${HALAMAN_MAKSIMAL} halaman. Hapus satu dulu.`
          : "Salinan belum dibuat. Penyimpanan browser penuh atau diblokir.",
      );
    } else {
      toast.success("Salinan dibuat sebagai draf");
    }
    muat();
  }

  function aturTampil(sasaran: HalamanLain[], terlihat: boolean) {
    const boleh = sasaran.filter((h) => !terlihat || h.terbit !== null);
    const dilewati = sasaran.length - boleh.length;
    if (
      boleh.length > 0 &&
      !ubahHalamanLain(ID_USAHA, boleh.map((h) => h.id), { terlihat })
    ) {
      return gagal();
    }
    const kabar = `${boleh.length} halaman ${terlihat ? "ditampilkan" : "disembunyikan"}`;
    if (!boleh.length) {
      toast.info("Draf belum bisa ditampilkan. Terbitkan dulu dari editor.");
    } else {
      toast.success(
        dilewati ? `${kabar}. ${dilewati} draf dilewati, terbitkan dulu.` : kabar,
      );
    }
    setDipilih([]);
    muat();
  }

  function hapus(sasaran: HalamanLain[]) {
    const dihapus = hapusHalamanLain(ID_USAHA, sasaran.map((h) => h.id));
    if (!dihapus) return gagal();
    setDipilih([]);
    muat();
    // Menunggu barisnya selesai keluar, karena menu sempat mengembalikan fokus ke sana.
    window.setTimeout(() => tombolTambah.current?.focus(), 400);
    toast.success(`${dihapus.length} halaman dihapus`, {
      action: {
        label: "Urungkan",
        onClick: () => {
          if (!pulihkanHalamanLain(ID_USAHA, dihapus)) gagal();
          else muat();
        },
      },
    });
  }

  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: diam ? 0 : 0.3, ease: [0.2, 0.8, 0, 1] }}
    >
      <header className="sticky top-0 z-20 flex min-h-14 flex-wrap items-center justify-between gap-2 border-b border-[#ebebeb] bg-white px-4 py-2 md:rounded-t-2xl">
        <DashboardPageHeading
          icon={<Files aria-hidden="true" size={20} />}
          title="Halaman"
        />
        <button
          className={utama}
          onClick={() => setTambah(true)}
          ref={tombolTambah}
          type="button"
        >
          Tambah halaman
        </button>
      </header>

      <div className="masuk-halaman mx-auto w-full max-w-[997px] px-4 py-6">
        {!data ? (
          <p className="text-[13px] text-[#4a4a4a]" role="status">
            Memuat halaman
          </p>
        ) : (
          <>
            {data.privat || data.tutup ? (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#ffe9b8] px-4 py-2 text-[13px] leading-5 text-[#3d2b00]">
                <p>
                  {data.privat
                    ? "Toko masih privat. Pengunjung perlu kata sandi."
                    : "Toko sedang tutup sementara. Checkout ditahan."}
                </p>
                <Link className={pilAbu} href="/dashboard/toko-online/preferensi">
                  Atur akses
                </Link>
              </div>
            ) : null}

            {semua.length === 0 ? (
              <div className="flex flex-col items-center gap-3 rounded-[20px] border border-[#ebebeb] px-4 py-10 text-center">
                <Image
                  alt=""
                  height={180}
                  src="/assets/toko-online/halaman-kosong.webp"
                  width={180}
                />
                <p className="max-w-sm text-[13px] leading-5 text-[#4a4a4a]">
                  Belum ada halaman tambahan. Buat halaman seperti Tentang kami
                  atau Kontak.
                </p>
                <button
                  className={utama}
                  onClick={() => setTambah(true)}
                  type="button"
                >
                  Tambah halaman
                </button>
              </div>
            ) : (
              <div className="rounded-[20px] shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_1px_3px_rgba(0,0,0,0.06)]">
                <div className="flex flex-wrap items-center gap-2 border-b border-[#ebebeb] p-2">
                  <div
                    aria-label="Saring halaman"
                    className="flex max-w-full overflow-x-auto rounded-full bg-[#f0f0f0] p-0.5"
                    role="group"
                  >
                    {saringan.map((nama) => (
                      <button
                        aria-pressed={saring === nama}
                        className={`relative min-h-8 cursor-pointer rounded-full px-3 text-[13px] font-medium max-md:min-h-11 ${fokus} focus-visible:-outline-offset-2 ${saring === nama ? "text-[#101010]" : "text-[#4a4a4a]"}`}
                        key={nama}
                        onClick={() => setSaring(nama)}
                        type="button"
                      >
                        {saring === nama ? (
                          <motion.span
                            className="absolute inset-0 rounded-full bg-white shadow-[0_1px_4px_rgba(0,0,0,0.18)]"
                            layoutId="saring-halaman"
                          />
                        ) : null}
                        <span className="relative">{nama}</span>
                      </button>
                    ))}
                  </div>
                  <label className="flex h-8 min-w-40 flex-1 items-center gap-2 rounded-full border border-[#d9d9d9] px-3 focus-within:border-[#101010] max-md:h-11">
                    <MagnifyingGlass aria-hidden="true" size={14} />
                    <span className="sr-only">Cari halaman</span>
                    <input
                      className="min-w-0 flex-1 bg-transparent text-[13px] outline-none max-md:text-[16px]"
                      onChange={(e) => setCari(e.target.value)}
                      placeholder="Cari halaman"
                      ref={kotakCari}
                      type="search"
                      value={cari}
                    />
                  </label>
                  <Select
                    onValueChange={(v) => setUrut(v as (typeof urutan)[number])}
                    value={urut}
                  >
                    <SelectTrigger aria-label="Urutkan" className="max-md:!h-11">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      {urutan.map((u) => (
                        <SelectItem className="max-md:min-h-11" key={u} value={u}>
                          {u}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex min-h-12 flex-wrap items-center gap-2 border-b border-[#ebebeb] px-2 text-[12px] font-medium text-[#4a4a4a]">
                  <label className={bidangCentang}>
                    <input
                      aria-label="Pilih semua halaman yang tampil"
                      checked={
                        tampil.length > 0 && terpilih.length === tampil.length
                      }
                      className={centang}
                      onChange={(e) =>
                        setDipilih(
                          e.target.checked ? tampil.map((h) => h.id) : [],
                        )
                      }
                      ref={(el) => {
                        centangSemua.current = el;
                        if (el) {
                          el.indeterminate =
                            terpilih.length > 0 &&
                            terpilih.length < tampil.length;
                        }
                      }}
                      type="checkbox"
                    />
                  </label>
                  <AnimatePresence initial={false} mode="popLayout">
                    {terpilih.length > 0 ? (
                      <motion.div
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-wrap items-center gap-2 py-1"
                        exit={{ opacity: 0, y: -4 }}
                        initial={{ opacity: 0, y: 4 }}
                        key="aksi"
                      >
                        <span className="text-[#101010]" role="status">
                          {terpilih.length} dipilih
                        </span>
                        <button
                          className={pilAbu}
                          onClick={() => {
                            aturTampil(terpilih, true);
                            centangSemua.current?.focus();
                          }}
                          type="button"
                        >
                          Tampilkan
                        </button>
                        <button
                          className={pilAbu}
                          onClick={() => {
                            aturTampil(terpilih, false);
                            centangSemua.current?.focus();
                          }}
                          type="button"
                        >
                          Sembunyikan
                        </button>
                        <button
                          className={`${pilAbu} !text-[#8e1f0b]`}
                          onClick={() => hapus(terpilih)}
                          type="button"
                        >
                          Hapus
                        </button>
                      </motion.div>
                    ) : (
                      <motion.div
                        animate={{ opacity: 1 }}
                        className="flex flex-1 gap-2"
                        exit={{ opacity: 0 }}
                        initial={{ opacity: 0 }}
                        key="judul"
                      >
                        <span className="flex-1">Halaman</span>
                        <span className="w-24 max-md:hidden">Status</span>
                        <span className="w-24 max-md:hidden">Diubah</span>
                        <span className="w-52 max-md:hidden" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <ul>
                  <AnimatePresence initial={false}>
                    {tampil.map((h) => {
                      const status = statusHalaman(h);
                      const lihat =
                        status === "Terlihat"
                          ? alamatHalaman(data.slug, h.slug)
                          : null;
                      const editor = `${alamatEditor}?halaman=${h.id}`;
                      return (
                        <motion.li
                          animate={{ height: "auto", opacity: 1 }}
                          className="overflow-hidden"
                          exit={{ height: 0, opacity: 0 }}
                          initial={{ height: 0, opacity: 0 }}
                          key={h.id}
                        >
                          <div className="group relative flex items-center gap-2 border-b border-[#f2f2f2] px-2 py-2 transition-colors hover:bg-[#fafafa]">
                            <label className={bidangCentang}>
                              <input
                                aria-label={`Pilih ${h.judul}`}
                                checked={dipilih.includes(h.id)}
                                className={centang}
                                onChange={(e) =>
                                  setDipilih(
                                    e.target.checked
                                      ? [...dipilih, h.id]
                                      : dipilih.filter((id) => id !== h.id),
                                  )
                                }
                                type="checkbox"
                              />
                            </label>
                            <Image
                              alt=""
                              className="h-10 w-14 shrink-0 rounded-md bg-[#eef1ec] object-contain p-0.5"
                              height={40}
                              src={`/assets/toko-online/templat-${h.templat}.webp`}
                              width={56}
                            />
                            <div className="min-w-0 flex-1 text-[13px] leading-5">
                              <Link
                                className="block truncate font-medium text-[#101010] no-underline after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-[#101010]"
                                href={`/dashboard/toko-online/halaman/${h.id}`}
                              >
                                {h.judul}
                              </Link>
                              <span className="block truncate text-[#616161]">
                                /{h.slug}
                              </span>
                              <span className="md:hidden">
                                <Status nilai={status} />
                              </span>
                            </div>
                            <span className="w-24 max-md:hidden">
                              <Status nilai={status} />
                            </span>
                            <span className="w-24 text-[12px] text-[#4a4a4a] max-md:hidden">
                              {new Date(h.diperbarui).toLocaleDateString(
                                "id-ID",
                                { dateStyle: "medium" },
                              )}
                            </span>
                            <div className="relative z-10 flex justify-end gap-1 md:w-52">
                              <div
                                className={`flex gap-1 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 max-md:hidden [@media(hover:none)]:opacity-100 ${gerak}`}
                              >
                                <Link className={pilAbu} href={editor}>
                                  Atur isi
                                </Link>
                                {lihat ? (
                                  <a
                                    className={pilAbu}
                                    href={lihat}
                                    rel="noreferrer"
                                    target="_blank"
                                  >
                                    Lihat
                                  </a>
                                ) : null}
                              </div>
                              <Menu.Root>
                                <Menu.Trigger
                                  aria-label={`Lainnya untuk ${h.judul}`}
                                  className={`grid size-8 cursor-pointer place-items-center rounded-full text-[#101010] hover:bg-[#ebebeb] data-popup-open:bg-[#ebebeb] max-md:size-11 ${fokus}`}
                                >
                                  <DotsThree
                                    aria-hidden="true"
                                    size={20}
                                    weight="bold"
                                  />
                                </Menu.Trigger>
                                <Menu.Portal>
                                  <Menu.Positioner
                                    align="end"
                                    className="z-50"
                                    sideOffset={6}
                                  >
                                    <Menu.Popup className="min-w-44 rounded-xl border border-[#e3e3e3] bg-white p-1 shadow-[0_8px_24px_rgba(0,0,0,0.14)] outline-none">
                                      <Menu.LinkItem
                                        className={`${isiMenu} md:hidden`}
                                        render={<Link href={editor} />}
                                      >
                                        Atur isi
                                      </Menu.LinkItem>
                                      {lihat ? (
                                        <Menu.LinkItem
                                          className={`${isiMenu} md:hidden`}
                                          href={lihat}
                                          rel="noreferrer"
                                          target="_blank"
                                        >
                                          Lihat
                                        </Menu.LinkItem>
                                      ) : null}
                                      <Menu.Item
                                        className={isiMenu}
                                        onClick={() => duplikat(h.id)}
                                      >
                                        Duplikat
                                      </Menu.Item>
                                      {status === "Draf" ? null : (
                                        <Menu.Item
                                          className={isiMenu}
                                          onClick={() =>
                                            aturTampil([h], !h.terlihat)
                                          }
                                        >
                                          {h.terlihat
                                            ? "Sembunyikan"
                                            : "Tampilkan"}
                                        </Menu.Item>
                                      )}
                                      <Menu.Item
                                        className={`${isiMenu} !text-[#8e1f0b]`}
                                        onClick={() => hapus([h])}
                                      >
                                        Hapus
                                      </Menu.Item>
                                    </Menu.Popup>
                                  </Menu.Positioner>
                                </Menu.Portal>
                              </Menu.Root>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>

                {tampil.length === 0 ? (
                  <div className="flex flex-col items-center gap-3 px-4 py-8 text-center text-[13px] text-[#4a4a4a]">
                    <p className="wrap-anywhere">
                      {kunci
                        ? `Tidak ada halaman yang cocok dengan "${cari.trim()}".`
                        : `Belum ada halaman berstatus ${saring}.`}
                    </p>
                    <button
                      className={pilAbu}
                      onClick={() => {
                        setCari("");
                        setSaring("Semua");
                        kotakCari.current?.focus();
                      }}
                      type="button"
                    >
                      <X aria-hidden="true" size={14} />
                      Hapus saringan
                    </button>
                  </div>
                ) : null}
              </div>
            )}
          </>
        )}
      </div>

      <Dialog
        buka={tambah}
        judul="Tambah halaman"
        lebar
        onTutup={() => setTambah(false)}
      >
        <ul className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
          {templatHalaman.map((t) => (
            <li key={t.id}>
              <button
                className={`flex h-full w-full cursor-pointer flex-col justify-start overflow-hidden rounded-2xl border border-[#e3e3e3] text-left transition-shadow hover:shadow-[0_8px_24px_rgba(0,0,0,0.12)] ${gerak} ${fokus}`}
                onClick={() => buat(t.id)}
                type="button"
              >
                <Image
                  alt=""
                  className="aspect-[8/5] h-auto w-full bg-[#eef1ec] object-contain p-2"
                  height={200}
                  src={`/assets/toko-online/templat-${t.id}.webp`}
                  width={320}
                />
                <span className="block p-3 text-[13px] leading-5">
                  <span className="block font-semibold text-[#101010]">
                    {t.label}
                  </span>
                  <span className="block text-[#4a4a4a]">{t.isi}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Dialog>
    </MotionConfig>
  );
}
