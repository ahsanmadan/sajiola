"use client";

import {
  LockSimple,
  MapPin,
  Motorcycle,
  PencilSimple,
  Plus,
  User,
} from "@phosphor-icons/react";
import { UserGroupIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { Dialog } from "@/components/animate-ui/dialog";
import { HalamanPengaturan } from "../components/halaman-pengaturan";
import {
  Bagian,
  Baris,
  Catatan,
  gayaIsian,
  Kartu,
  Lencana,
  Pemisah,
  TombolPil,
} from "../components/potongan";
import { SubHalaman } from "../components/sub-halaman";

type Anggota = {
  nama: string;
  surel: string;
  status: string;
  peran: string;
};

const anggotaAwal: Anggota[] = [
  {
    nama: "Ahsan Ramadan",
    surel: "ahsanramadan0@gmail.com",
    status: "Aktif",
    peran: "Pemilik usaha",
  },
];

const kolom =
  "grid grid-cols-[20px_minmax(0,1fr)_76px_190px_150px] items-center gap-3";

export default function PengaturanPengguna() {
  const [anggota, setAnggota] = useState(anggotaAwal);
  const [dipilih, setDipilih] = useState<string[]>([]);
  const [tampilan, setTampilan] = useState<"daftar" | "tambah" | "detail">(
    "daftar",
  );
  const [terpilih, setTerpilih] = useState<Anggota>(anggotaAwal[0]);
  const [dialogImpor, setDialogImpor] = useState(false);
  const [berkasImpor, setBerkasImpor] = useState("");
  const [dialogEmail, setDialogEmail] = useState(false);
  const [dialogPeran, setDialogPeran] = useState(false);
  const [dialogKurir, setDialogKurir] = useState(false);
  const [surelKurir, setSurelKurir] = useState("");
  const [surelBaru, setSurelBaru] = useState("");
  const [jenisPengguna, setJenisPengguna] = useState("admin");
  const peranBaru =
    jenisPengguna === "kurir" ? "Kurir internal" : "Pemilik usaha";

  const semua =
    anggota.length > 0 && dipilih.length === anggota.length;

  function ekspor() {
    const baris = [
      "Nama,Email,Status,Peran",
      ...anggota.map(
        (orang) =>
          `"${orang.nama}","${orang.surel}",${orang.status},${orang.peran}`,
      ),
    ];
    const tautan = document.createElement("a");
    const url = URL.createObjectURL(
      new Blob([baris.join("\n")], { type: "text/csv" }),
    );
    tautan.href = url;
    tautan.download = "pengguna-sajiola.csv";
    tautan.click();
    URL.revokeObjectURL(url);
  }

  function tambahAnggota() {
    const email = surelBaru.trim();
    if (!email) return;
    const baru: Anggota = {
      nama: email.split("@")[0],
      surel: email,
      status: "Diundang",
      peran: peranBaru,
    };
    setAnggota((daftar) => [...daftar, baru]);
    setSurelBaru("");
    setTampilan("daftar");
  }

  if (tampilan === "tambah") {
    return (
      <SubHalaman
        induk="Pengguna"
        judul="Tambah pengguna"
        onKembali={() => setTampilan("daftar")}
      >
        <Bagian judul="Detail pengguna">
          <div className="overflow-hidden rounded-[20px] bg-white shadow-[0_0_2px_rgba(0,0,0,0.24),0_2px_12px_rgba(0,0,0,0.02),0_4px_16px_rgba(0,0,0,0.02),0_4px_48px_rgba(0,0,0,0.02)]">
            <label className="flex cursor-pointer items-start gap-3 px-4 py-3">
              <input
                checked={jenisPengguna === "admin"}
                className="mt-0.5 size-4 accent-[#1a1a1a]"
                name="jenis-pengguna"
                onChange={() => setJenisPengguna("admin")}
                type="radio"
              />
              <span className="min-w-0">
                <span className="block text-[13px] leading-5 text-[#101010]">
                  Pengguna admin
                </span>
                <span className="block text-[13px] leading-5 text-[#4a4a4a]">
                  Mendukung semua peran
                </span>
              </span>
            </label>
            <Pemisah />
            <label className="flex cursor-pointer items-start gap-3 px-4 py-3">
              <input
                checked={jenisPengguna === "terbatas"}
                className="mt-0.5 size-4 accent-[#1a1a1a]"
                name="jenis-pengguna"
                onChange={() => setJenisPengguna("terbatas")}
                type="radio"
              />
              <span className="min-w-0">
                <span className="block text-[13px] leading-5 text-[#101010]">
                  Pengguna terbatas
                </span>
                <span className="block text-[13px] leading-5 text-[#4a4a4a]">
                  Hanya mendukung peran terbatas
                </span>
              </span>
            </label>
            <Pemisah />
            <label className="flex cursor-pointer items-start gap-3 px-4 py-3">
              <input
                checked={jenisPengguna === "kurir"}
                className="mt-0.5 size-4 accent-[#1a1a1a]"
                name="jenis-pengguna"
                onChange={() => setJenisPengguna("kurir")}
                type="radio"
              />
              <span className="min-w-0">
                <span className="block text-[13px] leading-5 text-[#101010]">
                  Kurir internal
                </span>
                <span className="block text-[13px] leading-5 text-[#4a4a4a]">
                  Hanya mengakses tugas pengantaran yang ditugaskan
                </span>
              </span>
            </label>
          </div>
          <Catatan>
            Satu akun Kurir hanya boleh memiliki satu keanggotaan Kurir aktif
            pada satu tenant. Peran Admin usaha belum tersedia (TBD).
          </Catatan>
        </Bagian>

        <Bagian judul="Email" keterangan="Undangan masuk dikirim ke alamat ini.">
          <input
            aria-label="Email"
            className={gayaIsian}
            onChange={(e) => setSurelBaru(e.target.value)}
            placeholder="nama@contoh.com"
            type="email"
            value={surelBaru}
          />
          <div className="mt-4">
            <TombolPil
              disabled={!surelBaru.includes("@")}
              onClick={tambahAnggota}
              gelap
            >
              Tambah
            </TombolPil>
          </div>
        </Bagian>

        <Bagian judul="Metode masuk yang aman">
          <Kartu>
            <label className="flex cursor-pointer items-start gap-3 px-4 py-3">
              <input
                className="mt-0.5 size-4 accent-[#1a1a1a]"
                defaultChecked
                type="checkbox"
              />
              <span className="min-w-0">
                <span className="block text-[13px] leading-5 text-[#101010]">
                  Metode masuk yang aman diwajibkan
                </span>
                <span className="block text-[13px] leading-5 text-[#4a4a4a]">
                  Anggota tim wajib memakai verifikasi dua langkah saat masuk
                </span>
              </span>
            </label>
          </Kartu>
          <Catatan>
            Dukungan verifikasi dua langkah belum dikonfigurasi (TBD).
          </Catatan>
        </Bagian>

        <Bagian
          judul="Peran"
          keterangan="Tetapkan peran untuk memberikan izin akses."
        >
          <TombolPil onClick={() => setDialogPeran(true)}>
            Tetapkan
          </TombolPil>
          {dialogPeran ? (
            <Dialog
              buka
              judul="Tetapkan peran"
              onTutup={() => setDialogPeran(false)}
              footer={
                <TombolPil gelap onClick={() => setDialogPeran(false)}>
                  Selesai
                </TombolPil>
              }
            >
              <label className="flex items-start gap-3 rounded-xl border border-[#e3e3e3] px-3 py-2.5">
                <input
                  checked
                  className="mt-0.5 size-4 accent-[#1a1a1a]"
                  disabled
                  type="checkbox"
                />
                <span>
                  <span className="block text-[13px] leading-5 text-[#101010]">
                    Pemilik usaha
                  </span>
                  <span className="block text-[13px] leading-5 text-[#4a4a4a]">
                    Akses penuh ke usaha
                  </span>
                </span>
              </label>
              <label className="mt-2 flex items-start gap-3 rounded-xl border border-[#e3e3e3] px-3 py-2.5">
                <input
                  className="mt-0.5 size-4 accent-[#1a1a1a]"
                  defaultChecked={jenisPengguna === "kurir"}
                  type="checkbox"
                />
                <span>
                  <span className="block text-[13px] leading-5 text-[#101010]">
                    Kurir internal
                  </span>
                  <span className="block text-[13px] leading-5 text-[#4a4a4a]">
                    Mulai dan selesaikan pengantaran per porsi, laporkan Gagal
                    Antar
                  </span>
                </span>
              </label>
              <Catatan>
                Peran Admin usaha belum tersedia di rancangan utama (TBD).
                Detail undangan dan pencabutan akses Kurir belum ditetapkan
                (TBD).
              </Catatan>
            </Dialog>
          ) : null}
        </Bagian>
      </SubHalaman>
    );
  }

  if (tampilan === "detail") {
    return (
      <SubHalaman
        aksi={
          <Lencana hijau={terpilih.status === "Aktif"}>
            {terpilih.status}
          </Lencana>
        }
        induk="Pengguna"
        judul={terpilih.nama}
        onKembali={() => setTampilan("daftar")}
      >
        <Bagian judul={terpilih.peran}>
          <Kartu>
            <div className="flex items-center gap-3 px-4 py-3">
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#f5c542] text-[#101010]"
              >
                <User size={16} weight="bold" />
              </span>
              <span className="min-w-0 flex-1 truncate text-[13px] leading-5 text-[#101010]">
                {terpilih.surel}
              </span>
              <button
                aria-label="Ubah email"
                className="grid size-8 shrink-0 place-items-center rounded-lg text-[#4a4a4a] hover:bg-[#f2f2f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]"
                onClick={() => setDialogEmail(true)}
                type="button"
              >
                <PencilSimple aria-hidden="true" size={16} />
              </button>
            </div>
          </Kartu>
          {dialogEmail ? (
            <Dialog
              buka
              judul="Ubah email"
              onTutup={() => setDialogEmail(false)}
              footer={
                <>
                  <TombolPil garis onClick={() => setDialogEmail(false)}>
                    Batal
                  </TombolPil>
                  <TombolPil gelap onClick={() => setDialogEmail(false)}>
                    Simpan
                  </TombolPil>
                </>
              }
            >
              <label
                className="block text-[13px] leading-5 font-medium text-[#101010]"
                htmlFor="ubah-email"
              >
                Email
              </label>
              <input
                className={`mt-1.5 ${gayaIsian}`}
                defaultValue={terpilih.surel}
                id="ubah-email"
                type="email"
              />
              <Catatan>Perubahan email belum disimpan ke mana pun (TBD).</Catatan>
            </Dialog>
          ) : null}
        </Bagian>

        <Bagian
          judul="Peran"
          keterangan="Tetapkan peran untuk memberikan izin akses."
        >
          <Kartu>
            <Baris
              ikon={LockSimple}
              judul="Pemilik usaha"
              keterangan="Usaha"
            />
            <Pemisah />
            <Baris
              ikon={User}
              judul={terpilih.peran === "Pemilik usaha" ? "Anggota tim" : terpilih.peran}
              keterangan={
                terpilih.peran === "Pemilik usaha"
                  ? "Belum ditetapkan (TBD)"
                  : terpilih.peran === "Kurir internal"
                    ? "Hanya tugas pengantaran yang ditugaskan"
                    : "Peran terbatas"
              }
            />
          </Kartu>
        </Bagian>

        <Bagian judul="Lokasi">
          <Kartu>
            <div className="flex items-center gap-3 px-4 py-3">
              <MapPin
                aria-hidden="true"
                className="shrink-0 text-[#4a4a4a]"
                size={20}
              />
              <span className="min-w-0 flex-1 text-[13px] leading-5 text-[#101010]">
                Dapur utama
              </span>
              <span className="shrink-0 text-[13px] leading-5 text-[#4a4a4a]">
                Semua lokasi
              </span>
            </div>
          </Kartu>
        </Bagian>

        <Bagian
          judul="Aktivitas terbaru"
          aksi={<TombolPil>Lihat semua aktivitas</TombolPil>}
        >
          <Kartu>
            <p className="px-4 py-3 text-[13px] leading-5 text-[#4a4a4a]">
              Tidak ada aktivitas terbaru
            </p>
          </Kartu>
        </Bagian>
      </SubHalaman>
    );
  }

  return (
    <HalamanPengaturan
      aksi={
        <>
          <TombolPil garis onClick={ekspor}>
            Ekspor
          </TombolPil>
          <TombolPil garis onClick={() => setDialogImpor(true)}>
            Impor
          </TombolPil>
          <TombolPil gelap onClick={() => setTampilan("tambah")}>
            <Plus aria-hidden="true" size={14} weight="bold" />
            Tambah pengguna
          </TombolPil>
        </>
      }
      ikon={
        <HugeiconsIcon
          aria-hidden="true"
          color="currentColor"
          icon={UserGroupIcon}
          size={20}
          strokeWidth={1.5}
        />
      }
      judul="Pengguna"
    >
      {dipilih.length > 0 ? (
        <div className="mb-3 flex items-center gap-3 text-[13px] leading-5 text-[#4a4a4a]">
          <span>{dipilih.length} pengguna dipilih</span>
          <button
            className="font-semibold text-[#101010] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]"
            onClick={() => setDipilih([])}
            type="button"
          >
            Batalkan pilihan
          </button>
        </div>
      ) : null}

      <Kartu>
        <div className="px-1 py-1">
          <div
            className={`${kolom} rounded-lg bg-[#f7f7f7] px-3 py-2 text-[13px] leading-5 font-medium text-[#4a4a4a]`}
          >
            <input
              aria-label="Pilih semua pengguna"
              checked={semua}
              className="size-4 accent-[#1a1a1a]"
              onChange={(e) =>
                setDipilih(
                  e.target.checked ? anggota.map((a) => a.surel) : [],
                )
              }
              type="checkbox"
            />
            <span>Pengguna</span>
            <span>Status</span>
            <span>Keamanan</span>
            <span>Peran</span>
          </div>

          {anggota.map((orang) => (
            <div className={`${kolom} px-3 py-3`} key={orang.surel}>
              <input
                aria-label={`Pilih ${orang.nama}`}
                checked={dipilih.includes(orang.surel)}
                className="size-4 accent-[#1a1a1a]"
                onChange={(e) =>
                  setDipilih(
                    e.target.checked
                      ? [...dipilih, orang.surel]
                      : dipilih.filter((s) => s !== orang.surel),
                  )
                }
                type="checkbox"
              />
              <button
                className="min-w-0 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]"
                onClick={() => {
                  setTerpilih(orang);
                  setTampilan("detail");
                }}
                type="button"
              >
                <span className="block truncate text-[13px] leading-5 text-[#101010]">
                  {orang.nama}
                </span>
                <span className="block truncate text-[13px] leading-5 text-[#4a4a4a]">
                  {orang.surel}
                </span>
              </button>
              <div>
                <Lencana hijau={orang.status === "Aktif"}>
                  {orang.status}
                </Lencana>
              </div>
              <span className="text-[13px] leading-5 text-[#4a4a4a]">
                Metode masuk aman tidak diwajibkan
              </span>
              <span className="flex min-w-0 items-center gap-2 text-[13px] leading-5 text-[#101010]">
                <LockSimple
                  aria-hidden="true"
                  className="shrink-0 text-[#4a4a4a]"
                  size={16}
                />
                <span className="truncate">{orang.peran}</span>
              </span>
            </div>
          ))}
        </div>
      </Kartu>

      <Bagian
        judul="Kurir internal"
        keterangan="Undang Kurir, tugaskan pengantaran secara manual, dan nonaktifkan akses kapan saja."
        aksi={
          <TombolPil onClick={() => setDialogKurir(true)}>
            Undang kurir
          </TombolPil>
        }
      >
        <Kartu>
          {anggota.filter((orang) => orang.peran === "Kurir internal").length ===
          0 ? (
            <p className="px-4 py-3 text-[13px] leading-5 text-[#4a4a4a]">
              Belum ada Kurir internal yang diundang.
            </p>
          ) : (
            anggota
              .filter((orang) => orang.peran === "Kurir internal")
              .map((orang, urutan) => (
                <div key={orang.surel}>
                  {urutan > 0 ? <Pemisah /> : null}
                  <div className="flex items-center gap-3 px-4 py-[10px]">
                    <Motorcycle
                      aria-hidden="true"
                      className="shrink-0 text-[#4a4a4a]"
                      size={20}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] leading-5 text-[#101010]">
                        {orang.nama}
                      </p>
                      <p className="truncate text-[13px] leading-5 text-[#4a4a4a]">
                        {orang.surel}
                      </p>
                    </div>
                    <Lencana hijau={orang.status === "Aktif"}>
                      {orang.status === "Aktif" ? "Aktif" : "Diundang"}
                    </Lencana>
                  </div>
                </div>
              ))
          )}
        </Kartu>
        <Catatan>
          Penugasan diberikan manual per jadwal. Mencabut tugas langsung
          mencabut kewenangan Kurir atas tugas tersebut.
        </Catatan>
      </Bagian>

      {dialogKurir ? (
        <Dialog
          buka
          judul="Undang Kurir internal"
          onTutup={() => setDialogKurir(false)}
          footer={
            <>
              <TombolPil garis onClick={() => setDialogKurir(false)}>
                Batal
              </TombolPil>
              <TombolPil
                disabled={!surelKurir.includes("@")}
                gelap
                onClick={() => {
                  const email = surelKurir.trim();
                  if (!email.includes("@")) return;
                  setAnggota((daftar) => [
                    ...daftar,
                    {
                      nama: email.split("@")[0],
                      surel: email,
                      status: "Diundang",
                      peran: "Kurir internal",
                    },
                  ]);
                  setSurelKurir("");
                  setDialogKurir(false);
                }}
              >
                Undang
              </TombolPil>
            </>
          }
        >
          <label
            className="block text-[13px] leading-5 font-medium text-[#101010]"
            htmlFor="email-kurir"
          >
            Email Kurir
          </label>
          <input
            className={`mt-1.5 ${gayaIsian}`}
            id="email-kurir"
            onChange={(e) => setSurelKurir(e.target.value)}
            placeholder="nama@contoh.com"
            type="email"
            value={surelKurir}
          />
          <Catatan>
            Kurir hanya melihat data tugas aktif yang ditugaskan. Pengiriman
            undangan belum tersedia (TBD).
          </Catatan>
        </Dialog>
      ) : null}

      {dialogImpor ? (
        <Dialog
          buka
          judul="Impor pengguna"
          onTutup={() => setDialogImpor(false)}
          footer={
            <>
              <TombolPil garis onClick={() => setDialogImpor(false)}>
                Batal
              </TombolPil>
              <TombolPil
                disabled={!berkasImpor}
                gelap
                onClick={() => setDialogImpor(false)}
              >
                Impor
              </TombolPil>
            </>
          }
        >
          <p className="text-[13px] leading-5 text-[#4a4a4a]">
            Unggah berkas CSV berisi daftar anggota tim.
          </p>
          <input
            accept=".csv,text/csv"
            aria-label="Berkas pengguna"
            className="mt-3 block w-full cursor-pointer rounded-lg border border-dashed border-[#d4d4d4] px-3 py-2.5 text-[13px] leading-5 text-[#4a4a4a] file:mr-3 file:rounded-full file:border-0 file:bg-[#f1f1f1] file:px-3 file:py-1 file:text-[13px] file:font-semibold file:text-[#101010]"
            onChange={(e) => setBerkasImpor(e.target.files?.[0]?.name ?? "")}
            type="file"
          />
          <Catatan>
            Pemrosesan impor belum tersedia (TBD). Berkas tidak dikirim ke mana
            pun.
          </Catatan>
        </Dialog>
      ) : null}
    </HalamanPengaturan>
  );
}
