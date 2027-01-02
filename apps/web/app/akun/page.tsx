"use client";

import { motion, MotionConfig } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import {
  fokus,
  judul,
  tepi,
  tombolGaris,
  tombolTeks,
} from "../_pelanggan/gaya";
import { Kaki, Kepala } from "../_pelanggan/kepala";
import { warnaSajiola } from "../_pelanggan/warna";
import { Tema } from "../_pelanggan/tema";
import {
  buatJadwalContoh,
  buatRiwayatContoh,
  infoLangganan,
  isoTanggal,
  pasangAlamat,
  perkiraanPorsiTerakhir,
  tautanGoogleMaps,
  type AlamatPelanggan,
  type JadwalKirim,
  type RiwayatPesanan,
} from "./components/data-akun";
import { LembarAlamat } from "./components/lembar-alamat";
import { LembarProfil } from "./components/lembar-profil";
import { NamaToko } from "./components/nama-toko";
import { Pesanan } from "./components/pesanan";
import { usePesananToko } from "./components/pesanan-toko";
import { PetakHari } from "./components/sakelar-hari";
import {
  muatAkun,
  simpanAkun,
  type AkunDimuat,
} from "./components/simpanan";
import { SisaPorsi } from "./components/sisa-porsi";
import { Rangka, Tulang } from "@/components/ui/rangka";

const bagian = [
  { id: "jadwal", label: "Jadwal" },
  { id: "pesanan", label: "Pesanan" },
  { id: "alamat", label: "Alamat" },
  { id: "profil", label: "Profil" },
];

const judulBagian = `${judul} text-[clamp(2rem,3.8vw,3.75rem)] leading-none`;
/** Pesanan per langkah, supaya Alamat dan Profil di bawahnya tetap terjangkau. */
const LANGKAH_PESANAN = 20;
const hariPanjang = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

/** Foto yang sesuai menunya. Menu tanpa foto memakai tas pengantaran. */
function gambarKiriman(menu: string) {
  if (/ayam/i.test(menu)) return "menu-piring-utama";
  if (/sayur asem/i.test(menu)) return "menu-sayur-asem";
  return "subscription-delivery-tote";
}

function sebutHari(tanggal: string, hariIni: Date) {
  if (tanggal === isoTanggal(hariIni)) return "hari ini";
  const besok = new Date(hariIni);
  besok.setDate(besok.getDate() + 1);
  if (tanggal === isoTanggal(besok)) return "besok";
  return hariPanjang.format(new Date(`${tanggal}T00:00:00`));
}

export default function HalamanAkunPelanggan() {
  const [akun, setAkun] = useState<AkunDimuat | null>(null);
  const [contoh, setContoh] = useState<{
    hariIni: Date;
    jadwal: JadwalKirim[];
    riwayat: RiwayatPesanan[];
  } | null>(null);
  const [formAlamat, setFormAlamat] = useState<{
    alamat: AlamatPelanggan | null;
    buka: boolean;
    urutan: number;
  } | null>(null);
  const [formProfil, setFormProfil] = useState({ buka: false, urutan: 0 });
  const pesananToko = usePesananToko();
  const [banyakPesanan, setBanyakPesanan] = useState(LANGKAH_PESANAN);
  const sudahGulir = useRef(false);

  useEffect(() => {
    const hariIni = new Date();
    setContoh({
      hariIni,
      jadwal: buatJadwalContoh(hariIni),
      riwayat: buatRiwayatContoh(hariIni),
    });
    setAkun(muatAkun());
  }, []);

  useEffect(() => {
    if (!akun || !contoh) return;
    simpanAkun(akun, contoh.jadwal);
  }, [akun, contoh]);

  useEffect(() => {
    if (!akun || !contoh || sudahGulir.current) return;
    sudahGulir.current = true;
    const id = window.location.hash.slice(1);
    if (!bagian.some((b) => b.id === id)) return;
    document.getElementById(id)?.scrollIntoView();
  }, [akun, contoh]);

  const jadwal = contoh?.jadwal ?? [];
  const dijeda = akun?.status === "Dijeda";
  const dikirim = jadwal.filter(
    (j) => j.terkunci || (!dijeda && !akun?.dilewati.includes(j.tanggal)),
  );
  const berikutnya = dikirim[0];
  const utama = akun?.alamat.find((a) => a.utama);

  function ubahAlamat(alamat: AlamatPelanggan[]) {
    setAkun((a) => a && { ...a, alamat });
  }

  function simpanAlamat(form: AlamatPelanggan) {
    if (!akun) return;
    const sudahAda = akun.alamat.some((a) => a.id === form.id);
    ubahAlamat(pasangAlamat(akun.alamat, form, `alm-${Date.now()}`));
    setFormAlamat((f) => f && { ...f, buka: false });
    toast(sudahAda ? "Alamat diperbarui" : "Alamat ditambahkan");
  }

  function hapusAlamat(alamat: AlamatPelanggan) {
    if (!akun) return;
    const lama = akun.alamat;
    const sisa = lama.filter((a) => a.id !== alamat.id);
    if (sisa[0] && !sisa.some((a) => a.utama)) {
      sisa[0] = { ...sisa[0], utama: true };
    }
    ubahAlamat(sisa);
    toast(`Alamat ${alamat.label} dihapus`, {
      action: { label: "Urungkan", onClick: () => ubahAlamat(lama) },
    });
  }

  const bukaFormAlamat = (alamat: AlamatPelanggan | null) =>
    setFormAlamat((f) => ({ alamat, buka: true, urutan: (f?.urutan ?? 0) + 1 }));

  return (
    <MotionConfig reducedMotion="user">
      <Tema warna={warnaSajiola} />
      <div className="min-h-dvh overflow-x-clip bg-white text-(--t-tinta)">
        <Toaster position="bottom-center" />
        <Kepala aktif="akun" />
        <main id="isi">
          <section
            className={`relative flex min-h-[27rem] sm:min-h-[24rem] flex-col overflow-hidden bg-(--t-langganan) pt-[clamp(1.5rem,4vw,4rem)] pb-56 sm:pb-[clamp(2rem,4vw,4rem)] md:min-h-[clamp(24rem,min(46vw,60vh),38rem)] ${tepi}`}
          >
            {akun && contoh ? (
              <>
                <h1
                  className={`${judul} relative z-1 max-w-[13ch] text-[clamp(2.5rem,6.1vw,6.75rem)] leading-[0.95]`}
                >
                  {berikutnya
                    ? `Makan siang tiba ${sebutHari(berikutnya.tanggal, contoh.hariIni)}, ${berikutnya.jam.replace(":", ".")}`
                    : dijeda
                      ? "Langganan sedang dijeda"
                      : "Semua kiriman dilewati"}
                </h1>
                <div className="relative z-1 mt-auto max-w-[34rem] pt-6 text-[1.125rem] leading-snug sm:max-w-[45%]">
                  {berikutnya ? (
                    <>
                      <p className="font-semibold">
                        {berikutnya.menu.replace(" + ", " dan ")}
                      </p>
                      <p className="mt-1">
                        Dari <NamaToko slug={infoLangganan.toko} />
                      </p>
                      <p className="mt-1">
                        {utama ? (
                          <>
                            Ke {utama.label}, {utama.alamatLengkap}
                          </>
                        ) : (
                          "Belum ada alamat tujuan. Tambahkan di bagian Alamat."
                        )}
                      </p>
                    </>
                  ) : (
                    <p>
                      Jatah porsi Anda tetap tersimpan. Nyalakan lagi tanggal
                      yang diperlukan di bawah ini.
                    </p>
                  )}
                </div>
                <motion.div
                  animate={{ x: 0, rotate: 0 }}
                  className="absolute right-[-4rem] bottom-[-4.5rem] w-[20rem] sm:right-[-3vw] sm:bottom-[-6vw] sm:w-[clamp(20rem,46vw,46rem)]"
                  initial={{ x: "40%", rotate: 25 }}
                  key={berikutnya ? gambarKiriman(berikutnya.menu) : "tas"}
                  transition={{ type: "spring", stiffness: 60, damping: 15 }}
                >
                  <Image
                    alt=""
                    className="h-auto w-full"
                    height={600}
                    loading="eager"
                    sizes="(min-width: 640px) 46vw, 320px"
                    src={`/assets/beranda-cutouts/${gambarKiriman(berikutnya?.menu ?? "")}.png`}
                    width={600}
                  />
                </motion.div>
              </>
            ) : (
              <Rangka
                className="flex flex-1 flex-col [--tulang:rgb(11_61_46_/_0.14)]"
                label="Memuat jadwal kiriman"
              >
                <Tulang className="h-[clamp(2.25rem,5.5vw,6rem)] w-4/5 max-w-[46rem] rounded-xl" />
                <Tulang className="mt-3 h-[clamp(2.25rem,5.5vw,6rem)] w-3/5 max-w-[32rem] rounded-xl" />
                <div className="mt-auto grid gap-2.5 pt-6">
                  <Tulang className="h-5 w-72 max-w-full" />
                  <Tulang className="h-5 w-52" />
                </div>
              </Rangka>
            )}
          </section>

          <nav
            aria-label="Bagian akun"
            className={`sticky top-0 z-30 flex gap-1 bg-white py-1.5 sm:gap-4 ${tepi}`}
          >
            {bagian.map((b) => (
              <a
                className={`inline-flex min-h-11 items-center rounded-md px-2 font-semibold text-(--t-tinta) no-underline decoration-(--t-acara) decoration-4 underline-offset-8 first:-ml-2 hover:underline ${fokus}`}
                href={`#${b.id}`}
                key={b.id}
              >
                {b.label}
              </a>
            ))}
          </nav>

          {akun && contoh ? (
            <>
              {akun.rusak ? (
                <p className={`bg-(--t-acara-muda) py-4 ${tepi}`} role="status">
                  Sebagian data akun tidak terbaca dan diganti data contoh.
                </p>
              ) : null}

              <section
                aria-labelledby="judul-jadwal"
                className="scroll-mt-14"
                id="jadwal"
              >
                <div
                  className={`pt-[clamp(1.5rem,3vw,3rem)] pb-[clamp(1.5rem,2.6vw,2.5rem)] ${tepi}`}
                >
                  <h2 className={judulBagian} id="judul-jadwal">
                    Lima kiriman ke depan
                  </h2>
                  <p
                    aria-live="polite"
                    className="mt-3 max-w-[60ch] text-[1.125rem] leading-relaxed"
                  >
                    {dijeda
                      ? "Langganan dijeda. Kiriman yang sudah terkunci tetap datang."
                      : "Matikan tanggal yang tidak Anda perlukan. Jatah porsinya tidak hangus."}
                  </p>
                </div>
                <ul className="grid gap-px lg:grid-cols-5 lg:gap-0">
                  {jadwal.map((j) => (
                    <PetakHari
                      dijeda={dijeda}
                      dilewati={akun.dilewati.includes(j.tanggal)}
                      jadwal={j}
                      key={j.id}
                      onUbah={() =>
                        setAkun({
                          ...akun,
                          dilewati: akun.dilewati.includes(j.tanggal)
                            ? akun.dilewati.filter((t) => t !== j.tanggal)
                            : [...akun.dilewati, j.tanggal],
                        })
                      }
                    />
                  ))}
                </ul>
              </section>

              <section
                aria-labelledby="judul-porsi"
                className={`py-[clamp(3rem,7vw,7rem)] ${tepi}`}
              >
                <SisaPorsi
                  dijeda={dijeda}
                  onUbahStatus={() =>
                    setAkun({ ...akun, status: dijeda ? "Aktif" : "Dijeda" })
                  }
                  porsiTerakhir={perkiraanPorsiTerakhir(
                    jadwal[0]?.tanggal ?? "",
                    infoLangganan.sisaPorsi,
                    akun.dilewati,
                  )}
                  terjadwal={dikirim.length}
                />
              </section>

              <section
                aria-labelledby="judul-pesanan"
                className={`scroll-mt-14 bg-(--t-samar) py-[clamp(2.5rem,5vw,5rem)] ${tepi}`}
                id="pesanan"
              >
                <h2 className={judulBagian} id="judul-pesanan">
                  Pesanan
                </h2>
                <div className="mt-8">
                  {pesananToko.slice(0, banyakPesanan).map((p) => (
                    <Pesanan key={p.id} pesanan={p} />
                  ))}
                  {pesananToko.length > banyakPesanan ? (
                    <button
                      className={`${tombolGaris} mb-7`}
                      onClick={() => setBanyakPesanan((n) => n + LANGKAH_PESANAN)}
                      type="button"
                    >
                      Lihat {Math.min(LANGKAH_PESANAN, pesananToko.length - banyakPesanan)} pesanan lagi
                    </button>
                  ) : null}
                  {pesananToko.length > 0 ? (
                    <p className="py-5 text-(--t-sekunder)">
                      Pesanan di bawah ini contoh.
                    </p>
                  ) : null}
                  {contoh.riwayat.map((p) => (
                    <Pesanan key={p.id} pesanan={p} />
                  ))}
                </div>
              </section>

              <div className="grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                <section
                  aria-labelledby="judul-alamat"
                  className={`scroll-mt-14 py-[clamp(2.5rem,5vw,5rem)] ${tepi}`}
                  id="alamat"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <h2 className={judulBagian} id="judul-alamat">
                      Alamat
                    </h2>
                    <button
                      className={tombolGaris}
                      onClick={() => bukaFormAlamat(null)}
                      type="button"
                    >
                      Tambah alamat
                    </button>
                  </div>
                  {akun.alamat.length === 0 ? (
                    <p className="mt-6 text-[1.125rem]">
                      Belum ada alamat. Kiriman langganan perlu satu alamat
                      tujuan.
                    </p>
                  ) : (
                    <ul className="mt-8">
                      {akun.alamat.map((a) => (
                        <li
                          className="border-t-2 border-(--t-tinta) py-6"
                          key={a.id}
                        >
                          <h3
                            className={`${judul} text-[1.5rem] leading-tight`}
                          >
                            {a.label}
                          </h3>
                          {a.utama ? (
                            <p className="mt-1 font-semibold">
                              Langganan dikirim ke sini
                            </p>
                          ) : null}
                          <p className="mt-2 max-w-[52ch] break-words">
                            {a.alamatLengkap}
                            {a.patokan ? `. ${a.patokan}` : ""}
                          </p>
                          <p className="mt-1 text-(--t-sekunder)">
                            {a.penerima}, {a.noHp}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-x-6">
                            <button
                              aria-label={`Ubah alamat ${a.label}`}
                              className={tombolTeks}
                              onClick={() => bukaFormAlamat(a)}
                              type="button"
                            >
                              Ubah
                            </button>
                            <a
                              aria-label={`Lihat ${a.label} di Google Maps, tab baru`}
                              className={tombolTeks}
                              href={tautanGoogleMaps(a)}
                              rel="noopener noreferrer"
                              target="_blank"
                            >
                              Lihat peta
                            </a>
                            {a.utama ? null : (
                              <button
                                aria-label={`Kirim langganan ke ${a.label}`}
                                className={tombolTeks}
                                onClick={() =>
                                  ubahAlamat(
                                    akun.alamat.map((x) => ({
                                      ...x,
                                      utama: x.id === a.id,
                                    })),
                                  )
                                }
                                type="button"
                              >
                                Kirim ke sini
                              </button>
                            )}
                            <button
                              aria-label={`Hapus alamat ${a.label}`}
                              className={tombolTeks}
                              onClick={() => hapusAlamat(a)}
                              type="button"
                            >
                              Hapus
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section
                  aria-labelledby="judul-profil"
                  className={`scroll-mt-14 bg-(--t-tinta) py-[clamp(2.5rem,5vw,5rem)] text-white ${tepi}`}
                  id="profil"
                >
                  <h2 className={judulBagian} id="judul-profil">
                    Profil
                  </h2>
                  <dl className="mt-8 grid gap-5">
                    {[
                      ["Nama", akun.profil.nama],
                      ["Email", akun.profil.email],
                      ["Nomor HP", akun.profil.noHp],
                      [
                        "Alergi atau pantangan",
                        akun.profil.pantangan.join(", ") || "Tidak ada",
                      ],
                    ].map(([nama, isi]) => (
                      <div key={nama}>
                        <dt className="text-(--t-langganan)">{nama}</dt>
                        <dd className="m-0 text-[1.25rem] leading-snug font-semibold break-words">
                          {isi}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <button
                    className="mt-8 inline-flex min-h-12 cursor-pointer items-center rounded-full bg-white px-6 font-semibold text-(--t-tinta) hover:bg-(--t-langganan) focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white"
                    onClick={() =>
                      setFormProfil((f) => ({
                        buka: true,
                        urutan: f.urutan + 1,
                      }))
                    }
                    type="button"
                  >
                    Ubah profil
                  </button>
                </section>
              </div>
            </>
          ) : (
            <div aria-hidden="true" className={`pt-[clamp(1.5rem,3vw,3rem)] ${tepi}`}>
              <Tulang className="h-9 w-72 max-w-full" />
              <Tulang className="mt-4 h-4 w-96 max-w-full" />
              <div className="mt-8 grid gap-3 lg:grid-cols-5">
                {[0, 1, 2, 3, 4].map((k) => (
                  <Tulang className="h-24 rounded-xl lg:h-56" key={k} />
                ))}
              </div>
            </div>
          )}
        </main>
        <Kaki>
          Akun dan jadwal ini data contoh. Perubahan hanya tersimpan di
          perangkat Anda.
        </Kaki>
      </div>

      {formAlamat ? (
        <LembarAlamat
          alamat={formAlamat.alamat}
          buka={formAlamat.buka}
          key={`alamat-${formAlamat.urutan}`}
          onSimpan={simpanAlamat}
          onTutup={() => setFormAlamat((f) => f && { ...f, buka: false })}
        />
      ) : null}
      {akun ? (
        <LembarProfil
          buka={formProfil.buka}
          key={`profil-${formProfil.urutan}`}
          onSimpan={(profil) => {
            setAkun((a) => a && { ...a, profil });
            setFormProfil((f) => ({ ...f, buka: false }));
            toast("Profil disimpan");
          }}
          onTutup={() => setFormProfil((f) => ({ ...f, buka: false }))}
          profil={akun.profil}
        />
      ) : null}
    </MotionConfig>
  );
}
