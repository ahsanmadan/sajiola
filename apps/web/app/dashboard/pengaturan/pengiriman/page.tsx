"use client";

import {
  Clock01Icon,
  Delete02Icon,
  Location01Icon,
  MapsGlobal01Icon,
  NoteEditIcon,
  PlusSignIcon,
  Store01Icon,
  TruckDeliveryIcon,
  UserMultiple02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import {
  batasAturan,
  muatAturan,
  simpanAturan,
  type AreaKirim,
  type AturanPengiriman,
} from "../../../_usaha/aturan-usaha";
import { ID_USAHA } from "../../../_usaha/pengaturan-usaha";
import {
  angkaSaja,
  gayaTombolIkon,
  IsianRupiah,
  tulisRupiah,
} from "../../components/bagian-formulir";
import { PilihJam } from "../../components/pilih-jam";
import { BilahSimpan } from "../../toko-online/bilah-simpan";
import { BarisUbah } from "../components/baris-ubah";
import { HalamanPengaturan, Keping } from "../components/kerangka";
import {
  Bagian,
  Catatan,
  gayaIsian,
  gayaTeksPanjang,
  Kartu,
  TombolPil,
} from "../components/potongan";
import { useDraf } from "../components/use-draf";

/** Tarif sebagai teks, supaya isian kosong berbeda dari 0. `null` berarti tidak tetap. */
type Area = Omit<AreaKirim, "tarif"> & { tarif: string | null };
type Isi = Omit<AturanPengiriman, "area"> & { area: Area[] };

const jamTeks = (jam: string) => jam.replace(":", ".");

const muatPengiriman = (): Isi => {
  const { pengiriman } = muatAturan(ID_USAHA);
  return {
    ...pengiriman,
    area: pengiriman.area.map((a) => ({
      ...a,
      tarif: a.tarif === null ? null : tulisRupiah(String(a.tarif)),
    })),
  };
};

function periksaArea(a: Area, semua: Area[]): string | null {
  const nama = a.nama.trim().toLocaleLowerCase("id-ID");
  if (!nama) return "Isi nama area.";
  if (semua.some((x) => x.id !== a.id && x.nama.trim().toLocaleLowerCase("id-ID") === nama))
    return "Nama area ini sudah dipakai.";
  if (a.tarif === "") return "Isi ongkir, atau 0 bila gratis.";
  if (a.tarif !== null && Number(angkaSaja(a.tarif)) > batasAturan.ongkir)
    return "Ongkir paling besar Rp10.000.000.";
  return null;
}

const tulisTarif = (tarif: string | null) =>
  tarif === null
    ? "Ongkir diisi di setiap pesanan"
    : Number(angkaSaja(tarif)) === 0
      ? "Ongkir gratis"
      : `Rp${tarif} sekali kirim`;

export default function PengaturanPengiriman() {
  const { isi, ubah, berubah, buang, selesai } = useDraf(muatPengiriman);
  /** Baris yang sedang diubah, beserta isian sebelum dibuka. */
  const [buka, setBuka] = useState<{ kunci: string; lama: Isi } | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [baru, setBaru] = useState<string | null>(null);

  const pasang = (sebagian: Partial<Isi>) => {
    setGalat(null);
    ubah(sebagian);
  };

  /** Salah bila baris yang terbuka belum benar, jadi tetap terbuka. */
  function tutup(): boolean {
    if (!buka || !isi) return true;
    const area = isi.area.find((a) => a.id === buka.kunci);
    const pesan = area
      ? periksaArea(area, isi.area)
      : buka.kunci === "jam" && isi.jam.length === 0
        ? "Tambahkan paling sedikit satu jam."
        : null;
    setGalat(pesan);
    if (pesan) return false;
    setBaru(JSON.stringify(isi) === JSON.stringify(buka.lama) ? null : buka.kunci);
    setBuka(null);
    return true;
  }

  function batal() {
    if (buka) ubah(buka.lama);
    setGalat(null);
    setBuka(null);
  }

  function simpan() {
    if (!isi || !tutup()) return false;
    const berhasil = simpanAturan(ID_USAHA, {
      pengiriman: {
        ...isi,
        area: isi.area.map((a) => ({
          ...a,
          tarif: a.tarif === null ? null : Number(angkaSaja(a.tarif)),
        })),
      },
    });
    if (berhasil) setBaru(null);
    return selesai(berhasil, muatPengiriman);
  }

  if (!isi) {
    return (
      <HalamanPengaturan ikon={TruckDeliveryIcon} judul="Pengiriman" sempit siap={false}>
        {null}
      </HalamanPengaturan>
    );
  }

  const sifat = (kunci: string) => ({
    baru: baru === kunci,
    buka: buka?.kunci === kunci,
    galat,
    onBatal: batal,
    onBuka: () => {
      if (tutup()) setBuka({ kunci, lama: isi });
    },
    onSelesai: tutup,
    redup: buka !== null && buka.kunci !== kunci,
  });

  function tambahArea() {
    if (!isi || !tutup()) return;
    const id = crypto.randomUUID();
    setBuka({ kunci: id, lama: isi });
    ubah({ area: [...isi.area, { id, nama: "", cakupan: "", tarif: "" }] });
  }

  return (
    <HalamanPengaturan ikon={TruckDeliveryIcon} judul="Pengiriman" sempit siap>
      <Bagian
        aksi={
          isi.area.length < batasAturan.area ? (
            <TombolPil onClick={tambahArea}>
              <HugeiconsIcon aria-hidden="true" icon={PlusSignIcon} size={14} strokeWidth={2} />
              Tambah area
            </TombolPil>
          ) : null
        }
        judul="Area dan ongkir"
        keterangan="Pelanggan memilih area di checkout, lalu ongkirnya langsung masuk ke total pesanan acara."
      >
        <Kartu>
          {isi.area.length === 0 ? (
            <div className="flex items-center gap-3.5 px-4 py-3 text-[13px] leading-5">
              <IkonBaris ikon={Location01Icon} />
              <div>
                <p className="text-[#101010]">Belum ada area</p>
                <p className="text-[#616161]">
                  Semua alamat boleh memesan, dan ongkirnya kamu isi di setiap pesanan.
                </p>
              </div>
            </div>
          ) : null}
          {isi.area.map((a) => {
            const pasangArea = (sebagian: Partial<Area>) =>
              pasang({ area: isi.area.map((x) => (x.id === a.id ? { ...x, ...sebagian } : x)) });
            return (
              <BarisUbah
                {...sifat(a.id)}
                ikon={Location01Icon}
                key={a.id}
                label={a.nama.trim() || "Area baru"}
                nilai={[tulisTarif(a.tarif), a.cakupan.trim()].filter(Boolean).join(", ")}
              >
                <div className="grid gap-3 text-[13px] leading-5 text-[#101010]">
                  <label className="grid gap-1.5">
                    Nama area
                    <input
                      autoComplete="off"
                      className={gayaIsian}
                      maxLength={batasAturan.nama}
                      onChange={(e) => pasangArea({ nama: e.target.value })}
                      placeholder="Contoh: Kota Bandung"
                      value={a.nama}
                    />
                  </label>
                  <label className="grid gap-1.5">
                    Yang termasuk area ini
                    <input
                      autoComplete="off"
                      className={gayaIsian}
                      maxLength={batasAturan.cakupan}
                      onChange={(e) => pasangArea({ cakupan: e.target.value })}
                      placeholder="Boleh kosong. Contoh: Coblong, Sukajadi, Cidadap"
                      value={a.cakupan}
                    />
                  </label>
                  <div>
                    <p className="mb-1.5">Ongkir sekali kirim</p>
                    <Keping
                      label={`Cara menghitung ongkir ${a.nama}`}
                      nama={`tarif-${a.id}`}
                      nilai={a.tarif === null ? "nanti" : "tetap"}
                      onUbah={(v) => pasangArea({ tarif: v === "nanti" ? null : "" })}
                      pilihan={[
                        { nilai: "tetap", label: "Tarif tetap" },
                        { nilai: "nanti", label: "Diisi di setiap pesanan" },
                      ]}
                    />
                    {a.tarif === null ? null : (
                      <IsianRupiah
                        aria-invalid={galat && a.nama.trim() ? true : undefined}
                        aria-label={`Ongkir ${a.nama || "area baru"}`}
                        className="mt-2 max-w-52"
                        nilai={a.tarif}
                        onUbah={(tarif) => pasangArea({ tarif })}
                      />
                    )}
                  </div>
                  <div>
                    <TombolPil
                      onClick={() => {
                        setGalat(null);
                        setBuka(null);
                        ubah({ area: isi.area.filter((x) => x.id !== a.id) });
                      }}
                    >
                      Hapus area
                    </TombolPil>
                  </div>
                </div>
              </BarisUbah>
            );
          })}
          {isi.area.length > 0 ? (
            <BarisUbah
              {...sifat("luar")}
              ikon={MapsGlobal01Icon}
              label="Alamat di luar area"
              nilai={isi.luarArea ? "Boleh memesan, ongkir diisi di pesanannya" : "Tidak dilayani"}
            >
              <Keping
                label="Alamat di luar area"
                nama="luar-area"
                nilai={isi.luarArea ? "ya" : "tidak"}
                onUbah={(v) => pasang({ luarArea: v === "ya" })}
                pilihan={[
                  { nilai: "ya", label: "Boleh memesan" },
                  { nilai: "tidak", label: "Tidak dilayani" },
                ]}
              />
            </BarisUbah>
          ) : null}
        </Kartu>
        <Catatan>
          Paket langganan dikirim berkali-kali, jadi total ongkirnya tetap kamu isi di pesanannya.
        </Catatan>
      </Bagian>

      <Bagian judul="Jadwal kirim">
        <Kartu>
          <BarisUbah
            {...sifat("jam")}
            ikon={Clock01Icon}
            label="Pilihan jam di checkout"
            nilai={isi.jam.map(jamTeks).join(", ")}
          >
            <IsianJam jam={isi.jam} onUbah={(jam) => pasang({ jam })} />
          </BarisUbah>
          <BarisUbah
            {...sifat("catatan")}
            ikon={NoteEditIcon}
            label="Catatan pengiriman"
            nilai={isi.catatan.trim() || "Belum diisi"}
          >
            <textarea
              aria-label="Catatan pengiriman"
              className={`${gayaTeksPanjang} min-h-20`}
              maxLength={batasAturan.catatan}
              onChange={(e) => pasang({ catatan: e.target.value })}
              placeholder="Contoh: kurir menelepon saat sudah dekat"
              value={isi.catatan}
            />
            <Catatan>Dibaca pelanggan di atas pilihan tanggal kirim.</Catatan>
          </BarisUbah>
        </Kartu>
      </Bagian>

      <Bagian judul="Yang menyerahkan pesanan">
        <Kartu>
          <BarisTaut
            href="/dashboard/pengaturan/pengguna"
            ikon={UserMultiple02Icon}
            label="Kurir"
            nilai="Kurir diundang di halaman Pengguna"
          />
          <AmbilSendiri />
        </Kartu>
      </Bagian>

      <BilahSimpan
        berubah={berubah}
        onBuang={() => {
          setBuka(null);
          setGalat(null);
          setBaru(null);
          buang();
        }}
        onSimpan={simpan}
      />
    </HalamanPengaturan>
  );
}

/** Tempat ambil diatur per lokasi, di sini hanya ringkasannya. */
function AmbilSendiri() {
  const [tempat] = useState(() =>
    muatAturan(ID_USAHA).lokasi.filter((l) => l.ambil).map((l) => l.nama),
  );
  return (
    <BarisTaut
      href="/dashboard/pengaturan/lokasi"
      ikon={Store01Icon}
      label="Ambil sendiri"
      nilai={tempat.length > 0 ? `Bisa di ${tempat.join(", ")}` : "Belum ada lokasi yang dibuka"}
    />
  );
}

function IkonBaris({ ikon }: { ikon: IconSvgElement }) {
  return (
    <HugeiconsIcon
      aria-hidden="true"
      className="shrink-0 text-[#4a4a4a]"
      icon={ikon}
      size={20}
      strokeWidth={1.5}
    />
  );
}

function BarisTaut({
  ikon,
  label,
  nilai,
  href,
}: {
  ikon: IconSvgElement;
  label: string;
  nilai: string;
  href: string;
}) {
  return (
    <div className="flex items-center gap-3.5 px-4 py-3 text-[13px] leading-5 not-first:border-t not-first:border-[#f0f0f0]">
      <IkonBaris ikon={ikon} />
      <div className="min-w-0 flex-1">
        <p className="text-[#101010]">{label}</p>
        <p className="text-[#616161] wrap-anywhere">{nilai}</p>
      </div>
      <Link
        aria-label={`Atur ${label}`}
        className="inline-flex h-7 shrink-0 items-center rounded-full bg-[#f1f1f1] px-3 font-semibold text-[#101010] no-underline transition-colors hover:bg-[#e7e7e7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010] max-md:h-10 max-md:px-4"
        href={href}
      >
        Atur
      </Link>
    </div>
  );
}

function IsianJam({ jam, onUbah }: { jam: string[]; onUbah: (jam: string[]) => void }) {
  const [tambahan, setTambahan] = useState("");
  return (
    <>
      <ul className="flex list-none flex-wrap gap-1.5 p-0">
        <AnimatePresence initial={false}>
          {jam.map((j) => (
            <motion.li
              animate={{ opacity: 1, scale: 1 }}
              className="inline-flex items-center rounded-full border border-[#d8d8d8] pl-3.5 text-[13px] text-[#101010] tabular-nums"
              exit={{ opacity: 0, scale: 0.8 }}
              initial={{ opacity: 0, scale: 0.8 }}
              key={j}
              layout
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              {jamTeks(j)}
              <button
                aria-label={`Hapus jam ${jamTeks(j)}`}
                className={gayaTombolIkon}
                onClick={() => onUbah(jam.filter((x) => x !== j))}
                type="button"
              >
                <HugeiconsIcon aria-hidden="true" icon={Delete02Icon} size={15} strokeWidth={1.5} />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {jam.length < batasAturan.jam ? (
        <div
          className="mt-3 flex flex-wrap items-center gap-2 text-[13px] text-[#4a4a4a]"
          onKeyDown={(e) => {
            // Enter di sini memilih jam, bukan menutup barisnya.
            if (e.key === "Enter") e.stopPropagation();
          }}
        >
          <label htmlFor="jam-tambahan">Jam baru</label>
          <PilihJam
            className="max-w-40"
            id="jam-tambahan"
            nilai={tambahan}
            onUbah={setTambahan}
          />
          <TombolPil
            disabled={!tambahan || jam.includes(tambahan)}
            onClick={() => {
              onUbah([...jam, tambahan].sort());
              setTambahan("");
            }}
          >
            Tambah jam
          </TombolPil>
        </div>
      ) : null}
    </>
  );
}
