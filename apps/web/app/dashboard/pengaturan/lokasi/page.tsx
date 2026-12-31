"use client";

import {
  Calendar03Icon,
  Delete02Icon,
  Location01Icon,
  PlusSignIcon,
  Store01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import {
  batasAturan,
  muatAturan,
  simpanAturan,
  type HariLibur,
  type LokasiUsaha,
} from "../../../_usaha/aturan-usaha";
import { tanggalIso } from "../../../_usaha/langganan";
import { ID_USAHA } from "../../../_usaha/pengaturan-usaha";
import { gayaTombolIkon } from "../../components/bagian-formulir";
import { PilihJam } from "../../components/pilih-jam";
import { PilihTanggal } from "../../components/pilih-tanggal";
import { useMenuCatalog, type MenuLocation } from "../../menu/menu-catalog";
import { BilahSimpan } from "../../toko-online/bilah-simpan";
import { BarisUbah } from "../components/baris-ubah";
import { HalamanPengaturan } from "../components/kerangka";
import {
  Bagian,
  Catatan,
  gayaIsian,
  gayaTeksPanjang,
  Kartu,
  Sakelar,
  TombolPil,
} from "../components/potongan";
import { useDraf } from "../components/use-draf";

type Lokasi = LokasiUsaha & { utama: boolean };

const NAMA_MAKSIMAL = 100;
const halus = { duration: 0.32, ease: [0.22, 1, 0.36, 1] } as const;
const jamTeks = (jam: string) => jam.replace(":", ".");
const tulisTanggal = (tanggal: string) =>
  new Intl.DateTimeFormat("id-ID", { dateStyle: "full" }).format(
    new Date(`${tanggal}T12:00`),
  );

function muatLokasi(daftar: MenuLocation[]) {
  const { lokasi, libur } = muatAturan(ID_USAHA);
  return {
    lokasi: daftar.map(({ id, name, isPrimary }): Lokasi => {
      const rincian = lokasi.find((l) => l.id === id);
      return {
        alamat: "",
        ambil: false,
        buka: "08:00",
        tutup: "17:00",
        ...rincian,
        id,
        nama: name,
        utama: isPrimary,
      };
    }),
    libur,
  };
}

function periksa(l: Lokasi, semua: Lokasi[]): string | null {
  const nama = l.nama.trim().toLocaleLowerCase("id-ID");
  if (!nama) return "Isi nama lokasi.";
  if (semua.some((x) => x.id !== l.id && x.nama.trim().toLocaleLowerCase("id-ID") === nama))
    return "Nama lokasi ini sudah dipakai.";
  if (!l.ambil) return null;
  if (!l.alamat.trim()) return "Isi alamat, supaya pelanggan tahu ke mana mengambil.";
  if (!l.buka || !l.tutup || l.buka >= l.tutup)
    return "Jam tutup harus setelah jam buka.";
  return null;
}

const tulis = (l: Lokasi) =>
  [
    l.alamat.trim() || "Alamat belum diisi",
    l.ambil ? `bisa diambil sendiri pukul ${jamTeks(l.buka)} sampai ${jamTeks(l.tutup)}` : "",
  ]
    .filter(Boolean)
    .join(", ");

export default function PengaturanLokasi() {
  const { locations, ready } = useMenuCatalog();
  return (
    <HalamanPengaturan ikon={Location01Icon} judul="Lokasi" sempit siap={ready}>
      <IsiLokasi tersimpan={locations} />
    </HalamanPengaturan>
  );
}

function IsiLokasi({ tersimpan }: { tersimpan: MenuLocation[] }) {
  const { saveLocations } = useMenuCatalog();
  const { isi, ubah, berubah, buang, selesai } = useDraf(() => muatLokasi(tersimpan));
  /** Lokasi yang sedang diubah, beserta daftar sebelum dibuka. */
  const [buka, setBuka] = useState<{ id: string; lama: Lokasi[] } | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [baru, setBaru] = useState<string | null>(null);

  if (!isi) return null;
  const { lokasi, libur } = isi;
  const pasang = (id: string, sebagian: Partial<Lokasi>) => {
    setGalat(null);
    ubah({ lokasi: lokasi.map((l) => (l.id === id ? { ...l, ...sebagian } : l)) });
  };

  /** Salah bila lokasi yang terbuka belum benar, jadi tetap terbuka. */
  function tutup(): boolean {
    const kini = buka && lokasi.find((l) => l.id === buka.id);
    if (!kini) return true;
    const pesan = periksa(kini, lokasi);
    setGalat(pesan);
    if (pesan) return false;
    const lama = buka.lama.find((l) => l.id === kini.id);
    setBaru(JSON.stringify(lama) === JSON.stringify(kini) ? null : kini.id);
    setBuka(null);
    return true;
  }

  function batal() {
    if (buka) ubah({ lokasi: buka.lama });
    setGalat(null);
    setBuka(null);
  }

  function tambah() {
    if (!tutup()) return;
    const id = crypto.randomUUID();
    setBuka({ id, lama: lokasi });
    ubah({
      lokasi: [
        ...lokasi,
        { id, nama: "", alamat: "", ambil: false, buka: "08:00", tutup: "17:00", utama: false },
      ],
    });
  }

  function simpan() {
    if (!tutup()) return false;
    const berhasil =
      saveLocations(
        lokasi.map((l) => ({ id: l.id, name: l.nama.trim(), isPrimary: l.utama })),
      ) && simpanAturan(ID_USAHA, { lokasi, libur });
    if (berhasil) setBaru(null);
    return selesai(berhasil);
  }

  return (
    <>
      <Bagian
        aksi={
          <TombolPil onClick={tambah}>
            <HugeiconsIcon aria-hidden="true" icon={PlusSignIcon} size={14} strokeWidth={2} />
            Tambah lokasi
          </TombolPil>
        }
        judul="Dapur dan tempat ambil"
        keterangan="Stok menu dicatat per lokasi. Lokasi yang bisa didatangi pelanggan tampil di checkout."
      >
        <Kartu>
          {lokasi.map((l) => {
            const id = (bagian: string) => `lokasi-${l.id}-${bagian}`;
            return (
              <BarisUbah
                baru={baru === l.id}
                buka={buka?.id === l.id}
                galat={galat}
                ikon={Store01Icon}
                key={l.id}
                label={`${l.nama.trim() || "Lokasi baru"}${l.utama && lokasi.length > 1 ? ", lokasi utama" : ""}`}
                nilai={tulis(l)}
                onBatal={batal}
                onBuka={() => {
                  if (tutup()) setBuka({ id: l.id, lama: lokasi });
                }}
                onSelesai={tutup}
                redup={buka !== null && buka.id !== l.id}
              >
                <div className="grid gap-3 text-[13px] leading-5 text-[#101010]">
                  <label className="grid gap-1.5">
                    Nama lokasi
                    <input
                      autoComplete="off"
                      className={gayaIsian}
                      maxLength={NAMA_MAKSIMAL}
                      onChange={(e) => pasang(l.id, { nama: e.target.value })}
                      placeholder="Contoh: Dapur cabang"
                      value={l.nama}
                    />
                  </label>
                  <label className="grid gap-1.5">
                    Alamat
                    <textarea
                      className={`${gayaTeksPanjang} min-h-20`}
                      maxLength={batasAturan.alamat}
                      onChange={(e) => pasang(l.id, { alamat: e.target.value })}
                      placeholder="Jalan, kelurahan, kota"
                      value={l.alamat}
                    />
                  </label>
                  <div className="flex items-center justify-between gap-4">
                    <span>Pelanggan boleh mengambil pesanan di sini</span>
                    <Sakelar
                      checked={l.ambil}
                      label={`Ambil sendiri di ${l.nama || "lokasi baru"}`}
                      onChange={(ambil) => pasang(l.id, { ambil })}
                    />
                  </div>
                  <AnimatePresence initial={false}>
                    {l.ambil ? (
                      <motion.div
                        animate={{ height: "auto", opacity: 1 }}
                        className="-mx-1 overflow-hidden px-1"
                        exit={{ height: 0, opacity: 0 }}
                        initial={{ height: 0, opacity: 0 }}
                        transition={halus}
                      >
                        <div className="grid grid-cols-2 gap-3 pb-1">
                          <div>
                            <label htmlFor={id("buka")}>Mulai jam</label>
                            <PilihJam
                              className="mt-1.5"
                              id={id("buka")}
                              nilai={l.buka}
                              onUbah={(jam) => pasang(l.id, { buka: jam })}
                            />
                          </div>
                          <div>
                            <label htmlFor={id("tutup")}>Sampai jam</label>
                            <PilihJam
                              className="mt-1.5"
                              id={id("tutup")}
                              nilai={l.tutup}
                              onUbah={(jam) => pasang(l.id, { tutup: jam })}
                            />
                          </div>
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                  {l.utama ? null : (
                    <div>
                      <TombolPil
                        onClick={() => {
                          setGalat(null);
                          ubah({ lokasi: lokasi.map((x) => ({ ...x, utama: x.id === l.id })) });
                        }}
                      >
                        Jadikan lokasi utama
                      </TombolPil>
                      <Catatan>Menu baru memakai stok lokasi utama lebih dulu.</Catatan>
                    </div>
                  )}
                </div>
              </BarisUbah>
            );
          })}
        </Kartu>
      </Bagian>

      <Bagian
        judul="Hari libur"
        keterangan="Checkout menolak tanggal ini, untuk pengiriman dan ambil sendiri."
      >
        <DaftarLibur libur={libur} onUbah={(l) => ubah({ libur: l })} />
        <Catatan>
          Jadwal langganan yang sudah berjalan belum ikut bergeser. Atur di halaman Langganan.
        </Catatan>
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
    </>
  );
}

function DaftarLibur({
  libur,
  onUbah,
}: {
  libur: HariLibur[];
  onUbah: (libur: HariLibur[]) => void;
}) {
  const [tanggal, setTanggal] = useState("");
  const [nama, setNama] = useState("");
  const [galat, setGalat] = useState<string | null>(null);

  function tambah() {
    const pesan = !tanggal
      ? "Pilih tanggal libur."
      : libur.some((l) => l.tanggal === tanggal)
        ? "Tanggal ini sudah ada di daftar."
        : null;
    setGalat(pesan);
    if (pesan) return;
    onUbah(
      [...libur, { tanggal, nama: nama.trim() }].sort((a, b) =>
        a.tanggal.localeCompare(b.tanggal),
      ),
    );
    setTanggal("");
    setNama("");
  }

  return (
    <Kartu>
      <AnimatePresence initial={false}>
        {libur.map((l) => (
          <motion.div
            animate={{ height: "auto", opacity: 1 }}
            className="overflow-hidden"
            exit={{ height: 0, opacity: 0 }}
            initial={{ height: 0, opacity: 0 }}
            key={l.tanggal}
            transition={halus}
          >
            <div className="flex items-center gap-3.5 border-b border-[#f0f0f0] px-4 py-3">
              <HugeiconsIcon
                aria-hidden="true"
                className="shrink-0 text-[#4a4a4a]"
                icon={Calendar03Icon}
                size={20}
                strokeWidth={1.5}
              />
              <div className="min-w-0 flex-1 text-[13px] leading-5">
                <p className="text-[#101010]">{tulisTanggal(l.tanggal)}</p>
                {l.nama ? <p className="text-[#616161] wrap-anywhere">{l.nama}</p> : null}
              </div>
              <button
                aria-label={`Hapus libur ${tulisTanggal(l.tanggal)}`}
                className={gayaTombolIkon}
                onClick={() => onUbah(libur.filter((x) => x !== l))}
                type="button"
              >
                <HugeiconsIcon aria-hidden="true" icon={Delete02Icon} size={17} strokeWidth={1.5} />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
      <div className="flex flex-wrap items-end gap-3 px-4 py-3 text-[13px] leading-5 text-[#101010]">
        <div className="min-w-44 flex-1">
          <label htmlFor="tanggal-libur">Tanggal</label>
          <PilihTanggal
            className="mt-1.5"
            describedBy={galat ? "galat-libur" : undefined}
            id="tanggal-libur"
            invalid={galat !== null}
            min={tanggalIso(new Date())}
            nilai={tanggal}
            onUbah={(t) => {
              setTanggal(t);
              setGalat(null);
            }}
          />
        </div>
        <label className="grid min-w-44 flex-1 gap-1.5">
          Keterangan
          <input
            autoComplete="off"
            className={gayaIsian}
            maxLength={batasAturan.nama}
            onChange={(e) => setNama(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              tambah();
            }}
            placeholder="Boleh kosong"
            value={nama}
          />
        </label>
        <TombolPil className="mb-0.5" onClick={tambah}>
          Tambah libur
        </TombolPil>
        {galat ? (
          <p className="basis-full text-[12px] leading-[18px] text-[#8e1f0b]" id="galat-libur" role="alert">
            {galat}
          </p>
        ) : null}
      </div>
    </Kartu>
  );
}
