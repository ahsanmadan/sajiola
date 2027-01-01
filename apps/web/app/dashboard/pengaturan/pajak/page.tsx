"use client";

import { TaxesIcon } from "@hugeicons/core-free-icons";
import { motion } from "motion/react";
import {
  batasAturan,
  muatAturan,
  simpanAturan,
  type AturanPajak,
} from "../../../_usaha/aturan-usaha";
import { ID_USAHA } from "../../../_usaha/pengaturan-usaha";
import { hitungPajak } from "../../../_usaha/pesanan";
import { Segmen } from "../../components/segmen";
import { useMenuCatalog } from "../../menu/menu-catalog";
import { formatRupiah } from "../../menu/menu-utils";
import { BilahSimpan } from "../../toko-online/bilah-simpan";
import { AngkaGulir, Geser, HalamanPengaturan } from "../components/kerangka";
import { Sakelar } from "../components/potongan";
import { useDraf } from "../components/use-draf";
import { RangkaLayar } from "../../components/rangka";

const muat = () => muatAturan(ID_USAHA).pajak;
const persen = (n: number) => `${String(n).replace(".", ",")}%`;
const menuContoh = [
  { id: "c1", name: "Ayam madu", price: 38_000, taxable: true },
  { id: "c2", name: "Sayur asem", price: 18_000, taxable: true },
  { id: "c3", name: "Kue basah", price: 12_000, taxable: true },
];
/** Batang disisakan ruang, supaya pajak yang ditambahkan terlihat memanjang. */
const RUANG = 1 + batasAturan.tarif / 100;
const BARIS_MAKSIMAL = 8;

function bagi(harga: number, kena: boolean, p: AturanPajak) {
  const pajak = p.aktif && kena ? hitungPajak(harga, p) : 0;
  return p.termasuk
    ? { untukmu: harga - pajak, pajak, dibayar: harga }
    : { untukmu: harga, pajak, dibayar: harga + pajak };
}

export default function PengaturanPajak() {
  const { isi, ubah, berubah, buang, selesai } = useDraf(muat);
  const { menus } = useMenuCatalog();
  const berharga = menus.filter((m) => m.price > 0);
  const contoh = berharga.length === 0;
  const daftar = contoh ? menuContoh : berharga;
  const utama = daftar.find((m) => m.taxable) ?? daftar[0]!;
  const lain = daftar.filter((m) => m !== utama);
  const hasil = isi ? bagi(utama.price, utama.taxable, isi) : null;
  const lebar = (n: number) => `${(n / (utama.price * RUANG)) * 100}%`;
  const alir = { duration: 0.35, ease: [0.22, 1, 0.36, 1] } as const;

  return (
    <HalamanPengaturan
      aksi={
        isi ? (
          <div className="flex items-center gap-2.5 text-[13px] text-ink">
            <span aria-hidden="true">Kenakan pajak</span>
            <Sakelar
              checked={isi.aktif}
              label="Kenakan pajak"
              onChange={(aktif) => ubah({ aktif })}
            />
          </div>
        ) : null
      }
      ikon={TaxesIcon}
      judul="Pajak"
      rangka={<RangkaLayar label="Memuat pajak" />}
      siap={isi !== null}
    >
      {isi && hasil ? (
        <>
          <div className="mt-2 mb-6.5 flex flex-wrap items-center justify-between gap-4">
            <h2 className="min-w-0 text-[22px] leading-7 font-semibold tracking-[-0.02em] text-balance text-ink wrap-anywhere">
              Dari satu porsi {utama.name}
            </h2>
            <Segmen
              label="Harga di menu"
              nilai={isi.termasuk ? "termasuk" : "tambah"}
              onUbah={(v) => ubah({ termasuk: v === "termasuk" })}
              pilihan={[
                { nilai: "termasuk", label: "Sudah termasuk" },
                { nilai: "tambah", label: "Pajak ditambahkan" },
              ]}
            />
          </div>

          <motion.div
            animate={{ clipPath: "inset(0 0% 0 0 round 22px)" }}
            className="flex h-32 bg-[repeating-linear-gradient(135deg,#f1f4f1_0_8px,#e6eae6_8px_16px)] max-md:h-26"
            initial={{ clipPath: "inset(0 100% 0 0 round 22px)" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div
              animate={{ width: lebar(hasil.untukmu) }}
              className="flex min-w-0 flex-col justify-between overflow-hidden bg-accent p-5 text-white max-md:p-4"
              initial={false}
              transition={alir}
            >
              <span className="text-[13px]">Untukmu</span>
              <AngkaGulir className="text-[30px] leading-9 font-semibold tracking-[-0.02em] max-md:text-[23px] max-md:leading-8">
                {formatRupiah(hasil.untukmu)}
              </AngkaGulir>
            </motion.div>
            <motion.div
              animate={{ width: lebar(hasil.pajak) }}
              className="bg-[#f2c14e]"
              initial={false}
              transition={alir}
            />
          </motion.div>
          <motion.div
            animate={{ width: lebar(hasil.dibayar) }}
            className="flex min-w-[260px] gap-1 pt-2.5 text-[13px] leading-5 text-[#4a4a4a]"
            initial={false}
            transition={alir}
          >
            <div className="flex-1 border-t-2 border-ink pt-2">
              <AngkaGulir className="text-[17px] leading-6 font-semibold text-ink">
                {formatRupiah(hasil.dibayar)}
              </AngkaGulir>
              <p>dibayar pelanggan</p>
            </div>
            <div className={`min-w-23 border-t-2 pt-2 text-right ${hasil.pajak > 0 ? "border-[#b98411]" : "border-line"}`}>
              <AngkaGulir className="text-[17px] leading-6 font-semibold text-ink">
                {formatRupiah(hasil.pajak)}
              </AngkaGulir>
              <p>pajak</p>
            </div>
          </motion.div>

          <div className="mt-8.5 flex flex-wrap items-center gap-x-4.5 gap-y-1">
            <label className="text-[15px] font-semibold text-ink" htmlFor="tarif">
              Tarif pajak
            </label>
            <div className="min-w-0 flex-1 max-md:order-last max-md:basis-full">
              <Geser
                aria-valuetext={persen(isi.tarif)}
                disabled={!isi.aktif}
                id="tarif"
                langkah={0.5}
                maks={batasAturan.tarif}
                nilai={isi.tarif}
                onUbah={(tarif) => ubah({ tarif })}
              />
            </div>
            <output
              className="min-w-18 text-right text-[22px] font-semibold text-ink tabular-nums max-md:ml-auto"
              htmlFor="tarif"
            >
              {persen(isi.tarif)}
            </output>
          </div>
          <p className="mt-1 text-[13px] leading-5 text-[#4a4a4a]">
            {isi.aktif
              ? "Isi tarif sesuai ketentuan daerahmu. Pesanan yang sudah masuk tidak berubah."
              : "Pajak sedang tidak dikenakan. Nyalakan sakelar di atas untuk mengatur tarifnya."}
          </p>

          <div className="mt-6.5 flex min-h-13 items-center justify-between gap-4 border-y border-[#e9ece9] py-2 text-[13px] text-ink">
            <span aria-hidden="true">Ongkir ikut dikenai pajak</span>
            <Sakelar
              aktif={isi.aktif}
              checked={isi.ongkir}
              label="Ongkir ikut dikenai pajak"
              onChange={(ongkir) => ubah({ ongkir })}
            />
          </div>

          {lain.length > 0 ? (
            <>
              <h2 className="mt-8 text-[15px] leading-6 font-semibold text-ink">
                Pengaruhnya ke menu lain
              </h2>
              {contoh ? (
                <p className="text-[13px] leading-5 text-[#4a4a4a]">
                  Menumu belum ada, jadi nama dan harga di halaman ini contoh.
                </p>
              ) : null}
              <table className="mt-2 w-full border-collapse text-right text-[13px] leading-5 text-ink">
                <thead className="text-[#616161]">
                  <tr className="border-b border-[#e9ece9]">
                    <th className="py-2.5 text-left font-normal" scope="col">
                      Menu
                    </th>
                    <th className="py-2.5 font-normal max-md:hidden" scope="col">
                      Untukmu
                    </th>
                    <th className="py-2.5 font-normal" scope="col">
                      Pajak
                    </th>
                    <th className="py-2.5 pl-3 font-normal" scope="col">
                      Dibayar pelanggan
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {lain.slice(0, BARIS_MAKSIMAL).map((m) => {
                    const h = bagi(m.price, m.taxable, isi);
                    return (
                      <tr className="border-b border-[#e9ece9]" key={m.id}>
                        <th className="py-3 text-left font-normal wrap-anywhere" scope="row">
                          {m.name}
                        </th>
                        <td className="py-3 max-md:hidden">
                          <AngkaGulir>{formatRupiah(h.untukmu)}</AngkaGulir>
                        </td>
                        <td className="py-3">
                          {m.taxable ? (
                            <AngkaGulir>{formatRupiah(h.pajak)}</AngkaGulir>
                          ) : (
                            <span className="text-[#616161]">Bebas pajak</span>
                          )}
                        </td>
                        <td className="py-3 pl-3 font-medium">
                          <AngkaGulir>{formatRupiah(h.dibayar)}</AngkaGulir>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {lain.length > BARIS_MAKSIMAL ? (
                <p className="mt-2 text-[13px] text-[#4a4a4a]">
                  {lain.length - BARIS_MAKSIMAL} menu lain memakai hitungan yang sama.
                </p>
              ) : null}
            </>
          ) : null}
          <BilahSimpan
            berubah={berubah}
            onBuang={buang}
            onSimpan={() => selesai(simpanAturan(ID_USAHA, { pajak: isi }))}
          />
        </>
      ) : null}
    </HalamanPengaturan>
  );
}
