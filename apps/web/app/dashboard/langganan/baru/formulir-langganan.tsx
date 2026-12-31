"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowLeft01Icon, RepeatIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  isValidCustomerPhone,
  useCustomerCatalog,
  type CustomerFields,
  type CustomerRecord,
} from "../../pelanggan/customer-catalog";
import { emptyCustomer } from "../../pelanggan/customer-form";
import { useMenuCatalog } from "../../menu/menu-catalog";
import { ID_USAHA } from "../../../_usaha/pengaturan-usaha";
import {
  buatLangganan,
  PORSI_MAKSIMAL,
  tanggalIso,
  type DataLangganan,
} from "../../../_usaha/langganan";
import {
  alamatRincian,
  bacaAngka,
  besokDari,
  formatSingkat,
  Galat,
  kabari,
  keIsiJadwal,
  perkiraanBaru,
  useLangganan,
  type NilaiJadwal,
} from "../bagian";
import { AlamatKirim } from "./alamat-kirim";
import { IdentitasPelanggan } from "./identitas-pelanggan";
import { KalenderJadwal } from "./kalender-jadwal";
import { namaPelanggan, orangSama } from "./pelanggan-sama";
import { Pantangan } from "./pantangan";
import { RingkasanLangganan } from "./ringkasan-langganan";
import { UbinPaket } from "./ubin-paket";
import { KapsulSimpan } from "../../components/kapsul-simpan";

const LANGGANAN = "/dashboard/langganan";

type Kunci =
  | "nama"
  | "hp"
  | "alamat"
  | "paket"
  | "jatah"
  | "mulai"
  | "hari"
  | "porsi"
  | "jam";

interface Isian {
  pelangganId: string;
  nama: string;
  noHp: string;
  alamat: string;
  patokan: string;
  pesanKurir: string;
  paketId: string;
  jatah: string;
  pantangan: string;
  jadwal: NilaiJadwal;
}

interface GalatIsian {
  kunci: Kunci | null;
  teks: string;
}

const ALAMAT_MAKSIMAL = 200;

const alamatPelanggan = ({ primaryAddress: a }: CustomerRecord) =>
  a
    ? [a.address, a.apartment, a.city, a.province, a.postalCode, a.country]
        .map((s) => s.trim())
        .filter(Boolean)
        .join(", ")
    : "";

/** Nama tidak dipecah, karena "Bu" pada "Bu Siti" bukan nama depan. */
function dataPelangganBaru(nama: string, phone: string, address: string): CustomerFields {
  return {
    ...emptyCustomer,
    firstName: nama,
    phone,
    primaryAddress:
      address.length > ALAMAT_MAKSIMAL
        ? null
        : {
            firstName: nama,
            lastName: "",
            company: "",
            address,
            apartment: "",
            city: "",
            province: "",
            postalCode: "",
            country: "Indonesia",
            phone,
          },
  };
}

const porsiSah = (n: number) => n >= 1 && n <= PORSI_MAKSIMAL;

const isianAwal = (hariIni: string): Isian => ({
  pelangganId: "",
  nama: "",
  noHp: "",
  alamat: "",
  patokan: "",
  pesanKurir: "",
  paketId: "",
  jatah: "",
  pantangan: "",
  jadwal: { mulai: besokDari(hariIni), hari: [], porsi: "1", jam: "11:00" },
});

/** Isian pertama yang salah, mengikuti urutan periksaLanggananBaru. Nomor HP hanya diperiksa di sini. */
function kunciSalah(isian: Isian, paketNama: string, hariIni: string): Kunci | null {
  if (!isian.nama.trim()) return "nama";
  if (!isValidCustomerPhone(isian.noHp)) return "hp";
  if (!paketNama.trim()) return "paket";
  if (!porsiSah(bacaAngka(isian.jatah))) return "jatah";
  const { mulai, hari, porsi, jam } = isian.jadwal;
  if (!mulai || mulai < hariIni) return "mulai";
  if (hari.length === 0) return "hari";
  if (!porsiSah(bacaAngka(porsi))) return "porsi";
  if (!jam) return "jam";
  if (!isian.alamat.trim()) return "alamat";
  return null;
}

export function FormulirLangganan() {
  const { isi } = useLangganan();
  const { ready } = useMenuCatalog();
  const { ready: pelangganSiap } = useCustomerCatalog();
  if (!isi || !ready || !pelangganSiap) {
    return (
      <p className="px-5 py-10 text-center text-sm text-muted" role="status">
        Memuat formulir
      </p>
    );
  }
  return <IsiFormulir batas={isi.data.batas} kini={isi.kini} />;
}

function IsiFormulir({ batas, kini }: { batas: DataLangganan["batas"]; kini: Date }) {
  const router = useRouter();
  const { customers, storageWarning, addCustomer } = useCustomerCatalog();
  const { menus } = useMenuCatalog();
  const hariIni = tanggalIso(kini);
  const [awal] = useState(() => isianAwal(hariIni));
  const [isian, setIsian] = useState<Isian>(awal);
  /** Bertambah saat Buang, supaya isian opsional ikut tertutup. */
  const [revisi, setRevisi] = useState(0);
  const [galat, setGalat] = useState<GalatIsian | null>(null);
  const [saveBarShakeKey, setSaveBarShakeKey] = useState(0);
  const [stickyHeaderRaised, setStickyHeaderRaised] = useState(false);
  const stickyHeaderSentinelRef = useRef<HTMLDivElement>(null);
  const selesai = useRef(false);

  const dirty = JSON.stringify(isian) !== JSON.stringify(awal);
  const paketOptions = menus.filter(
    (m) => m.status === "Aktif" && (m.service === "Langganan" || m.service === "Keduanya"),
  );
  const paketNama = paketOptions.find((m) => m.id === isian.paketId)?.name ?? "";
  const jatah = bacaAngka(isian.jatah);
  const { mulai } = isian.jadwal;
  const perkiraan = useMemo(
    () => perkiraanBaru(jatah, keIsiJadwal(isian.jadwal), batas, kini),
    [jatah, isian.jadwal, batas, kini],
  );

  useEffect(() => {
    const sentinel = stickyHeaderSentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setStickyHeaderRaised(!entry.isIntersecting);
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!dirty) return;
    function tahanTutup(event: BeforeUnloadEvent) {
      if (selesai.current) return;
      event.preventDefault();
    }
    window.addEventListener("beforeunload", tahanTutup);
    return () => window.removeEventListener("beforeunload", tahanTutup);
  }, [dirty]);

  useEffect(() => {
    for (const kunci of ["nama", "hp", "alamat", "paket", "jatah", "mulai", "porsi", "jam"] as const) {
      const el = document.getElementById(`baru-${kunci}`);
      if (!el) continue;
      if (galat?.kunci === kunci) {
        el.setAttribute("aria-invalid", "true");
        el.setAttribute("aria-describedby", `baru-galat-${kunci}`);
      } else {
        el.removeAttribute("aria-invalid");
        el.removeAttribute("aria-describedby");
      }
    }
  }, [galat]);

  function ubah(bagian: Partial<Isian>) {
    setIsian((current) => ({ ...current, ...bagian }));
    setGalat(null);
  }

  function pilihPelanggan(id: string) {
    const pelanggan = customers.find((c) => c.id === id);
    if (!pelanggan) return;
    ubah({
      pelangganId: id,
      nama: namaPelanggan(pelanggan),
      noHp: pelanggan.phone,
      alamat: alamatPelanggan(pelanggan),
    });
  }

  /** Mengetik nama melepas pilihan, supaya nomor dan alamatnya tidak terbawa ke orang lain. */
  function ketikNama(nama: string) {
    const lama = customers.find((c) => c.id === isian.pelangganId);
    ubah({
      nama,
      pelangganId: "",
      ...(lama && isian.noHp === lama.phone ? { noHp: "" } : {}),
      ...(lama && isian.alamat === alamatPelanggan(lama) ? { alamat: "" } : {}),
    });
  }

  /** Mengembalikan kalimat tambahan untuk pemberitahuan bila ada yang tidak ikut tersimpan. */
  function simpanPelanggan(nama: string, noHp: string, alamat: string) {
    if (isian.pelangganId || customers.some((c) => orangSama(c, nama, noHp))) return "";
    if (!addCustomer(dataPelangganBaru(nama, noHp, alamat))) {
      return " Pelanggan belum masuk daftar Pelanggan.";
    }
    return alamat.length > ALAMAT_MAKSIMAL
      ? ` Pelanggan disimpan tanpa alamat, karena alamatnya lebih dari ${ALAMAT_MAKSIMAL} huruf.`
      : "";
  }

  function fokusKe(kunci: Kunci) {
    const pemilih =
      kunci === "hari"
        ? "#baru-jadwal input[type='checkbox']"
        : kunci === "paket"
          ? "#baru-paket :is(input, a)"
          : `#baru-${kunci}`;
    document.querySelector<HTMLElement>(pemilih)?.focus();
  }

  function simpan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Klik ganda tidak boleh membuat dua langganan.
    if (selesai.current) return;
    const kunci = kunciSalah(isian, paketNama, tanggalIso(new Date()));
    // buatLangganan langsung menyimpan, jadi nomor HP diperiksa sebelumnya.
    if (kunci === "hp") {
      setGalat({ kunci, teks: "Masukkan nomor telepon yang valid." });
      fokusKe(kunci);
      return;
    }
    const nama = isian.nama.trim();
    const noHp = isian.noHp.trim();
    const alamat = isian.alamat.trim();
    const hasil = buatLangganan(ID_USAHA, {
      pelanggan: { nama, noHp },
      tujuan: {
        penerima: nama,
        noHp,
        alamatLengkap: alamat,
        // Kurir membaca keduanya di satu baris, jadi disimpan di satu tempat.
        patokan: [
          isian.patokan.trim(),
          isian.pesanKurir.trim() && `Pesan: ${isian.pesanKurir.trim()}`,
        ]
          .filter(Boolean)
          .join(". "),
      },
      catatan: isian.pantangan,
      paket: { menuId: isian.paketId, nama: paketNama },
      jatah: bacaAngka(isian.jatah),
      jadwal: keIsiJadwal(isian.jadwal),
    });
    if (hasil.galat || !hasil.id) {
      setGalat({ kunci, teks: hasil.galat ?? "Belum tersimpan." });
      if (kunci) fokusKe(kunci);
      return;
    }
    selesai.current = true;
    kabari(hasil, `Langganan ditambahkan.${simpanPelanggan(nama, noHp, alamat)}`);
    router.push(alamatRincian(hasil.id));
  }

  function navigasiKe(href: string) {
    if (dirty) {
      setSaveBarShakeKey((key) => key + 1);
      return;
    }
    router.push(href);
  }

  const galatUntuk = (kunciList: Kunci[]) =>
    galat?.kunci && kunciList.includes(galat.kunci) ? (
      <div className="mt-1" id={`baru-galat-${galat.kunci}`}>
        <Galat>{galat.teks}</Galat>
      </div>
    ) : null;

  return (
    <div className="px-5 pb-8 sm:px-4 sm:pb-8">
      <KapsulSimpan
        form="baru-form"
        goyang={saveBarShakeKey}
        onBuang={() => {
          setIsian(awal);
          setRevisi((n) => n + 1);
          setGalat(null);
        }}
        tampil={dirty}
      />

      <div aria-hidden="true" className="h-px -mb-px" ref={stickyHeaderSentinelRef} />
      <div
        className={`sticky top-0 z-40 bg-white pt-8 transition-shadow duration-150 motion-reduce:transition-none sm:pt-3 ${
          stickyHeaderRaised ? "shadow-[0_4px_10px_rgba(0,0,0,0.06)]" : ""
        }`}
      >
        <header className="flex h-8 items-center gap-2">
          <button
            aria-label="Kembali ke Langganan"
            className="group/back relative grid size-7 shrink-0 place-items-center rounded-full bg-white text-[#101010] shadow-[0_0_0_1px_rgba(0,0,0,0.07),0_2px_20px_rgba(0,0,0,0.03),0_5px_20px_rgba(0,0,0,0.03),0_8px_60px_rgba(0,0,0,0.03)] transition-[background-color,box-shadow] duration-0 ease-[cubic-bezier(0.2,0.8,0,1)] hover:bg-[#f7f7f7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
            onClick={() => navigasiKe(LANGGANAN)}
            type="button"
          >
            <HugeiconsIcon aria-hidden="true" className="size-5" icon={ArrowLeft01Icon} size={20} strokeWidth={1.5} />
            <span aria-hidden="true" className="pointer-events-none absolute top-[calc(100%+2px)] left-1/2 z-50 flex h-7 min-w-10 -translate-x-1/2 items-center justify-center rounded-lg bg-[#101010] px-2 text-xs font-medium leading-4 text-white opacity-0 shadow-md transition-opacity duration-75 group-hover/back:opacity-100 motion-reduce:transition-none">
              Langganan
            </span>
          </button>
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1 text-sm">
            <Link
              className="inline-flex h-7 items-center gap-1 rounded-full px-1 text-sm leading-5 text-[#4a4a4a] no-underline transition-colors duration-100 ease-[cubic-bezier(0.25,0.1,0.25,1)] hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
              href={LANGGANAN}
              onClick={(event) => {
                if (dirty) {
                  event.preventDefault();
                  setSaveBarShakeKey((key) => key + 1);
                }
              }}
            >
              <HugeiconsIcon aria-hidden="true" className="shrink-0" icon={RepeatIcon} size={16} strokeWidth={1.5} />
              Langganan
            </Link>
            <span aria-hidden="true" className="text-[#4a4a4a]">/</span>
            <h1 className="truncate text-sm leading-5 font-medium text-ink">Tambah langganan</h1>
          </nav>
        </header>
      </div>

      {storageWarning ? (
        <div className="mx-auto mt-5 w-full max-w-[1320px] sm:px-6">
          <p className="rounded-lg border border-[#ead8a6] bg-[#fff9e9] px-3 py-2 text-sm text-[#634b00]" role="alert">
            {storageWarning}
          </p>
        </div>
      ) : null}

      <form
        className="mx-auto mt-5 grid w-full max-w-[1320px] grid-cols-1 gap-8 sm:px-6 xl:grid-cols-[minmax(0,820px)_300px] xl:justify-center xl:gap-12"
        id="baru-form"
        key={revisi}
        noValidate
        onSubmit={simpan}
      >
        <div className="grid min-w-0 grid-cols-1 content-start gap-8">
          <IdentitasPelanggan
            galatHp={galatUntuk(["hp"])}
            galatNama={galatUntuk(["nama"])}
            nama={isian.nama}
            noHp={isian.noHp}
            onHp={(noHp) => ubah({ noHp })}
            onNama={ketikNama}
            onPilih={pilihPelanggan}
            pelanggan={customers}
            pelangganId={isian.pelangganId}
          />
          <UbinPaket
            galat={galatUntuk(["paket"])}
            onPilih={(paketId) => ubah({ paketId })}
            paket={paketOptions}
            terpilih={isian.paketId}
          />
          <KalenderJadwal
            batas={batas}
            galatHari={galatUntuk(["hari"])}
            galatIsian={galatUntuk(["jatah", "mulai", "porsi", "jam"])}
            jadwal={isian.jadwal}
            jatah={isian.jatah}
            kini={kini}
            mulaiPalingAwal={hariIni}
            onJadwal={(jadwal) => ubah({ jadwal })}
            onJatah={(nilai) => ubah({ jatah: nilai })}
            perkiraan={perkiraan}
          />
          <AlamatKirim
            alamat={isian.alamat}
            galat={galatUntuk(["alamat"])}
            onAlamat={(alamat) => ubah({ alamat })}
            onPatokan={(patokan) => ubah({ patokan })}
            onPesanKurir={(pesanKurir) => ubah({ pesanKurir })}
            patokan={isian.patokan}
            pesanKurir={isian.pesanKurir}
          />
          {galat && !galat.kunci ? <Galat>{galat.teks}</Galat> : null}
        </div>

        <aside className="grid min-w-0 content-start gap-4 text-[13px] leading-5">
          <RingkasanLangganan
            baris={[
              { label: "Jatah", nilai: porsiSah(jatah) ? `${jatah} porsi` : null },
              ...(perkiraan && !perkiraan.habis
                ? []
                : [
                    {
                      label: "Kiriman",
                      nilai: perkiraan ? `${perkiraan.kiriman} kali` : null,
                    },
                  ]),
              { label: "Mulai", nilai: mulai >= hariIni ? formatSingkat(mulai) : null },
              {
                label: "Habis",
                nilai:
                  perkiraan &&
                  (perkiraan.habis ? formatSingkat(perkiraan.habis) : "Lebih dari 5 tahun"),
              },
            ]}
          />
          <div className="border-t border-line pt-3">
            <Pantangan nilai={isian.pantangan} onUbah={(pantangan) => ubah({ pantangan })} />
          </div>
        </aside>
      </form>
    </div>
  );
}
