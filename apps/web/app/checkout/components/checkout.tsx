"use client";

import { MotionConfig } from "motion/react";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  isian,
  judul,
  tepi,
  tombolGaris,
  tombolGelap,
  tombolGelapDiWarna,
  tombolTeks,
} from "../../_pelanggan/gaya";
import type { Halaman } from "../../_pelanggan/halaman";
import { Kaki, Kepala } from "../../_pelanggan/kepala";
import { fokusGalat, hpSah, Kolom } from "../../_pelanggan/kolom";
import { Tema } from "../../_pelanggan/tema";
import {
  alamatKebijakan,
  emailSah,
  jamAmbil,
  kebijakanTampil,
  kiniDiZona,
  type IsianCheckout,
} from "../../_usaha/aturan-usaha";
import {
  lewatiLibur,
  muatDapur,
  periksaDapur,
  periksaLibur,
} from "../../_usaha/dapur";
import { tanggalTerbuka } from "../../_usaha/langganan";
import { ID_USAHA } from "../../_usaha/pengaturan-usaha";
import {
  buatPesanan,
  kodePesanan,
  pajakPesanan,
  totalPesanan,
  type PaketPesanan,
  type Pesanan,
} from "../../_usaha/pesanan";
import {
  buatJadwalContoh,
  formatTanggal,
  isoTanggal,
  pasangAlamat,
  tautanGoogleMaps,
  type AlamatPelanggan,
} from "../../akun/components/data-akun";
import {
  LembarAlamat,
  periksaAlamat,
} from "../../akun/components/lembar-alamat";
import { muatAkun, simpanAkun } from "../../akun/components/simpanan";
import {
  alamatToko,
  formatRupiah,
  kunciKeranjang,
  type ItemKeranjang,
  type Toko,
} from "../../toko/components/data-toko";
import {
  DaftarKeranjang,
  denganMenu,
} from "../../toko/components/keranjang";
import { useToko } from "../../toko/components/pakai-toko";
import { muatKeranjang } from "../../toko/components/simpanan";
import { TokoTerkunci } from "../../toko/components/toko-terkunci";
import { tanggalPanjang } from "../../toko/components/toko-tutup";
import { periksaJadwal } from "./jadwal-kirim";
import { RangkaCheckout } from "../../_pelanggan/rangka";

const ID_FORM = "form-checkout";

const caraBayar = [
  {
    id: "dp",
    label: "DP dulu",
    keterangan: "Besar DP ditentukan penjual setelah pesanan dikonfirmasi.",
  },
  {
    id: "lunas",
    label: "Lunas sekaligus",
    keterangan: "Dibayar penuh setelah pesanan dikonfirmasi penjual.",
  },
] as const;

type CaraBayar = (typeof caraBayar)[number]["id"];

const judulHalaman = `${judul} text-[clamp(2.25rem,4.6vw,4.5rem)] leading-[0.95]`;
const judulBagian = `${judul} text-[clamp(1.5rem,2.2vw,2.125rem)] leading-tight`;
const fokusPilihan =
  "has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-(--t-tinta)";
const kartuPilihan = `flex cursor-pointer gap-3 rounded-2xl border-2 border-(--t-garis) p-4 transition-colors hover:bg-(--t-samar) has-checked:border-(--t-tinta) has-checked:bg-(--t-langganan-muda) ${fokusPilihan}`;
const radio =
  "mt-0.5 size-6 shrink-0 cursor-pointer accent-(--t-tinta) outline-none";

/** Pilihan untuk alamat yang tidak masuk area mana pun. */
const LUAR_AREA = "luar";

const persen = (tarif: number) => `${String(tarif).replace(".", ",")}%`;
const jamTeks = (jam: string) => jam.replace(":", ".");

function Catatan({
  id,
  label,
  galat,
  nilai,
  onUbah,
  placeholder,
}: {
  id: string;
  label: string;
  galat?: string;
  nilai: string;
  onUbah: (nilai: string) => void;
  placeholder: string;
}) {
  return (
    <div className="mt-5">
      <label className="block font-semibold" htmlFor={id}>
        {label}
      </label>
      <textarea
        aria-describedby={galat ? `${id}-galat` : undefined}
        aria-invalid={Boolean(galat)}
        className={`${isian} mt-2 block py-3`}
        id={id}
        maxLength={300}
        onChange={(e) => onUbah(e.target.value)}
        placeholder={placeholder}
        rows={2}
        value={nilai}
      />
      {galat ? (
        <p
          className="mt-1.5 text-[0.9375rem] font-semibold text-[#b3261e]"
          id={`${id}-galat`}
        >
          {galat}
        </p>
      ) : null}
    </div>
  );
}

export function Checkout({ contoh }: { contoh: Toko }) {
  const { toko, halaman, terkunci, siap, buka } = useToko(contoh);
  // Keranjang dan akun ada di browser, jadi isinya menunggu halaman terpasang.
  if (!siap) return <RangkaCheckout />;
  if (terkunci) {
    return (
      <TokoTerkunci
        halaman={halaman}
        idToko={toko.id}
        onBuka={buka}
        pesan={toko.preferensi.pesanPrivat}
      />
    );
  }
  return <IsiCheckout halaman={halaman} toko={toko} />;
}

function IsiCheckout({ toko, halaman }: { toko: Toko; halaman: Halaman }) {
  const [{ isi: keranjang, rusak }, setKeranjang] = useState(() =>
    muatKeranjang(toko),
  );
  const [akun, setAkun] = useState(muatAkun);
  const [idAlamat, setIdAlamat] = useState(
    () => (akun.alamat.find((a) => a.utama) ?? akun.alamat[0])?.id,
  );
  const [formAlamat, setFormAlamat] = useState<{
    buka: boolean;
    urutan: number;
    alamat: AlamatPelanggan | null;
  }>({ buka: false, urutan: 0, alamat: null });
  const { aturan } = toko;
  // Batas jam dan kapasitas hanya dikenal di toko milik dashboard ini.
  const milikDashboard = toko.id === ID_USAHA;
  const [awalTanggal] = useState(() => {
    const kini = kiniDiZona(aturan.zona);
    if (milikDashboard) {
      const buka = lewatiLibur(
        tanggalTerbuka(muatDapur(toko.id).langganan.batas, kini),
        aturan.libur,
      );
      return { min: buka, pilih: buka };
    }
    const besok = new Date(kini);
    besok.setDate(besok.getDate() + 1);
    return { min: isoTanggal(kini), pilih: isoTanggal(besok) };
  });
  const [tanggal, setTanggal] = useState(awalTanggal.pilih);
  const [jamPilih, setJam] = useState("11:30");
  const [mauAmbil, setMauAmbil] = useState(false);
  const [idTempat, setIdTempat] = useState("");
  const [idArea, setIdArea] = useState("");
  const [catatan, setCatatan] = useState(() => akun.profil.pantangan.join(", "));
  const [dapur, setDapur] = useState("");
  const [perusahaan, setPerusahaan] = useState("");
  const [whatsapp, setWhatsapp] = useState(akun.profil.noHp);
  const [email, setEmail] = useState(akun.profil.email);
  const [bayar, setBayar] = useState<CaraBayar>("dp");
  const [galat, setGalat] = useState<{
    whatsapp?: string;
    email?: string;
    perusahaan?: string;
    pantangan?: string;
    dapur?: string;
    alamat?: string;
    area?: string;
    jadwal?: string | null;
    simpan?: string;
  }>({});
  const [selesai, setSelesai] = useState<Pesanan | null>(null);
  const judulSelesai = useRef<HTMLHeadingElement>(null);

  // Menu, harga, atau keranjang bisa berubah dari tab lain.
  useEffect(() => setKeranjang(muatKeranjang(toko)), [toko]);

  useEffect(() => {
    if (!selesai) return;
    window.scrollTo(0, 0);
    judulSelesai.current?.focus();
  }, [selesai]);

  const { kepala, tema } = halaman;
  const nama = kepala.atur.nama?.trim() || "Toko tanpa nama";
  const rumah = alamatToko(toko.slug);
  const isi = denganMenu(keranjang, toko.katalog);
  const paket = isi.map(
    ({ menu, menuId, jumlahPorsi, catatan }): PaketPesanan => ({
      menuId,
      nama: menu.nama,
      layanan: menu.layanan,
      hargaPerPorsi: menu.hargaPerPorsi,
      jumlahPorsi,
      catatan,
      ...(menu.bebasPajak ? { bebasPajak: true as const } : {}),
    }),
  );
  const { aktif: kenaPajak, ...aturanPajak } = aturan.pajak;
  const adaLangganan = isi.some((i) => i.menu.layanan === "Langganan");
  // Langganan dikirim berkali-kali lewat jadwal harian, jadi belum bisa diambil
  // sendiri dan ongkir totalnya belum diketahui saat memesan.
  const tempatAmbil = adaLangganan ? [] : aturan.lokasi.filter((l) => l.ambil);
  const tempat = mauAmbil
    ? (tempatAmbil.find((l) => l.id === idTempat) ?? tempatAmbil[0])
    : undefined;
  const { area: daftarArea, luarArea } = aturan.pengiriman;
  const area = tempat ? undefined : daftarArea.find((a) => a.id === idArea);
  const ongkir = tempat ? 0 : adaLangganan ? null : (area?.tarif ?? null);
  const pilihanJam = tempat ? jamAmbil(tempat) : aturan.pengiriman.jam;
  const jam = pilihanJam.includes(jamPilih) ? jamPilih : pilihanJam[0]!;
  const kebijakan = kebijakanTampil(aturan);
  const tagihan = {
    paket,
    ongkir,
    ...(kenaPajak ? { pajak: aturanPajak } : {}),
  };
  const total = totalPesanan(tagihan);
  const pajak = pajakPesanan(tagihan);
  const { isian: aturanIsian, kontak } = aturan.checkout;
  const tampil = (kunci: IsianCheckout) => aturanIsian[kunci] !== "sembunyi";
  const boleh = (kunci: IsianCheckout) =>
    aturanIsian[kunci] === "wajib" ? "" : " (boleh kosong)";
  const lupa = (kunci: IsianCheckout, nilai: string, pesan: string) =>
    aturanIsian[kunci] === "wajib" && !nilai.trim() ? pesan : undefined;
  const adaAcara = isi.some((i) => i.menu.layanan !== "Langganan");
  const alamat = akun.alamat.find((a) => a.id === idAlamat);

  function ubahKeranjang(baru: ItemKeranjang[]) {
    setKeranjang({ isi: baru, rusak: false });
    try {
      window.localStorage.setItem(kunciKeranjang(toko.id), JSON.stringify(baru));
    } catch {
      // Penyimpanan penuh atau diblokir: perubahan berlaku di halaman ini saja.
    }
  }

  const bukaAlamat = (alamat: AlamatPelanggan | null) =>
    setFormAlamat((f) => ({ buka: true, urutan: f.urutan + 1, alamat }));
  const tambahAlamat = () => bukaAlamat(null);

  function simpanAlamat(form: AlamatPelanggan) {
    const id = `alm-${Date.now()}`;
    const baru = { ...akun, alamat: pasangAlamat(akun.alamat, form, id) };
    setAkun(baru);
    simpanAkun(baru, buatJadwalContoh(new Date()));
    setIdAlamat(form.id || id);
    setGalat((g) => ({ ...g, alamat: undefined }));
    setFormAlamat((f) => ({ ...f, buka: false }));
  }

  function kirim(event: FormEvent) {
    event.preventDefault();
    const kini = kiniDiZona(aturan.zona);
    let jadwal =
      periksaJadwal(tanggal, jam, kini) ?? periksaLibur(tanggal, aturan.libur);
    if (!jadwal && milikDashboard) {
      const { pesanan, langganan } = muatDapur(toko.id);
      jadwal = periksaDapur(
        { tanggal, paket, kapasitas: aturan.kapasitas },
        pesanan,
        langganan,
        kini,
      );
    }
    const temuan = {
      whatsapp:
        kontak !== "email" && !hpSah(whatsapp)
          ? "Isi nomor WhatsApp, 8 angka atau lebih."
          : undefined,
      email:
        kontak !== "whatsapp" && !emailSah(email.trim())
          ? "Tulis email seperti nama@contoh.id."
          : undefined,
      perusahaan: lupa("perusahaan", perusahaan, "Isi nama perusahaan."),
      area:
        !tempat && daftarArea.length > 0 && !area && !(luarArea && idArea === LUAR_AREA)
          ? "Pilih area kirim."
          : undefined,
      jadwal,
      pantangan: lupa(
        "pantangan",
        catatan,
        "Isi alergi atau pantangan. Tulis tidak ada bila memang tidak ada.",
      ),
      dapur: lupa("dapur", dapur, "Isi catatan untuk dapur."),
    };
    const kurang = tempat
      ? undefined
      : alamat
        ? Object.values(periksaAlamat(alamat, aturanIsian))[0]
        : "Tambahkan alamat tujuan dulu.";
    setGalat({ ...temuan, alamat: kurang });
    if (Object.values(temuan).some(Boolean)) {
      fokusGalat(ID_FORM);
      return;
    }
    if (kurang) {
      bukaAlamat(alamat ?? null);
      return;
    }
    const kosong = { patokan: "", latitude: "", longitude: "" };
    const pesanan = buatPesanan(toko.id, {
      ...(aturan.awalanPesanan ? { awalan: aturan.awalanPesanan } : {}),
      pemesan: {
        nama: akun.profil.nama,
        noHp: kontak === "email" ? "" : whatsapp.trim(),
        email: kontak === "whatsapp" ? "" : email.trim(),
      },
      tujuan: tempat
        ? {
            penerima: akun.profil.nama,
            noHp: "",
            alamatLengkap: tempat.alamat,
            ...kosong,
          }
        : {
            // Isian yang disembunyikan pemilik tidak ikut terkirim.
            penerima:
              (tampil("penerima") && alamat!.penerima) || akun.profil.nama,
            noHp: tampil("telepon") ? alamat!.noHp : "",
            alamatLengkap: alamat!.alamatLengkap,
            patokan: tampil("patokan") ? alamat!.patokan : "",
            latitude: alamat!.latitude,
            longitude: alamat!.longitude,
          },
      ...(tempat ? { ambil: tempat.nama } : {}),
      ...(area ? { area: area.nama } : {}),
      ...(ongkir === null ? {} : { ongkir }),
      tanggal,
      jam,
      catatan: tampil("pantangan") ? catatan.trim() : "",
      ...(tampil("dapur") && dapur.trim() ? { dapur: dapur.trim() } : {}),
      ...(tampil("perusahaan") && perusahaan.trim()
        ? { perusahaan: perusahaan.trim() }
        : {}),
      caraBayar: adaAcara ? bayar : null,
      paket,
      ...(kenaPajak ? { pajak: aturanPajak } : {}),
    }, aturan.terimaOtomatis);
    if (!pesanan) {
      setGalat({
        simpan:
          "Pesanan tidak tersimpan karena penyimpanan browser penuh atau diblokir. Keranjang Anda tetap ada.",
      });
      return;
    }
    setSelesai(pesanan);
    ubahKeranjang([]);
  }

  let badan: ReactNode;
  if (selesai) {
    const ditentukan = [
      selesai.ongkir === null ? "ongkir" : "",
      selesai.caraBayar === "dp" ? "besar DP" : "",
    ].filter(Boolean);
    const baris: [string, ReactNode][] = [
      selesai.ambil
        ? ["Ambil di", `${selesai.ambil}, ${selesai.tujuan.alamatLengkap}`]
        : [
            "Kirim ke",
            `${selesai.tujuan.penerima}, ${selesai.tujuan.alamatLengkap}`,
          ],
      [
        selesai.ambil ? "Waktu ambil" : "Waktu kirim",
        `${formatTanggal(selesai.tanggal)}, pukul ${jamTeks(selesai.jam)}`,
      ],
      [
        "Paket",
        selesai.paket.map((p) => `${p.jumlahPorsi} porsi ${p.nama}`).join(", "),
      ],
      ...(tampil("pantangan")
        ? [["Alergi atau pantangan", selesai.catatan || "Tidak ada"] as [string, ReactNode]]
        : []),
      ...(selesai.dapur
        ? [["Catatan untuk dapur", selesai.dapur] as [string, ReactNode]]
        : []),
      [
        "Cara bayar",
        caraBayar.find((c) => c.id === selesai.caraBayar)?.label ??
          "Dikonfirmasi penjual",
      ],
      ...(selesai.ongkir
        ? [["Ongkir", formatRupiah(selesai.ongkir)] as [string, ReactNode]]
        : []),
      [
        selesai.ongkir === null ? "Total sebelum ongkir" : "Total",
        formatRupiah(totalPesanan(selesai)),
      ],
    ];
    badan = (
      <main
        className="grid flex-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
        id="isi"
      >
        <div
          className={`bg-(--t-langganan) py-[clamp(2.5rem,6vw,6rem)] ${tepi}`}
        >
          <h1
            className={`${judulHalaman} outline-none`}
            ref={judulSelesai}
            tabIndex={-1}
          >
            Pesanan {kodePesanan(selesai)}{" "}
            {selesai.status === "Diterima"
              ? "diterima"
              : "menunggu konfirmasi"}
          </h1>
          <p className="mt-5 max-w-[46ch] text-[1.125rem] leading-relaxed">
            {ditentukan.length === 0
              ? selesai.status === "Diterima"
                ? `${nama} sudah menerima pesanan ini.`
                : `${nama} akan memeriksa pesanan ini.`
              : `${nama} menentukan ${ditentukan.join(" dan ")} ${
                  selesai.status === "Diterima"
                    ? "berikutnya."
                    : "setelah menerima pesanan ini."
                }`}
          </p>
          <p className="mt-3 max-w-[46ch] leading-relaxed">
            Masih simulasi: pesanan hanya tersimpan di browser ini, dan belum ada
            pembayaran.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link className={tombolGelapDiWarna} href="/akun#pesanan">
              Lihat di Akun saya
            </Link>
            <Link className={tombolGaris} href={rumah}>
              Kembali ke toko
            </Link>
          </div>
        </div>
        <dl className={`grid content-start py-[clamp(1.5rem,5vw,5rem)] ${tepi}`}>
          {baris.map(([label, nilai]) => (
            <div
              className="border-b-2 border-(--t-langganan-muda) py-4"
              key={label}
            >
              <dt className="text-(--t-sekunder)">{label}</dt>
              <dd className="m-0 mt-1 text-[1.125rem] leading-snug font-semibold break-words">
                {nilai}
              </dd>
            </div>
          ))}
        </dl>
      </main>
    );
  } else if (!toko.menerima) {
    badan = (
      <main
        className={`flex-1 bg-(--t-acara-muda) py-[clamp(2.5rem,7vw,7rem)] ${tepi}`}
        id="isi"
      >
        <h1 className={judulHalaman}>
          {toko.tutup ? "Toko sedang tutup" : "Toko belum menerima pesanan"}
        </h1>
        {toko.tutup && toko.preferensi.pesanTutup ? (
          <p className="mt-5 max-w-[60ch] text-[1.125rem] leading-relaxed break-words whitespace-pre-line">
            {toko.preferensi.pesanTutup}
          </p>
        ) : null}
        {toko.tutup && toko.preferensi.bukaLagi ? (
          <p className="mt-3 text-[1.125rem] font-semibold">
            Buka lagi {tanggalPanjang(toko.preferensi.bukaLagi)}.
          </p>
        ) : null}
        <p className="mt-5 max-w-[46ch] text-[1.125rem] leading-relaxed">
          Isi keranjang Anda tetap tersimpan. Menu dan harganya masih bisa
          dilihat di toko.
        </p>
        <Link className={`${tombolGelap} mt-7`} href={rumah}>
          Kembali ke toko
        </Link>
      </main>
    );
  } else {
    const kosong = isi.length === 0;
    badan = (
      <main
        className={`grid flex-1 ${kosong ? "" : "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]"}`}
        id="isi"
      >
        {kosong ? null : (
          <div className={`py-[clamp(1.75rem,4vw,4rem)] ${tepi}`}>
            <h1 className={judulHalaman}>Checkout</h1>
            <form
              className="mt-[clamp(1.75rem,3vw,3rem)] grid gap-[clamp(2.25rem,4vw,3.5rem)]"
              id={ID_FORM}
              noValidate
              onSubmit={kirim}
            >
              <section aria-labelledby="judul-kontak">
                <h2 className={judulBagian} id="judul-kontak">
                  Kontak Anda
                </h2>
                <div className="mt-4 grid gap-5 xl:grid-cols-2">
                  {kontak === "email" ? null : (
                    <Kolom
                      autoComplete="tel"
                      galat={galat.whatsapp}
                      id="kontak-whatsapp"
                      label="Nomor WhatsApp"
                      maxLength={20}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      type="tel"
                      value={whatsapp}
                    />
                  )}
                  {kontak === "whatsapp" ? null : (
                    <Kolom
                      autoComplete="email"
                      galat={galat.email}
                      id="kontak-email"
                      label="Email"
                      maxLength={120}
                      onChange={(e) => setEmail(e.target.value)}
                      type="email"
                      value={email}
                    />
                  )}
                  {tampil("perusahaan") ? (
                    <Kolom
                      autoComplete="organization"
                      galat={galat.perusahaan}
                      id="nama-perusahaan"
                      label={`Nama perusahaan${boleh("perusahaan")}`}
                      maxLength={100}
                      onChange={(e) => setPerusahaan(e.target.value)}
                      value={perusahaan}
                    />
                  ) : null}
                </div>
              </section>

              {tempatAmbil.length > 0 ? (
                <fieldset className="min-w-0">
                  <legend className={judulBagian}>Dikirim atau diambil?</legend>
                  <div className="mt-4 grid gap-4 xl:grid-cols-2">
                    {[
                      {
                        ambil: false,
                        label: "Dikirim ke alamat",
                        keterangan: "Kurir mengantar ke tujuan Anda.",
                      },
                      {
                        ambil: true,
                        label: "Ambil sendiri",
                        keterangan: "Tanpa ongkir, diambil di dapur kami.",
                      },
                    ].map((c) => (
                      <label className={kartuPilihan} key={c.label}>
                        <input
                          checked={c.ambil === Boolean(tempat)}
                          className={radio}
                          name="cara-terima"
                          onChange={() => {
                            setMauAmbil(c.ambil);
                            setGalat((g) => ({
                              ...g,
                              alamat: undefined,
                              area: undefined,
                              jadwal: null,
                            }));
                          }}
                          type="radio"
                        />
                        <span>
                          <span className="block font-semibold">{c.label}</span>
                          <span className="mt-1 block leading-snug">
                            {c.keterangan}
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ) : null}

              {tempat ? (
                <fieldset className="min-w-0">
                  <legend className={judulBagian}>Ambil di mana?</legend>
                  <div className="mt-4 grid gap-4 xl:grid-cols-2">
                    {tempatAmbil.map((l) => (
                      <label className={kartuPilihan} key={l.id}>
                        <input
                          checked={l.id === tempat.id}
                          className={radio}
                          name="tempat-ambil"
                          onChange={() => setIdTempat(l.id)}
                          type="radio"
                        />
                        <span className="min-w-0 break-words">
                          <span className="block font-semibold">{l.nama}</span>
                          <span className="mt-1 block leading-snug whitespace-pre-line">
                            {l.alamat}
                          </span>
                          <span className="mt-1 block text-[0.9375rem]">
                            Pukul {jamTeks(l.buka)} sampai {jamTeks(l.tutup)}
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ) : (
                <section aria-labelledby="judul-alamat">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className={judulBagian} id="judul-alamat">
                      Kirim ke mana?
                    </h2>
                    <button
                      className={tombolGaris}
                      onClick={tambahAlamat}
                      type="button"
                    >
                      Tambah alamat
                    </button>
                  </div>
                  {toko.wilayah ? (
                    <p className="mt-2">Wilayah antar toko ini: {toko.wilayah}</p>
                  ) : null}
                  <p
                    className="mt-2 font-semibold text-[#b3261e] empty:hidden"
                    role="alert"
                  >
                    {galat.alamat}
                  </p>
                  {akun.alamat.length === 0 ? (
                    <p className="mt-3">Belum ada alamat tersimpan.</p>
                  ) : (
                    <ul className="mt-4 grid gap-x-4 gap-y-2 xl:grid-cols-2">
                      {akun.alamat.map((a) => (
                        <li className="flex flex-col items-start" key={a.id}>
                          <label className={`${kartuPilihan} w-full flex-1`}>
                            <input
                              checked={a.id === idAlamat}
                              className={radio}
                              name="alamat"
                              onChange={() => setIdAlamat(a.id)}
                              type="radio"
                            />
                            <span className="min-w-0 break-words">
                              <span className="block font-semibold">
                                {a.label}
                              </span>
                              <span className="mt-1 block leading-snug">
                                {a.alamatLengkap}
                                {tampil("patokan") && a.patokan
                                  ? `. ${a.patokan}`
                                  : ""}
                              </span>
                              <span className="mt-1 block text-[0.9375rem]">
                                {tampil("penerima") ? a.penerima : ""}
                                {tampil("penerima") && tampil("telepon") && a.noHp
                                  ? ", "
                                  : ""}
                                {tampil("telepon") ? (
                                  <span className="whitespace-nowrap">
                                    {a.noHp}
                                  </span>
                                ) : null}
                              </span>
                            </span>
                          </label>
                          <a
                            aria-label={`Lihat ${a.label} di Google Maps, tab baru`}
                            className={tombolTeks}
                            href={tautanGoogleMaps(a)}
                            rel="noopener noreferrer"
                            target="_blank"
                          >
                            Lihat peta
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                  {daftarArea.length > 0 ? (
                    <fieldset
                      aria-describedby={galat.area ? "galat-area" : undefined}
                      className="mt-6 min-w-0"
                    >
                      <legend className="text-[1.125rem] font-semibold">
                        Area kirim
                      </legend>
                      <div className="mt-3 grid gap-3 xl:grid-cols-2">
                        {[
                          ...daftarArea,
                          ...(luarArea
                            ? [
                                {
                                  id: LUAR_AREA,
                                  nama: "Area lain",
                                  cakupan: "Alamat Anda tidak ada di daftar ini.",
                                  tarif: null,
                                },
                              ]
                            : []),
                        ].map((a) => (
                          <label className={kartuPilihan} key={a.id}>
                            <input
                              aria-invalid={Boolean(galat.area)}
                              checked={a.id === idArea}
                              className={radio}
                              name="area-kirim"
                              onChange={() => {
                                setIdArea(a.id);
                                setGalat((g) => ({ ...g, area: undefined }));
                              }}
                              type="radio"
                            />
                            <span className="min-w-0 flex-1 break-words">
                              <span className="block font-semibold">{a.nama}</span>
                              {a.cakupan ? (
                                <span className="mt-1 block leading-snug">
                                  {a.cakupan}
                                </span>
                              ) : null}
                              <span className="mt-1 block text-[0.9375rem]">
                                {a.tarif === null
                                  ? "Ongkir dikonfirmasi penjual"
                                  : a.tarif === 0
                                    ? "Ongkir gratis"
                                    : `Ongkir ${formatRupiah(a.tarif)}${adaLangganan ? " sekali kirim" : ""}`}
                              </span>
                            </span>
                          </label>
                        ))}
                      </div>
                      {galat.area ? (
                        <p
                          className="mt-2 font-semibold text-[#b3261e]"
                          id="galat-area"
                          role="alert"
                        >
                          {galat.area}
                        </p>
                      ) : null}
                      {luarArea ? null : (
                        <p className="mt-2">
                          Toko ini belum mengantar ke luar area di atas.
                        </p>
                      )}
                    </fieldset>
                  ) : null}
                </section>
              )}

              <section aria-labelledby="judul-jadwal">
                <h2 className={judulBagian} id="judul-jadwal">
                  {tempat ? "Kapan diambil?" : "Kapan dikirim?"}
                </h2>
                {!tempat && aturan.pengiriman.catatan ? (
                  <p className="mt-2 max-w-[60ch] whitespace-pre-line">
                    {aturan.pengiriman.catatan}
                  </p>
                ) : null}
                <div className="mt-4 grid gap-5 xl:grid-cols-2">
                  <Kolom
                    galat={galat.jadwal ?? undefined}
                    id="tanggal-kirim"
                    label={
                      tempat
                        ? "Tanggal ambil"
                        : adaAcara
                          ? "Tanggal acara"
                          : "Mulai kirim"
                    }
                    min={awalTanggal.min}
                    onChange={(e) => {
                      setTanggal(e.target.value);
                      setGalat((g) => ({ ...g, jadwal: null }));
                    }}
                    required
                    type="date"
                    value={tanggal}
                  />
                  <fieldset className="min-w-0">
                    <legend className="font-semibold">
                      {tempat ? "Jam ambil" : "Jam kirim"}
                    </legend>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {pilihanJam.map((j) => (
                        <label
                          className={`relative inline-flex min-h-12 cursor-pointer items-center rounded-full border-2 border-(--t-tinta) px-4 font-semibold tabular-nums transition-colors not-has-checked:hover:bg-(--t-samar) has-checked:bg-(--t-tinta) has-checked:text-white ${fokusPilihan}`}
                          key={j}
                        >
                          <input
                            checked={j === jam}
                            className="sr-only"
                            name="jam"
                            onChange={() => {
                              setJam(j);
                              setGalat((g) => ({ ...g, jadwal: null }));
                            }}
                            type="radio"
                          />
                          {jamTeks(j)}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </div>
                {tampil("pantangan") ? (
                  <Catatan
                    galat={galat.pantangan}
                    id="catatan-pantangan"
                    label={`Alergi atau pantangan${boleh("pantangan")}`}
                    nilai={catatan}
                    onUbah={setCatatan}
                    placeholder="Contoh: tanpa kacang, sambal dipisah"
                  />
                ) : null}
                {tampil("dapur") ? (
                  <Catatan
                    galat={galat.dapur}
                    id="catatan-dapur"
                    label={`Catatan untuk dapur${boleh("dapur")}`}
                    nilai={dapur}
                    onUbah={setDapur}
                    placeholder="Contoh: nasi dibungkus terpisah"
                  />
                ) : null}
              </section>

              {adaAcara ? (
                <fieldset className="min-w-0">
                  <legend className={judulBagian}>Mau bayar bagaimana?</legend>
                  <div className="mt-4 grid gap-4 xl:grid-cols-2">
                    {caraBayar.map((c) => (
                      <label className={kartuPilihan} key={c.id}>
                        <input
                          checked={c.id === bayar}
                          className={radio}
                          name="bayar"
                          onChange={() => setBayar(c.id)}
                          type="radio"
                        />
                        <span>
                          <span className="block font-semibold">{c.label}</span>
                          <span className="mt-1 block leading-snug">
                            {c.keterangan}
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ) : null}
            </form>
          </div>
        )}

        <section
          aria-labelledby="judul-pesanan"
          className={`bg-(--t-samar) ${tepi}`}
          key="pesanan"
        >
          <div className="py-[clamp(1.75rem,4vw,4rem)] lg:sticky lg:top-0">
            {kosong ? (
              <h1 className={judulHalaman} id="judul-pesanan">
                Keranjang masih kosong
              </h1>
            ) : (
              <h2 className={judulBagian} id="judul-pesanan">
                Pesanan Anda
              </h2>
            )}
            {rusak ? (
              <p className="mt-4 rounded-xl bg-(--t-acara-muda) p-4" role="status">
                Sebagian isi keranjang tidak terbaca atau menunya sudah tidak
                dijual, jadi dilepas. Silakan periksa lagi pesanan Anda.
              </p>
            ) : null}
            <DaftarKeranjang
              katalog={toko.katalog}
              keranjang={keranjang}
              onUbah={ubahKeranjang}
            />
            {kosong ? (
              <>
                <p className="mt-5 text-[1.125rem]">
                  Pilih paket di toko dulu, lalu kembali ke sini.
                </p>
                <Link className={`${tombolGelap} mt-6`} href={rumah}>
                  Lihat menu
                </Link>
              </>
            ) : (
              <>
                <dl className="mt-5 grid gap-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <dt>Ongkir</dt>
                    <dd className="m-0 font-semibold">
                      {tempat
                        ? "Tanpa ongkir"
                        : ongkir === null
                          ? "Dikonfirmasi penjual"
                          : ongkir === 0
                            ? "Gratis"
                            : formatRupiah(ongkir)}
                    </dd>
                  </div>
                  {pajak > 0 ? (
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <dt>
                        Pajak {persen(aturanPajak.tarif)}
                        {aturanPajak.termasuk ? ", sudah termasuk" : ""}
                      </dt>
                      <dd className="m-0 font-semibold">{formatRupiah(pajak)}</dd>
                    </div>
                  ) : null}
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <dt>
                      {ongkir === null ? "Total sebelum ongkir" : "Total"}
                    </dt>
                    <dd className={`${judul} m-0 text-[1.75rem]`}>
                      {formatRupiah(total)}
                    </dd>
                  </div>
                </dl>
                <button
                  className={`${tombolGelap} mt-5 w-full`}
                  form={ID_FORM}
                  type="submit"
                >
                  Kirim pesanan
                </button>
                <p
                  className="mt-3 font-semibold text-[#b3261e] empty:hidden"
                  role="alert"
                >
                  {galat.simpan}
                </p>
                {kebijakan.length > 0 ? (
                  <nav aria-label="Kebijakan toko" className="mt-3 leading-snug">
                    <p>Baca sebelum memesan:</p>
                    <ul className="flex list-none flex-wrap gap-x-5 p-0">
                      {kebijakan.map((k) => (
                        <li key={k.id}>
                          <Link
                            className={tombolTeks}
                            href={alamatKebijakan(toko.slug, k.id)}
                            target="_blank"
                          >
                            {k.label}
                            <span className="sr-only">, tab baru</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                ) : null}
                <p className="mt-3 leading-snug">
                  Masih simulasi. Pesanan hanya tersimpan di browser ini, tanpa
                  pembayaran.
                </p>
              </>
            )}
          </div>
        </section>
      </main>
    );
  }

  return (
    <MotionConfig reducedMotion={tema.gerak === "tenang" ? "always" : "user"}>
      <Tema gerak={tema.gerak} huruf={tema.huruf} warna={tema.warna} />
      <div
        className="flex min-h-dvh flex-col overflow-x-clip bg-white text-(--t-tinta)"
        data-gerak=""
      >
        <Kepala
          toko={{ nama, logo: kepala.atur.logo || null, alamat: rumah }}
        />
        {badan}
        <Kaki milikToko>
          Akun dan alamat di halaman ini data contoh, tersimpan di perangkat
          Anda.
        </Kaki>
      </div>
      <LembarAlamat
        alamat={formAlamat.alamat}
        buka={formAlamat.buka}
        isian={aturanIsian}
        key={formAlamat.urutan}
        onSimpan={simpanAlamat}
        onTutup={() => setFormAlamat((f) => ({ ...f, buka: false }))}
      />
    </MotionConfig>
  );
}
