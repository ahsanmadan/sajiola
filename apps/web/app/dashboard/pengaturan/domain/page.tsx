"use client";

import {
  CheckmarkCircle02Icon,
  Copy01Icon,
  Delete02Icon,
  Globe02Icon,
  PlusSignIcon,
  SquareLock02Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion, useAnimate, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { LIHAT_SAJA } from "@/app/_pelanggan/simpanan-halaman";
import {
  muatAturan,
  periksaDomain,
  rapikanDomain,
  simpanAturan,
} from "../../../_usaha/aturan-usaha";
import {
  domainGratis,
  ID_USAHA,
  muatPengaturanUsaha,
  pengaturanAwal,
  periksaSlug,
  rapikanSlug,
  simpanPengaturanUsaha,
} from "../../../_usaha/pengaturan-usaha";
import { kabarkanPerubahan } from "../../notifikasi/use-notifikasi";
import { BilahSimpan } from "../../toko-online/bilah-simpan";
import { Pratinjau } from "../../toko-online/pratinjau";
import { HalamanPengaturan } from "../components/kerangka";
import { gayaIsian, Kartu, Lencana, TombolPil } from "../components/potongan";
import { useDraf } from "../components/use-draf";
import { RangkaLayar } from "../../components/rangka";

const halus = [0.22, 1, 0.36, 1] as const;
const langkahDns = [
  "Masuk ke tempat kamu membeli domain, lalu buka pengaturan DNS.",
  "Salin catatan DNS dari Sajiola. Nilainya muncul setelah server siap.",
  "Tunggu catatannya terbaca. Setelah itu domainmu aktif sendiri.",
];
const gayaIkon =
  "grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-[#4a4a4a] transition-colors hover:bg-[#f2f2f2] hover:text-[#101010] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-md:size-10 motion-reduce:transition-none";

/** Ketikan yang boleh, termasuk tanda hubung di ujung selama masih diketik. */
const saatDiketik = (teks: string) => {
  const rapi = rapikanSlug(teks);
  return rapi && /[^a-z0-9]$/i.test(teks) ? `${rapi}-` : rapi;
};

const muat = () => ({ slug: (muatPengaturanUsaha() ?? pengaturanAwal).slug });

export default function PengaturanDomain() {
  const { isi, ubah, berubah, buang, selesai } = useDraf(muat);
  const [tersimpan, setTersimpan] = useState("");
  const [domain, setDomain] = useState<string[]>([]);
  const [memeriksa, setMemeriksa] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [toko, gerakToko] = useAnimate<HTMLDivElement>();
  const [bilah, gerakBilah] = useAnimate<HTMLLabelElement>();
  const diam = useReducedMotion();
  const tunggu = useRef(0);

  useEffect(() => {
    setTersimpan(muat().slug);
    setDomain(muatAturan(ID_USAHA).domain);
    return () => window.clearTimeout(tunggu.current);
  }, []);

  function periksa(slug: string): boolean {
    window.clearTimeout(tunggu.current);
    setMemeriksa(false);
    const pesan = periksaSlug(rapikanSlug(slug));
    setGalat(pesan);
    if (diam) return !pesan;
    if (pesan) {
      if (bilah.current)
        void gerakBilah(bilah.current, { x: [0, -8, 8, -5, 5, 0] }, { duration: 0.35 });
    } else if (toko.current) {
      void gerakToko(
        toko.current,
        { opacity: [0.25, 1], filter: ["blur(8px)", "blur(0px)"], scale: [1.03, 1] },
        { duration: 0.7, ease: halus },
      );
    }
    return !pesan;
  }

  function ketik(teks: string) {
    const slug = saatDiketik(teks);
    ubah({ slug });
    setGalat(null);
    setMemeriksa(true);
    window.clearTimeout(tunggu.current);
    tunggu.current = window.setTimeout(() => periksa(slug), 500);
  }

  function simpan() {
    if (!isi || !periksa(isi.slug)) return false;
    const slug = rapikanSlug(isi.slug);
    const lama = muat().slug;
    const { slugLama } = muatAturan(ID_USAHA);
    const berhasil =
      simpanPengaturanUsaha({ ...(muatPengaturanUsaha() ?? pengaturanAwal), slug }) &&
      simpanAturan(ID_USAHA, {
        slugLama: [...slugLama, lama].filter((s) => s !== slug),
      });
    if (berhasil) setTersimpan(slug);
    return selesai(berhasil, muat);
  }

  function simpanDomain(baru: string[]): boolean {
    if (!simpanAturan(ID_USAHA, { domain: baru })) {
      toast.error("Belum tersimpan. Penyimpanan browser penuh atau diblokir.");
      return false;
    }
    setDomain(baru);
    kabarkanPerubahan();
    return true;
  }

  function hapus(nama: string) {
    const lama = domain;
    if (!simpanDomain(domain.filter((d) => d !== nama))) return;
    toast(`${nama} dihapus.`, {
      action: { label: "Urungkan", onClick: () => simpanDomain(lama) },
    });
  }

  const lain = Boolean(isi && isi.slug !== tersimpan);
  return (
    <HalamanPengaturan ikon={Globe02Icon} judul="Domain" rangka={<RangkaLayar label="Memuat alamat toko" tinggi="h-[490px]" />} siap={isi !== null}>
      {isi ? (
        <>
          <section
            aria-label="Alamat gratis"
            className="overflow-hidden rounded-[22px] bg-[#e6eee5] max-md:rounded-[18px]"
          >
            <div className="px-4.5 pt-4 pb-2 max-md:px-3 max-md:pt-3">
              <label
                className="flex h-13 min-w-0 cursor-text items-center rounded-full bg-white pr-3 pl-4.5 text-[18px] text-ink transition-shadow focus-within:shadow-[0_0_0_2px_#17231b] max-md:h-12 max-md:pl-3.5 max-md:text-base motion-reduce:transition-none"
                ref={bilah}
              >
                <HugeiconsIcon
                  aria-hidden="true"
                  className="mr-2.5 shrink-0 text-muted max-md:hidden"
                  icon={SquareLock02Icon}
                  size={18}
                  strokeWidth={1.5}
                />
                <span aria-hidden="true" className="text-muted max-md:hidden">
                  https://
                </span>
                <input
                  aria-describedby="keterangan-alamat"
                  aria-invalid={galat ? true : undefined}
                  aria-label="Alamat toko"
                  autoComplete="off"
                  className="field-sizing-content max-w-full min-w-6 border-0 bg-transparent p-0 font-medium outline-none"
                  onBlur={() => {
                    if (memeriksa) periksa(isi.slug);
                  }}
                  onChange={(e) => ketik(e.target.value)}
                  spellCheck={false}
                  value={isi.slug}
                />
                <span aria-hidden="true" className="shrink-0 text-muted">
                  .sajiola.id
                </span>
                <span
                  className="ml-auto flex shrink-0 items-center gap-1.5 pl-3 text-[13px] text-accent-strong"
                  role="status"
                >
                  {memeriksa ? (
                    <>
                      <span
                        aria-hidden="true"
                        className="size-4 animate-spin rounded-full border-2 border-line border-t-accent motion-reduce:animate-none"
                      />
                      <span className="max-md:sr-only">Memeriksa</span>
                    </>
                  ) : lain && !galat ? (
                    <motion.span
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex items-center gap-1.5"
                      initial={{ opacity: 0, scale: 0.7 }}
                    >
                      <HugeiconsIcon
                        aria-hidden="true"
                        icon={CheckmarkCircle02Icon}
                        size={18}
                        strokeWidth={2}
                      />
                      <span className="max-md:sr-only">Bisa dipakai</span>
                    </motion.span>
                  ) : null}
                </span>
              </label>
              <p
                aria-live="polite"
                className={`min-h-7 px-4.5 pt-2 text-[13px] leading-5 max-md:px-3.5 ${galat ? "text-[#8e1f0b]" : "text-[#4a4a4a]"}`}
                id="keterangan-alamat"
              >
                {galat ??
                  (lain
                    ? "Alamat lama tetap mengantar pelanggan ke alamat baru."
                    : "Ketik langsung di bilah alamat untuk menggantinya.")}
              </p>
            </div>
            <div className="relative h-[400px] overflow-hidden max-md:h-[340px]">
              <div className="absolute inset-0" ref={toko}>
                {tersimpan ? (
                  <Pratinjau
                    alamat={`/usaha/${tersimpan}`}
                    key={tersimpan}
                    tanda={LIHAT_SAJA}
                  />
                ) : null}
              </div>
            </div>
          </section>

          <h2 className="mt-8 mb-3 text-[15px] leading-6 font-semibold text-ink">
            Semua domain
          </h2>
          <Kartu>
            <BarisDomain
              keterangan="Gratis dari Sajiola"
              nama={domainGratis(tersimpan)}
              status="Aktif di lokal"
              utama
            >
              <TombolSalin nama={domainGratis(tersimpan)} />
            </BarisDomain>
            <AnimatePresence initial={false}>
              {domain.map((d) => (
                <motion.div
                  animate={{ height: "auto", opacity: 1 }}
                  className="overflow-hidden"
                  exit={{ height: 0, opacity: 0 }}
                  initial={{ height: 0, opacity: 0 }}
                  key={d}
                  transition={{ duration: 0.36, ease: halus }}
                >
                  <div className="border-t border-[#f0f0f0]">
                    <BarisDomain
                      keterangan="Domain sendiri"
                      nama={d}
                      status="Menunggu server"
                    >
                      <button
                        aria-label={`Hapus ${d}`}
                        className={gayaIkon}
                        onClick={() => hapus(d)}
                        type="button"
                      >
                        <HugeiconsIcon
                          aria-hidden="true"
                          icon={Delete02Icon}
                          size={17}
                          strokeWidth={1.5}
                        />
                      </button>
                    </BarisDomain>
                  </div>
                </motion.div>
              ))}
              {domain.length > 0 ? (
                <motion.div
                  animate={{ height: "auto", opacity: 1 }}
                  className="overflow-hidden"
                  exit={{ height: 0, opacity: 0 }}
                  initial={{ height: 0, opacity: 0 }}
                  key="langkah-dns"
                  transition={{ duration: 0.36, ease: halus }}
                >
                  <ol className="grid list-none gap-2 pr-4 pb-4 pl-12">
                    {langkahDns.map((teks, i) => (
                      <li className="flex gap-2.5 text-[13px] leading-5 text-[#4a4a4a]" key={teks}>
                        <span
                          aria-hidden="true"
                          className="grid size-5 shrink-0 place-items-center rounded-full bg-accent-soft text-[11px] font-semibold text-accent-strong"
                        >
                          {i + 1}
                        </span>
                        {teks}
                      </li>
                    ))}
                  </ol>
                </motion.div>
              ) : null}
            </AnimatePresence>
            <HubungkanDomain
              ada={domain}
              onTambah={(d) => simpanDomain([...domain, d])}
            />
          </Kartu>
          <BilahSimpan
            berubah={berubah}
            onBuang={() => {
              window.clearTimeout(tunggu.current);
              setMemeriksa(false);
              setGalat(null);
              buang();
            }}
            onSimpan={simpan}
          />
        </>
      ) : null}
    </HalamanPengaturan>
  );
}

function BarisDomain({
  nama,
  keterangan,
  status,
  utama = false,
  children,
}: {
  nama: string;
  keterangan: string;
  status: string;
  utama?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 px-4 py-3">
      <HugeiconsIcon
        aria-hidden="true"
        className="shrink-0 text-[#4a4a4a]"
        icon={Globe02Icon}
        size={20}
        strokeWidth={1.5}
      />
      <div className="min-w-0 flex-1 max-md:basis-[calc(100%-6rem)]">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] leading-5 text-[#101010]">
          <span className="min-w-0 wrap-anywhere">{nama}</span>
          {utama ? <Lencana>Utama</Lencana> : null}
        </p>
        <p className="text-[13px] leading-5 text-[#616161]">{keterangan}</p>
      </div>
      <span
        className={`text-[13px] max-md:order-last max-md:basis-full max-md:pl-8.5 ${utama ? "text-accent-strong" : "text-[#7a4b00]"}`}
      >
        {status}
      </span>
      {children}
    </div>
  );
}

function TombolSalin({ nama }: { nama: string }) {
  const [tersalin, setTersalin] = useState(false);
  useEffect(() => {
    if (!tersalin) return;
    const jeda = window.setTimeout(() => setTersalin(false), 1600);
    return () => window.clearTimeout(jeda);
  }, [tersalin]);
  return (
    <button
      aria-label={tersalin ? "Alamat tersalin" : "Salin alamat"}
      className={gayaIkon}
      onClick={() =>
        navigator.clipboard.writeText(`https://${nama}`).then(
          () => setTersalin(true),
          () => toast.error("Alamat belum tersalin. Browser memblokir papan klip."),
        )
      }
      type="button"
    >
      <motion.span
        animate={{ opacity: 1, scale: 1 }}
        initial={{ opacity: 0, scale: 0.5 }}
        key={String(tersalin)}
      >
        <HugeiconsIcon
          aria-hidden="true"
          className={tersalin ? "text-accent" : ""}
          icon={tersalin ? Tick02Icon : Copy01Icon}
          size={17}
          strokeWidth={tersalin ? 2.4 : 1.5}
        />
      </motion.span>
    </button>
  );
}

function HubungkanDomain({
  ada,
  onTambah,
}: {
  ada: string[];
  onTambah: (domain: string) => boolean;
}) {
  const [buka, setBuka] = useState(false);
  const [nilai, setNilai] = useState("");
  const [galat, setGalat] = useState<string | null>(null);
  const tombol = useRef<HTMLButtonElement>(null);

  function tutup() {
    setBuka(false);
    setNilai("");
    setGalat(null);
    // Tombolnya baru ada lagi setelah formulirnya hilang.
    requestAnimationFrame(() => tombol.current?.focus());
  }

  function kirim(e: FormEvent) {
    e.preventDefault();
    const domain = rapikanDomain(nilai);
    const pesan = periksaDomain(domain, ada);
    setGalat(pesan);
    if (!pesan && onTambah(domain)) tutup();
  }

  return (
    <div className="border-t border-[#f0f0f0] px-4 py-3">
      {buka ? (
        <motion.form
          animate={{ opacity: 1, y: 0 }}
          initial={{ opacity: 0, y: 6 }}
          noValidate
          onKeyDown={(e) => {
            if (e.key === "Escape") tutup();
          }}
          onSubmit={kirim}
          transition={{ duration: 0.25, ease: halus }}
        >
          <label className="mb-1.5 block text-[13px] leading-5 text-[#101010]" htmlFor="domain-sendiri">
            Domain yang sudah kamu beli
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <input
              aria-describedby={galat ? "domain-galat" : undefined}
              aria-invalid={galat ? true : undefined}
              autoComplete="off"
              autoFocus
              className={`${gayaIsian} min-w-48 flex-1`}
              id="domain-sendiri"
              inputMode="url"
              onChange={(e) => {
                setNilai(e.target.value);
                setGalat(null);
              }}
              placeholder="aisyahfood.com"
              spellCheck={false}
              value={nilai}
            />
            <TombolPil gelap type="submit">
              Hubungkan
            </TombolPil>
            <TombolPil onClick={tutup}>Batal</TombolPil>
          </div>
          {galat ? (
            <p className="mt-1.5 text-[12px] leading-[18px] text-[#8e1f0b]" id="domain-galat" role="alert">
              {galat}
            </p>
          ) : null}
        </motion.form>
      ) : (
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2">
          <HugeiconsIcon
            aria-hidden="true"
            className="shrink-0 text-[#4a4a4a]"
            icon={PlusSignIcon}
            size={20}
            strokeWidth={1.5}
          />
          <div className="min-w-0 flex-1 max-md:basis-[calc(100%-3rem)]">
            <p className="text-[13px] leading-5 text-[#101010]">Punya domain sendiri?</p>
            <p className="text-[13px] leading-5 text-[#616161]">Misalnya aisyahfood.com</p>
          </div>
          <TombolPil className="max-md:w-full" onClick={() => setBuka(true)} ref={tombol}>
            Hubungkan domain
          </TombolPil>
        </div>
      )}
    </div>
  );
}
