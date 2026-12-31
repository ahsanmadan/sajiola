"use client";

import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  PrinterIcon,
  SquareLock02Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { createPortal, flushSync } from "react-dom";
import {
  aturBatas,
  batalkanTanda,
  batasSekarang,
  gantiMenu,
  geserTanggal,
  ringkasHari,
  sisaJatah,
  tandaiKirim,
  tanggalIso,
  waktuKunci,
  type DataLangganan,
  type KirimanHari,
  type RingkasanHari,
} from "../../_usaha/langganan";
import { ID_USAHA } from "../../_usaha/pengaturan-usaha";
import { gayaTombolLain } from "../components/bagian-formulir";
import { DashboardSelect } from "../components/dashboard-select";
import { IsianDiTempat } from "../components/isian-di-tempat";
import { PilihJam } from "../components/pilih-jam";
import { useMenuCatalog } from "../menu/menu-catalog";
import { PilihMenu } from "../menu/pilih-menu/pilih-menu";
import { ubinPilih, type PilihanMenu } from "../menu/pilih-menu/pilihan-menu";
import {
  alamatRincian,
  formatHariTanggal,
  formatJam,
  FormulirIsian,
  gayaLabel,
  gayaTeksPanjang,
  kabari,
  tombolHitam,
  tombolPutih,
} from "./bagian";

/** Tombol tanda dan tombol urungkannya berbagi id, supaya fokus tetap di baris. */
const idTanda = (id: string) => `tanda-${id}`;
const fokuskan = (id: string) => document.getElementById(id)?.focus();
/** Dipakai saat tombol pembuka isian bisa hilang setelah tersimpan. */
export const fokuskanBilaHilang = (id: string) =>
  window.setTimeout(() => {
    if (document.activeElement === document.body) fokuskan(id);
  }, 250);

const kelompokJam = (kiriman: KirimanHari[]) => {
  const kelompok = new Map<string, KirimanHari[]>();
  for (const k of kiriman) {
    const jam = kelompok.get(k.jadwal.jam);
    if (jam) jam.push(k);
    else kelompok.set(k.jadwal.jam, [k]);
  }
  return [...kelompok];
};

export function Harian({
  data,
  kini,
  tanggal,
  onBuka,
  onBerubah,
  onGantiMenu,
}: {
  data: DataLangganan;
  kini: Date;
  tanggal: string;
  onBuka: (tanggal: string) => void;
  onBerubah: () => void;
  /** Membuka layar pilih menu untuk kiriman yang memasak menu itu. */
  onGantiMenu: (kiriman: KirimanHari[], pemicu: HTMLButtonElement) => void;
}) {
  const diam = useReducedMotion();
  /** "batas", atau id langganan yang sedang ditandai gagal. */
  const [terbuka, setTerbuka] = useState<string | null>(null);
  const arah = useRef(0);
  const hariIni = tanggalIso(kini);
  const ringkas = ringkasHari(data, tanggal, kini);
  const kunci = waktuKunci(data.batas, tanggal);
  const bisaDitandai = tanggal <= hariIni;

  function buka(tujuan: string) {
    arah.current = Math.sign(tujuan.localeCompare(tanggal));
    if (tujuan === tanggal) return;
    setTerbuka(null);
    onBuka(tujuan);
  }

  function tandai(kiriman: KirimanHari[], kabar: string, fokus: string) {
    setTerbuka(null);
    const ids = kiriman.map((k) => k.langganan.id);
    const berhasil = kabari(
      tandaiKirim(ID_USAHA, ids, tanggal, { status: "Terkirim" }),
      kabar,
      () => urungkan(ids),
    );
    // Dimuat ulang juga saat ditolak: bisa jadi sudah ditandai di tab lain.
    flushSync(onBerubah);
    if (berhasil) fokuskan(fokus);
  }

  function urungkan(ids: string[]) {
    kabari(batalkanTanda(ID_USAHA, ids, tanggal), "Tanda dibatalkan.");
    flushSync(onBerubah);
    fokuskan(idTanda(ids[0]!));
  }

  const angka = [
    { label: "Porsi dimasak", nilai: ringkas.porsi },
    {
      label: "Alamat",
      nilai: new Set(
        ringkas.kiriman.map((k) =>
          k.langganan.tujuan.alamatLengkap.trim().toLowerCase(),
        ),
      ).size,
    },
    { label: "Dilewati", nilai: ringkas.dilewati },
    { label: "Dijeda", nilai: ringkas.dijeda },
  ];

  return (
    <>
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
        <div className="flex items-center gap-1">
          <TombolGeser
            icon={ArrowLeft01Icon}
            label="Hari sebelumnya"
            onClick={() => buka(geserTanggal(tanggal, -1))}
          />
          <TombolGeser
            icon={ArrowRight01Icon}
            label="Hari berikutnya"
            onClick={() => buka(geserTanggal(tanggal, 1))}
          />
        </div>
        <h2 aria-live="polite" className="text-sm font-semibold text-ink">
          {formatHariTanggal(tanggal)}
        </h2>
        <div
          aria-label="Pilihan cepat tanggal"
          className="flex rounded-full bg-[#f0f1f0] p-0.5"
          role="group"
        >
          {[
            { label: "Hari ini", tujuan: hariIni },
            { label: "Besok", tujuan: geserTanggal(hariIni, 1) },
          ].map(({ label, tujuan }) => (
            <button
              aria-pressed={tanggal === tujuan}
              className={`h-7 cursor-pointer rounded-full px-3 text-xs font-medium focus-visible:outline-2 focus-visible:outline-accent max-md:h-10 ${
                tanggal === tujuan
                  ? "bg-white text-ink shadow-[0_1px_4px_rgba(0,0,0,0.18)]"
                  : "text-muted hover:text-ink"
              }`}
              key={label}
              onClick={() => buka(tujuan)}
              type="button"
            >
              {label}
            </button>
          ))}
        </div>
        <button
          aria-expanded={terbuka === "batas"}
          className={`${tombolPutih} sm:ml-auto`}
          onClick={() => setTerbuka(terbuka === "batas" ? null : "batas")}
          type="button"
        >
          {ringkas.terkunci ? (
            <>
              <HugeiconsIcon
                aria-hidden="true"
                icon={SquareLock02Icon}
                size={14}
                strokeWidth={1.5}
              />
              Terkunci
            </>
          ) : (
            `Bisa diubah sampai ${kunci.toLocaleDateString("id-ID", { weekday: "long" })}, ${formatJam(kunci.toTimeString().slice(0, 5))}`
          )}
        </button>
      </div>
      <IsianDiTempat
        buka={terbuka === "batas"}
        className="mt-3 rounded-xl"
        judul="Batas perubahan"
        onTutup={() => setTerbuka(null)}
      >
        <FormulirBatas
          data={data}
          onBerubah={onBerubah}
          onTutup={() => setTerbuka(null)}
        />
      </IsianDiTempat>

      <motion.div
        animate={{ opacity: 1, x: 0 }}
        initial={diam || arah.current === 0 ? false : { opacity: 0, x: arah.current * 16 }}
        key={tanggal}
        transition={{ duration: 0.2, ease: [0.2, 0.8, 0, 1] }}
      >
        <dl className="mt-4 grid grid-cols-2 gap-y-3 text-[13px] sm:grid-cols-4">
          {angka.map(({ label, nilai }) => (
            <div
              className="border-l border-line px-3 first:border-l-0 first:pl-0 max-sm:odd:border-l-0 max-sm:odd:pl-0"
              key={label}
            >
              <dt className="text-muted">{label}</dt>
              <dd className="mt-1 text-xl font-semibold text-ink tabular-nums">
                {nilai}
              </dd>
            </div>
          ))}
        </dl>

        {ringkas.kiriman.length === 0 ? (
          <p className="mt-6 border-t border-line py-10 text-center text-sm text-muted">
            Tidak ada kiriman pada tanggal ini.
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[320px_minmax(0,1fr)]">
            <section aria-labelledby="judul-dapur" className="min-w-0">
              <div className="flex min-h-7 items-center justify-between gap-2">
                <h3
                  className="text-sm font-semibold text-ink focus-visible:rounded focus-visible:outline-2 focus-visible:outline-accent"
                  id="judul-dapur"
                  tabIndex={-1}
                >
                  Dapur
                </h3>
                <button
                  className={tombolPutih}
                  onClick={() => window.print()}
                  type="button"
                >
                  <HugeiconsIcon
                    aria-hidden="true"
                    icon={PrinterIcon}
                    size={14}
                    strokeWidth={1.5}
                  />
                  Cetak
                </button>
              </div>
              <ul className="mt-2 border-t border-line">
                {ringkas.dapur.map((baris) => (
                  <li
                    className="flex items-start justify-between gap-3 border-b border-line py-2.5 text-[13px] leading-5"
                    key={baris.menu}
                  >
                    <div className="min-w-0 wrap-anywhere">
                      <p className="font-medium text-ink">{baris.menu}</p>
                      {baris.catatan.map((c) => (
                        <p className="text-muted" key={c.teks}>
                          {c.porsi} porsi: {c.teks}
                        </p>
                      ))}
                      {ringkas.terkunci ? null : (
                        <button
                          aria-label={`Ganti menu ${baris.menu}`}
                          className={`${tombolPutih} mt-2`}
                          onClick={(e) =>
                            onGantiMenu(
                              ringkas.kiriman.filter((k) => k.menu === baris.menu),
                              e.currentTarget,
                            )
                          }
                          type="button"
                        >
                          Ganti menu
                        </button>
                      )}
                    </div>
                    <p className="shrink-0 font-semibold text-ink tabular-nums">
                      {baris.porsi} porsi
                    </p>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="judul-kirim" className="min-w-0">
              <div className="flex min-h-7 flex-wrap items-center justify-between gap-x-3">
                <h3 className="text-sm font-semibold text-ink" id="judul-kirim">
                  Kirim
                </h3>
                {bisaDitandai ? null : (
                  <p className="text-xs leading-5 text-muted">
                    Bisa ditandai mulai hari kirim.
                  </p>
                )}
              </div>
              {kelompokJam(ringkas.kiriman).map(([jam, kiriman]) => {
                const sisa = kiriman.filter((k) => !k.jadwal.catatan);
                return (
                  <div className="mt-2" key={jam}>
                    <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 rounded-lg bg-[#f3f4f3] px-3 py-1.5">
                      <h4
                        className="text-[13px] font-medium text-ink focus-visible:outline-2 focus-visible:outline-accent"
                        id={`jam-${jam}`}
                        tabIndex={-1}
                      >
                        Pukul {formatJam(jam)}
                        <span className="font-normal text-muted">
                          {" "}
                          · {kiriman.length} kiriman
                        </span>
                      </h4>
                      {bisaDitandai && sisa.length > 1 ? (
                        <button
                          className={tombolPutih}
                          onClick={() =>
                            tandai(
                              sisa,
                              `${sisa.length} kiriman ditandai terkirim.`,
                              `jam-${jam}`,
                            )
                          }
                          type="button"
                        >
                          Tandai semua terkirim
                        </button>
                      ) : null}
                    </div>
                    <ul>
                      {kiriman.map((k) => (
                        <BarisKirim
                          bisaDitandai={bisaDitandai}
                          key={k.langganan.id}
                          kiriman={k}
                          gagalTerbuka={terbuka === k.langganan.id}
                          onGagal={() =>
                            setTerbuka(terbuka === k.langganan.id ? null : k.langganan.id)
                          }
                          onTerkirim={() =>
                            tandai(
                              [k],
                              `Kiriman ${k.langganan.pelanggan.nama} terkirim.`,
                              idTanda(k.langganan.id),
                            )
                          }
                          onUrungkan={() => urungkan([k.langganan.id])}
                        >
                          <IsianDiTempat
                            buka={terbuka === k.langganan.id && !k.jadwal.catatan}
                            className="rounded-xl"
                            judul={`Kiriman ${k.langganan.pelanggan.nama} gagal`}
                            onTutup={() => setTerbuka(null)}
                          >
                            <FormulirGagal
                              kiriman={k}
                              onBerubah={onBerubah}
                              onTutup={() => {
                                setTerbuka(null);
                                // Tombol Gagal sudah hilang bila tersimpan, jadi fokus ke gantinya.
                                fokuskanBilaHilang(idTanda(k.langganan.id));
                              }}
                              onUrungkan={() => urungkan([k.langganan.id])}
                              tanggal={tanggal}
                            />
                          </IsianDiTempat>
                        </BarisKirim>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </section>
          </div>
        )}
      </motion.div>

      <LembarCetak ringkas={ringkas} tanggal={tanggal} />
    </>
  );
}

function TombolGeser({
  icon,
  label,
  onClick,
}: {
  icon: typeof ArrowLeft01Icon;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      aria-label={label}
      className="grid size-7 cursor-pointer place-items-center rounded-full border border-line bg-white text-ink hover:bg-[#f5f7f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-md:size-10"
      onClick={onClick}
      type="button"
    >
      <HugeiconsIcon aria-hidden="true" icon={icon} size={16} strokeWidth={1.5} />
    </button>
  );
}

function BarisKirim({
  kiriman: { langganan, jadwal },
  bisaDitandai,
  gagalTerbuka,
  onTerkirim,
  onGagal,
  onUrungkan,
  children,
}: {
  kiriman: KirimanHari;
  bisaDitandai: boolean;
  gagalTerbuka: boolean;
  /** Isian alasan gagal, terbuka di bawah baris ini. */
  children: ReactNode;
  onTerkirim: () => void;
  onGagal: () => void;
  onUrungkan: () => void;
}) {
  const diam = useReducedMotion();
  const { nama } = langganan.pelanggan;
  const { catatan } = jadwal;
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-3 py-2.5 text-[13px] leading-5">
      <div className="min-w-48 flex-1 basis-0 wrap-anywhere">
        <Link
          className="font-medium text-ink no-underline hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-accent"
          href={alamatRincian(langganan.id)}
        >
          {nama}
        </Link>
        <p className="line-clamp-2 text-muted">{langganan.tujuan.alamatLengkap}</p>
        {langganan.catatan ? (
          <p className="text-[#6b4700]">Pantangan: {langganan.catatan}</p>
        ) : null}
      </div>
      <p className="w-28 shrink-0 max-sm:w-auto">
        <span className="font-semibold text-ink tabular-nums">
          {jadwal.porsi} porsi
        </span>
        <span className="block text-muted max-sm:inline max-sm:before:content-[',_']">
          sisa {sisaJatah(langganan)}
        </span>
      </p>
      <div className="flex items-center gap-2 sm:ml-auto sm:w-56 sm:justify-end">
        {catatan ? (
          <>
            <motion.span
              animate={{ opacity: 1, scale: 1 }}
              className={`inline-flex min-w-0 items-center gap-1 text-xs font-medium ${
                catatan.status === "Terkirim" ? "text-[#14532d]" : "text-[#8e1f1f]"
              }`}
              initial={diam ? false : { opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
            >
              <HugeiconsIcon
                aria-hidden="true"
                className="shrink-0"
                icon={catatan.status === "Terkirim" ? Tick02Icon : Cancel01Icon}
                size={16}
                strokeWidth={2}
              />
              <span className="wrap-anywhere">
                {catatan.status}
                {catatan.status === "Gagal"
                  ? `: ${catatan.alasan}. ${catatan.terpakai > 0 ? "Jatah terpakai" : "Jatah tetap ada"}`
                  : ""}
              </span>
            </motion.span>
            <button
              aria-label={`Urungkan tanda ${nama}`}
              className={tombolPutih}
              id={idTanda(langganan.id)}
              onClick={onUrungkan}
              type="button"
            >
              Urungkan
            </button>
          </>
        ) : bisaDitandai ? (
          <>
            <button
              aria-label={`Tandai ${nama} terkirim`}
              className={tombolHitam}
              id={idTanda(langganan.id)}
              onClick={onTerkirim}
              type="button"
            >
              Terkirim
            </button>
            <button
              aria-expanded={gagalTerbuka}
              aria-label={`Tandai ${nama} gagal`}
              className={tombolPutih}
              onClick={onGagal}
              type="button"
            >
              Gagal
            </button>
          </>
        ) : null}
      </div>
      <div className="basis-full empty:hidden">{children}</div>
    </li>
  );
}

function FormulirBatas({
  data,
  onTutup,
  onBerubah,
}: {
  data: DataLangganan;
  onTutup: () => void;
  onBerubah: () => void;
}) {
  const [jam, setJam] = useState(batasSekarang(data));
  return (
    <FormulirIsian
      onSimpan={() => {
        const hasil = aturBatas(ID_USAHA, jam);
        if (hasil.galat) return hasil.galat;
        kabari(hasil, `Batas perubahan pukul ${formatJam(jam)}.`);
        onBerubah();
        return null;
      }}
      onTutup={onTutup}
      simpan="Simpan batas"
    >
      <p className="text-[13px] leading-5 text-muted">
        Jadwal terkunci pada jam ini, sehari sebelum kirim. Jadwal yang sudah
        terkunci tidak berubah.
      </p>
      <div className={gayaLabel}>
        <label htmlFor="jam-batas">Jam batas, sehari sebelum kirim</label>
        <PilihJam className="mt-1.5 max-w-48" id="jam-batas" nilai={jam} onUbah={setJam} />
      </div>
    </FormulirIsian>
  );
}

/** Menggantikan isi halaman, jadi dirender pemilik halamannya. */
export function GantiMenu({
  data,
  kiriman,
  tanggal,
  onTutup,
  onBerubah,
}: {
  data: DataLangganan;
  kiriman: KirimanHari[];
  tanggal: string;
  onTutup: () => void;
  onBerubah: () => void;
}) {
  const { menus, categories, ready } = useMenuCatalog();
  // Dua paket bisa memasak menu yang sama pada satu tanggal.
  const paket = [
    ...new Map(
      kiriman.map(({ langganan }) => [langganan.paket.menuId, langganan.paket]),
    ).values(),
  ];
  const [menuId, setMenuId] = useState(paket[0]?.menuId ?? "");
  const [pilihan, setPilihan] = useState<PilihanMenu>({});
  // Layarnya ditutup lewat riwayat, lalu perubahannya diterapkan saat selesai tertutup.
  const kembaliKePaket = useRef(false);
  const dipilih = paket.find((p) => p.menuId === menuId);
  const diganti = data.menu.some(
    (m) => m.tanggal === tanggal && m.menuId === menuId,
  );
  const ubin = ubinPilih(
    menus.filter((m) => m.status === "Aktif" && m.id !== menuId),
    categories,
  );

  function ganti(nama: string | null) {
    kabari(
      gantiMenu(ID_USAHA, tanggal, menuId, nama),
      nama === null ? "Menu paket dipakai lagi." : "Menu diganti.",
    );
    // Dimuat ulang juga saat ditolak: jadwalnya bisa baru saja terkunci.
    onBerubah();
    onTutup();
  }

  return (
    <PilihMenu
      catatan={
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <p className="min-w-0 flex-1 basis-72 text-[13px] leading-5 text-muted">
            Berlaku untuk semua pelanggan paket {dipilih?.nama} pada{" "}
            {formatHariTanggal(tanggal)} saja.
          </p>
          {paket.length > 1 ? (
            <DashboardSelect
              alignItemWithTrigger={false}
              className="w-56 max-w-full"
              id="paket-diganti"
              label="Paket yang diganti"
              onChange={(nilai) => {
                setMenuId(nilai);
                setPilihan({});
              }}
              options={paket.map((p) => ({ value: p.menuId, label: p.nama }))}
              value={menuId}
            />
          ) : null}
          {diganti ? (
            <button
              className={gayaTombolLain}
              onClick={() => {
                kembaliKePaket.current = true;
                window.history.back();
              }}
              type="button"
            >
              Kembali ke menu paket
            </button>
          ) : null}
        </div>
      }
      judul="Ganti menu"
      kosong={{
        keterangan: "Belum ada menu Aktif lain di katalog.",
        tautan: "Tambah menu",
        href: "/dashboard/menu/baru",
      }}
      labelKembali="Kembali ke Langganan"
      labelTambah="Ganti menu"
      mode="satu"
      onPilihan={setPilihan}
      onTambah={() => {
        const baru = menus.find((m) => pilihan[m.id]);
        if (baru) ganti(baru.name);
        else onTutup();
      }}
      onTutup={() => (kembaliKePaket.current ? ganti(null) : onTutup())}
      pilihan={pilihan}
      siap={ready}
      tulisRingkasan={([satu]) => satu?.menu.name ?? ""}
      ubin={ubin}
    />
  );
}

function FormulirGagal({
  kiriman: { langganan, jadwal },
  tanggal,
  onTutup,
  onBerubah,
  onUrungkan,
}: {
  kiriman: KirimanHari;
  tanggal: string;
  onTutup: () => void;
  onBerubah: () => void;
  onUrungkan: () => void;
}) {
  const [alasan, setAlasan] = useState("");
  const [hangus, setHangus] = useState(false);
  return (
    <FormulirIsian
      onSimpan={() => {
        const hasil = tandaiKirim(ID_USAHA, [langganan.id], tanggal, {
          status: "Gagal",
          alasan,
          hangus,
        });
        if (hasil.galat) return hasil.galat;
        kabari(
          hasil,
          `Kiriman ${langganan.pelanggan.nama} ditandai gagal.`,
          onUrungkan,
        );
        onBerubah();
        return null;
      }}
      onTutup={onTutup}
      simpan="Tandai gagal"
    >
      <label className={gayaLabel}>
        Alasan
        <textarea
          className={`${gayaTeksPanjang} mt-1.5`}
          maxLength={300}
          onChange={(e) => setAlasan(e.target.value)}
          value={alasan}
        />
      </label>
      <fieldset className="m-0 grid gap-1 border-0 p-0">
        <legend className={`${gayaLabel} mb-1 p-0`}>
          Jatah {jadwal.porsi} porsi
        </legend>
        {[
          { nilai: false, label: "Jatah tetap ada" },
          {
            nilai: true,
            label: "Jatah dianggap terpakai, karena pelanggan",
          },
        ].map(({ nilai, label }) => (
          <label
            className="flex min-h-8 cursor-pointer items-center gap-2 text-[13px] leading-5 text-ink max-md:min-h-10"
            key={label}
          >
            <input
              checked={hangus === nilai}
              className="size-4 shrink-0 cursor-pointer"
              name={`jatah-gagal-${langganan.id}`}
              onChange={() => setHangus(nilai)}
              type="radio"
            />
            {label}
          </label>
        ))}
      </fieldset>
    </FormulirIsian>
  );
}

/**
 * Lembar khusus cetak di luar kerangka dashboard, supaya sidebar tidak ikut dan
 * daftar panjang tidak terpotong di satu halaman.
 */
function LembarCetak({
  tanggal,
  ringkas,
}: {
  tanggal: string;
  ringkas: RingkasanHari;
}) {
  return createPortal(
    <div
      className="hidden p-4 text-[12px] leading-5 text-black print:block"
      data-cetak=""
    >
      <style>{`@media print { body > :not([data-cetak]) { display: none !important; } body { background: #fff !important; } }`}</style>
      <h1 className="text-lg font-semibold">
        {formatHariTanggal(tanggal)}, {ringkas.porsi} porsi
      </h1>
      <h2 className="mt-4 text-sm font-semibold">Dapur</h2>
      <ul>
        {ringkas.dapur.map((baris) => (
          <li className="break-inside-avoid border-b border-[#999] py-1" key={baris.menu}>
            <strong>{baris.porsi} porsi</strong> {baris.menu}
            {baris.catatan.map((c) => (
              <div key={c.teks}>
                {c.porsi} porsi: {c.teks}
              </div>
            ))}
          </li>
        ))}
      </ul>
      {kelompokJam(ringkas.kiriman).map(([jam, kiriman]) => (
        <section key={jam}>
          <h2 className="mt-4 text-sm font-semibold">Kirim pukul {formatJam(jam)}</h2>
          <ul>
            {kiriman.map(({ langganan, jadwal, menu }) => (
              <li
                className="flex break-inside-avoid gap-3 border-b border-[#999] py-1"
                key={langganan.id}
              >
                <span aria-hidden="true" className="mt-1 size-3 shrink-0 border border-black" />
                <span className="min-w-0 wrap-anywhere">
                  <strong>
                    {langganan.tujuan.penerima || langganan.pelanggan.nama}
                  </strong>
                  , {jadwal.porsi} porsi {menu}
                  <br />
                  {langganan.tujuan.alamatLengkap}
                  {langganan.tujuan.patokan
                    ? `. Patokan: ${langganan.tujuan.patokan}`
                    : ""}
                  {langganan.tujuan.noHp || langganan.pelanggan.noHp
                    ? `. ${langganan.tujuan.noHp || langganan.pelanggan.noHp}`
                    : ""}
                  {langganan.catatan ? (
                    <>
                      <br />
                      Pantangan: {langganan.catatan}
                    </>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>,
    document.body,
  );
}
