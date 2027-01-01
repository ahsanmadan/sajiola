"use client";

import {
  Alert02Icon,
  Building03Icon,
  Call02Icon,
  Home01Icon,
  Location01Icon,
  Note01Icon,
  PlusSignIcon,
  ShoppingCartCheckOut01Icon,
  UserIcon,
  ViewOffSlashIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useRef } from "react";
import {
  isianCheckout,
  muatAturan,
  simpanAturan,
  type IsianCheckout,
  type KeadaanIsian,
  type KontakCheckout,
} from "../../../_usaha/aturan-usaha";
import { ID_USAHA } from "../../../_usaha/pengaturan-usaha";
import { Segmen } from "../../components/segmen";
import { BilahSimpan } from "../../toko-online/bilah-simpan";
import { HalamanPengaturan } from "../components/kerangka";
import { LogoUsaha } from "../components/logo-usaha";
import { TombolPil } from "../components/potongan";
import { useDraf, useUsaha } from "../components/use-draf";
import { RangkaPanel } from "../../components/rangka";

const isian: Record<IsianCheckout, { label: string; ikon: IconSvgElement }> = {
  penerima: { label: "Nama penerima", ikon: UserIcon },
  patokan: { label: "Blok, lantai, atau patokan", ikon: Home01Icon },
  telepon: { label: "Nomor HP penerima", ikon: Call02Icon },
  pantangan: { label: "Alergi atau pantangan", ikon: Alert02Icon },
  dapur: { label: "Catatan untuk dapur", ikon: Note01Icon },
  perusahaan: { label: "Nama perusahaan", ikon: Building03Icon },
};
const kontak: { nilai: KontakCheckout; label: string; isian: string[] }[] = [
  { nilai: "whatsapp", label: "WhatsApp", isian: ["Nomor WhatsApp"] },
  { nilai: "email", label: "Email", isian: ["Email"] },
  { nilai: "keduanya", label: "Keduanya", isian: ["Nomor WhatsApp", "Email"] },
];
const pegas = { type: "spring", stiffness: 420, damping: 36 } as const;
const muat = () => muatAturan(ID_USAHA).checkout;

export default function PengaturanCheckout() {
  const { isi, ubah, berubah, buang, selesai } = useDraf(muat);
  const usaha = useUsaha();
  const wadah = useRef<HTMLDivElement>(null);

  function pasang(kunci: IsianCheckout, keadaan: KeadaanIsian, fokus = false) {
    if (!isi) return;
    ubah({ isian: { ...isi.isian, [kunci]: keadaan } });
    // Tombolnya pindah tempat, jadi fokus papan ketik ikut dipindahkan.
    if (fokus) {
      requestAnimationFrame(() =>
        wadah.current
          ?.querySelector<HTMLElement>(`[data-isian="${kunci}"] button`)
          ?.focus({ preventScroll: true }),
      );
    }
  }

  const tampil = isianCheckout.filter((k) => isi?.isian[k] !== "sembunyi");
  const sembunyi = isianCheckout.filter((k) => isi?.isian[k] === "sembunyi");

  return (
    <HalamanPengaturan
      aksi={<p className="text-[13px] text-[#616161]">Ubah langsung di formulirnya</p>}
      ikon={ShoppingCartCheckOut01Icon}
      judul="Checkout"
      rangka={<RangkaPanel balik label="Memuat pengaturan checkout" />}
      siap={isi !== null}
    >
      {isi ? (
        <LayoutGroup>
          <div
            className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_250px] xl:grid-cols-[minmax(0,680px)_minmax(250px,1fr)] xl:gap-10"
            ref={wadah}
          >
            <motion.section
              aria-label="Formulir checkout"
              className="overflow-hidden rounded-3xl bg-white p-6 shadow-[0_0_0_1px_#e1e5e1,0_24px_50px_-24px_rgba(16,24,18,0.22)] max-md:rounded-[20px] max-md:p-4.5"
              layout
              transition={pegas}
            >
              <motion.div className="flex items-center gap-3" layout="position">
                <LogoUsaha
                  className="size-11 rounded-[13px] bg-accent-soft text-[17px] text-accent-strong"
                  logo={usaha?.logo ?? ""}
                  nama={usaha?.nama ?? ""}
                />
                <div className="min-w-0">
                  <p className="truncate text-[15px] leading-5 font-semibold text-ink">
                    {usaha?.nama || "Nama usaha"}
                  </p>
                  <p className="text-[13px] leading-5 text-[#616161]">
                    Contoh pesanan, 2 menu
                  </p>
                </div>
              </motion.div>

              <motion.div
                className={`-mx-6 my-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-6 py-3 text-[13px] leading-5 text-ink transition-colors duration-300 max-md:-mx-4.5 max-md:px-4.5 motion-reduce:transition-none ${isi.wajibMasuk ? "bg-accent-soft" : "bg-[#f7f7f7]"}`}
                layout="position"
              >
                <div className="min-w-0">
                  <p>
                    {isi.wajibMasuk ? (
                      "Pelanggan harus masuk akun sebelum memesan."
                    ) : (
                      <>
                        Sudah punya akun? <span className="underline underline-offset-2">Masuk</span>
                      </>
                    )}
                  </p>
                  <p className="text-[12px] leading-[18px] text-[#4a4a4a]">
                    Berlaku setelah login pelanggan tersedia.
                  </p>
                </div>
                <TombolPil garis onClick={() => ubah({ wajibMasuk: !isi.wajibMasuk })}>
                  {isi.wajibMasuk ? "Jadikan pilihan" : "Wajibkan masuk"}
                </TombolPil>
              </motion.div>

              <motion.div
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5"
                layout="position"
              >
                <h2 className="text-[14.5px] leading-6 font-semibold text-ink">Kontak</h2>
                <Segmen
                  label="Kontak pelanggan"
                  nilai={isi.kontak}
                  onUbah={(k) => ubah({ kontak: k })}
                  pilihan={kontak}
                />
              </motion.div>
              <div className="relative mt-3">
                <AnimatePresence initial={false} mode="popLayout">
                  {kontak
                    .find((k) => k.nilai === isi.kontak)!
                    .isian.map((label) => (
                      <motion.div
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-2.5 flex min-h-12.5 items-center justify-between gap-3 rounded-[13px] border border-dashed border-[#b9c1ba] px-3.5 text-[13px] text-ink"
                        exit={{ opacity: 0, y: -8 }}
                        initial={{ opacity: 0, y: 8 }}
                        key={label}
                        layout
                        transition={pegas}
                      >
                        {label}
                        <span className="text-[#616161]">Wajib</span>
                      </motion.div>
                    ))}
                </AnimatePresence>
              </div>

              <motion.h2
                className="mt-3.5 mb-3 text-[14.5px] leading-6 font-semibold text-ink"
                layout="position"
              >
                Pengiriman
              </motion.h2>
              <motion.div
                className="mb-2.5 flex min-h-12.5 items-center gap-2.5 rounded-[13px] border border-[#cfd5cf] px-3.5 text-[13px] text-ink"
                layout
                transition={pegas}
              >
                <Ikon ikon={Location01Icon} />
                <span className="min-w-0 flex-1">Alamat kirim</span>
                <span className="text-[#616161]">Selalu wajib</span>
              </motion.div>
              {tampil.map((k) => {
                const wajib = isi.isian[k] === "wajib";
                return (
                  <motion.div
                    className="mb-2.5 flex min-h-12.5 items-center gap-1.5 rounded-[13px] border border-[#cfd5cf] bg-white pr-2 pl-3.5 text-[13px] text-ink"
                    data-isian={k}
                    key={k}
                    layoutId={k}
                    transition={pegas}
                  >
                    <Ikon ikon={isian[k].ikon} />
                    <span className="ml-1 min-w-0 flex-1">{isian[k].label}</span>
                    <motion.button
                      aria-label={`${isian[k].label}: ${wajib ? "wajib" : "opsional"}. Tekan untuk mengganti`}
                      className={`h-7 shrink-0 cursor-pointer rounded-full px-3 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-md:h-10 motion-reduce:transition-none ${wajib ? "bg-[#101010] text-white hover:bg-[#303030]" : "bg-[#eceeec] text-ink hover:bg-[#dfe3df]"}`}
                      onClick={() => pasang(k, wajib ? "opsional" : "wajib")}
                      type="button"
                      whileTap={{ scale: 0.92 }}
                    >
                      {wajib ? "Wajib" : "Opsional"}
                    </motion.button>
                    <button
                      aria-label={`Sembunyikan ${isian[k].label}`}
                      className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-[#4a4a4a] transition-colors hover:bg-[#f2f2f2] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-md:size-10 motion-reduce:transition-none"
                      onClick={() => pasang(k, "sembunyi", true)}
                      type="button"
                    >
                      <Ikon ikon={ViewOffSlashIcon} ukuran={17} />
                    </button>
                  </motion.div>
                );
              })}
              <motion.div
                aria-hidden="true"
                className="mt-4 grid h-12 place-items-center rounded-full bg-accent text-[14px] font-semibold text-white"
                layout
                transition={pegas}
              >
                Buat pesanan
              </motion.div>
            </motion.section>

            <section
              aria-labelledby="judul-sembunyi"
              className="rounded-[22px] border-[1.5px] border-dashed border-[#b9c1ba] p-5 lg:sticky lg:top-20 lg:min-h-50"
            >
              <h2 className="text-[14.5px] leading-6 font-semibold text-ink" id="judul-sembunyi">
                Tidak ditampilkan
              </h2>
              <p className="text-[13px] leading-5 text-[#4a4a4a]">
                Tekan untuk memasangnya di formulir.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {sembunyi.map((k) => (
                  <motion.div data-isian={k} key={k} layoutId={k} transition={pegas}>
                    <button
                      className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#cfd5cf] bg-white px-3.5 text-left text-[13px] font-medium text-ink transition-colors hover:border-[#8f9990] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-md:min-h-11 motion-reduce:transition-none"
                      onClick={() => pasang(k, "opsional", true)}
                      type="button"
                    >
                      <Ikon ikon={PlusSignIcon} ukuran={15} />
                      {isian[k].label}
                    </button>
                  </motion.div>
                ))}
                {sembunyi.length === 0 ? (
                  <p className="text-[13px] leading-5 text-[#616161]">
                    Semua isian sudah dipakai.
                  </p>
                ) : null}
              </div>
            </section>
          </div>
          <BilahSimpan
            berubah={berubah}
            onBuang={buang}
            onSimpan={() => selesai(simpanAturan(ID_USAHA, { checkout: isi }))}
          />
        </LayoutGroup>
      ) : null}
    </HalamanPengaturan>
  );
}

const Ikon = ({ ikon, ukuran = 18 }: { ikon: IconSvgElement; ukuran?: number }) => (
  <HugeiconsIcon
    aria-hidden="true"
    className="shrink-0 text-[#4a4a4a]"
    icon={ikon}
    size={ukuran}
    strokeWidth={1.5}
  />
);
