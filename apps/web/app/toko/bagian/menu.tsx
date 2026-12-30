import { AnimatePresence, motion } from "motion/react";
import { judul, tepi, tombolTeks } from "../../_pelanggan/gaya";
import { HALUS, JudulNaik } from "../../_pelanggan/gerak";
import { KartuGaleri, lebarGaleri } from "../components/kartu-galeri";
import { PetakMenu } from "../components/petak-menu";
import { BarisMenu, RakMenu } from "../components/rak-menu";
import { CariMenu, SaringLayanan } from "../components/saring-menu";
import type { MenuKatalog } from "../components/data-toko";
import { useEtalase, type PropsBagian, type Saringan } from "./konteks";

export const ID_MENU = "menu";

/** Tiga kolom bila empat kolom menyisakan lubang yang lebih besar. */
const rakTiga = (n: number) => n % 4 !== 0 && (n % 3 === 0 || n % 4 === 1);

const kategoriAtauLayanan = ({ kategori, layanan }: Saringan) =>
  kategori ??
  (layanan === "Langganan" ? "Menu langganan" : layanan ? "Menu acara" : null);

export function BagianMenu({ bagian }: PropsBagian) {
  const {
    toko,
    hasil,
    kata,
    onKata,
    saringan,
    saring,
    tersedia,
    porsi,
    onBuka,
    onTambah,
  } = useEtalase();
  const judulBagian =
    kategoriAtauLayanan(saringan) ?? (bagian.atur.judul?.trim() || "Semua menu");
  const { gaya } = bagian.atur;
  const { layanan, kategori } = saringan;
  const dicari = kata.trim();
  const isi = (menu: MenuKatalog) => ({
    menu,
    porsi: porsi(menu.id),
    onBuka: () => onBuka(menu),
  });
  const tampilkanSemua = () => {
    onKata("");
    saring({ layanan: null, kategori: null });
  };

  return (
    <section
      aria-labelledby="judul-menu"
      className="-scroll-mt-2 bg-white min-[681px]:-scroll-mt-6"
      data-atur={bagian.id}
      id={ID_MENU}
    >
      <div
        className={`flex flex-col gap-5 py-[clamp(2rem,4vw,3.5rem)] md:flex-row md:items-end md:justify-between ${tepi}`}
      >
        <div>
          <JudulNaik
            className={`${judul} text-[clamp(1.875rem,4vw,4rem)] leading-none break-words`}
            id="judul-menu"
            key={judulBagian}
            teks={judulBagian}
          />
          {tersedia.length > 1 ? (
            <div className="mt-5">
              <SaringLayanan
                onPilih={(pilihan) => saring({ layanan: pilihan })}
                pilihan={layanan}
                tersedia={tersedia}
              />
            </div>
          ) : null}
          {kategori ? (
            <button
              className={`${tombolTeks} mt-2`}
              onClick={() => saring({ kategori: null })}
              type="button"
            >
              Tampilkan semua kategori
            </button>
          ) : null}
        </div>
        <CariMenu className="md:w-80" kata={kata} onUbah={onKata} />
      </div>

      {hasil.length === 0 ? (
        <div className={`bg-(--t-langganan-muda) py-16 ${tepi}`}>
          <p className={`${judul} text-[1.75rem] break-words`}>
            {toko.katalog.length === 0
              ? "Toko ini belum punya menu"
              : dicari
                ? `Tidak ada menu dengan kata “${dicari}”`
                : "Tidak ada menu di pilihan ini"}
          </p>
          {toko.katalog.length > 0 ? (
            <button
              className={`${tombolTeks} mt-2`}
              onClick={tampilkanSemua}
              type="button"
            >
              Tampilkan semua menu
            </button>
          ) : null}
        </div>
      ) : gaya === "galeri" ? (
        <div className="grid grid-cols-2 gap-0.5 overflow-clip bg-white pb-0.5 lg:grid-cols-3">
          <AnimatePresence initial={false} mode="popLayout">
            {hasil.map((menu, n) => {
              const lebar = lebarGaleri(hasil.length, n);
              return (
                <motion.div
                  animate={{ opacity: 1, scale: 1 }}
                  className={`grid min-w-0 ${lebar.kartu}`}
                  exit={{ opacity: 0, scale: 0.94 }}
                  initial={{ opacity: 0, scale: 0.94 }}
                  key={menu.id}
                  layout="position"
                  transition={{ duration: 0.45, ease: HALUS }}
                >
                  <KartuGaleri
                    foto={lebar.foto}
                    menu={menu}
                    onBuka={() => onBuka(menu)}
                    onTambah={onTambah && ((foto) => onTambah(menu, foto))}
                    porsi={porsi(menu.id)}
                    sizes="(min-width: 1024px) 40vw, 60vw"
                  />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      ) : gaya === "rak" && hasil.length > 2 ? (
        // Satu atau dua menu memakai petak, karena rak akan kosong di sisi kanan.
        <div
          className={`grid grid-cols-2 gap-x-[clamp(1rem,3vw,3rem)] gap-y-12 pb-[clamp(3rem,6vw,6rem)] max-[359px]:grid-cols-1 ${rakTiga(hasil.length) ? "lg:grid-cols-3" : "lg:grid-cols-4"} ${tepi}`}
        >
          {hasil.map((m) => (
            <RakMenu key={m.id} {...isi(m)} />
          ))}
        </div>
      ) : gaya === "baris" ? (
        <div
          className={`grid gap-x-[clamp(2rem,5vw,5rem)] pb-[clamp(3rem,6vw,6rem)] ${hasil.length > 1 ? "xl:grid-cols-2" : ""} ${tepi}`}
        >
          {hasil.map((m) => (
            <BarisMenu key={m.id} {...isi(m)} />
          ))}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3">
          {hasil.map((menu, n) => {
            // Tiap baris berisi satu petak lebar dan satu petak sempit, bergantian sisi.
            const sendirian = n === hasil.length - 1 && n % 2 === 0;
            const lebar = sendirian || n % 4 === 0 || n % 4 === 3;
            return (
              <div
                className={`grid ${sendirian ? "md:col-span-2 lg:col-span-3" : lebar ? "lg:col-span-2" : ""}`}
                key={menu.id}
              >
                <PetakMenu lebar={lebar} nada={lebar ? 0 : 1} {...isi(menu)} />
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
