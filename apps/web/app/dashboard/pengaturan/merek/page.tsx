"use client";

import {
  InstagramIcon,
  PaintBoardIcon,
  PlusSignIcon,
  Tick02Icon,
  TiktokIcon,
  WhatsappIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { toast } from "sonner";
import { jenisGambar, simpanGambar } from "@/app/_pelanggan/gambar";
import { kontras, turunkanWarna } from "@/app/_pelanggan/warna";
import { nomorWa } from "@/app/toko/bagian/kontak-toko";
import { batasAturan, muatAturan, simpanAturan } from "../../../_usaha/aturan-usaha";
import { ID_USAHA } from "../../../_usaha/pengaturan-usaha";
import { Segmen } from "../../components/segmen";
import { BilahSimpan } from "../../toko-online/bilah-simpan";
import { muatIdentitas, simpanIdentitas } from "../../toko-online/data";
import { HalamanPengaturan } from "../components/kerangka";
import { LogoUsaha } from "../components/logo-usaha";
import { gayaIsian, TombolPil } from "../components/potongan";
import { useDraf } from "../components/use-draf";
import { RangkaPanel } from "../../components/rangka";

const warnaUtama = [
  ["#0b3a2a", "Hijau tua"],
  ["#35684a", "Hijau daun"],
  ["#1f3d8a", "Biru tua"],
  ["#b3392f", "Merah cabai"],
  ["#8a4b12", "Cokelat gula"],
  ["#101010", "Hitam"],
] as const;
const warnaPendamping = [
  ["#cfe3a6", "Hijau pandan"],
  ["#f2c14e", "Kuning kunyit"],
  ["#f4a48b", "Jingga muda"],
  ["#bfd9f2", "Biru langit"],
  ["#f3ead6", "Krem"],
  ["#ffffff", "Putih"],
] as const;
const sosial = [
  { kunci: "instagram", label: "Instagram", ikon: InstagramIcon, contoh: "@namausaha", maks: 80 },
  { kunci: "whatsapp", label: "WhatsApp", ikon: WhatsappIcon, contoh: "0812...", maks: batasAturan.telepon },
  { kunci: "tiktok", label: "TikTok", ikon: TiktokIcon, contoh: "@namausaha", maks: 80 },
] as const;
const tempat = [
  { nilai: "toko", label: "Toko" },
  { nilai: "kotak", label: "Kotak makan" },
  { nilai: "struk", label: "Struk" },
  { nilai: "pesan", label: "Pesan" },
] as const;
type Tempat = (typeof tempat)[number]["nilai"];

const muat = () => {
  const { nama, logo, warna } = muatIdentitas();
  return { nama, logo, ...warna, ...muatAturan(ID_USAHA).merek };
};
type Isi = ReturnType<typeof muat>;

const terbaca = (latar: string) =>
  kontras(latar, "#ffffff") >= kontras(latar, "#17231b") ? "#ffffff" : "#17231b";

export default function PengaturanMerek() {
  const { isi, ubah, berubah, buang, selesai } = useDraf(muat);
  const [galat, setGalat] = useState<string | null>(null);
  const [mengunggah, setMengunggah] = useState(false);
  const berkas = useRef<HTMLInputElement>(null);

  async function unggah(file: File | undefined) {
    if (!file) return;
    setMengunggah(true);
    try {
      ubah({ logo: await simpanGambar(file, 600) });
    } catch {
      toast.error("Logo belum terpasang. Pakai PNG, JPG, atau WebP sampai 10 MB.");
    } finally {
      setMengunggah(false);
      if (berkas.current) berkas.current.value = "";
    }
  }

  function simpan() {
    if (!isi) return false;
    if (isi.whatsapp.trim() && !nomorWa(isi.whatsapp)) {
      setGalat("Isi nomor WhatsApp seperti 0812 3456 7890.");
      document.getElementById("sosial-whatsapp")?.focus();
      return false;
    }
    const { logo, gelap, langganan, acara, slogan, instagram, whatsapp, tiktok } = isi;
    const berhasil =
      simpanIdentitas({ logo, warna: { gelap, langganan, acara } }) &&
      simpanAturan(ID_USAHA, { merek: { slogan, instagram, whatsapp, tiktok } });
    // Nama akun dirapikan saat disimpan, jadi tampilkan hasilnya.
    return selesai(berhasil, muat);
  }

  return (
    <HalamanPengaturan ikon={PaintBoardIcon} judul="Merek" rangka={<RangkaPanel label="Memuat merek" />} siap={isi !== null}>
      {isi ? (
        <div className="grid items-start gap-7 lg:grid-cols-[270px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)] xl:gap-12">
          <div className="grid gap-6.5">
            <Kelompok judul="Logo">
              <div className="flex items-center gap-4">
                <LogoUsaha
                  className="size-16 rounded-[18px] text-[26px]"
                  logo={isi.logo}
                  nama={isi.nama}
                  style={{ background: isi.gelap, color: terbaca(isi.gelap) }}
                />
                <div>
                  <div className="flex flex-wrap gap-2">
                    <TombolPil disabled={mengunggah} onClick={() => berkas.current?.click()}>
                      {mengunggah ? "Memasang" : isi.logo ? "Ganti logo" : "Pasang logo"}
                    </TombolPil>
                    {isi.logo ? (
                      <TombolPil garis onClick={() => ubah({ logo: "" })}>
                        Lepas
                      </TombolPil>
                    ) : null}
                  </div>
                  <p className="mt-1.5 text-[13px] leading-5 text-[#616161]">PNG, JPG, atau WebP</p>
                  <input
                    accept={jenisGambar.join(",")}
                    aria-label="Berkas logo"
                    className="hidden"
                    onChange={(e) => void unggah(e.target.files?.[0])}
                    ref={berkas}
                    type="file"
                  />
                </div>
              </div>
            </Kelompok>
            <Palet
              judul="Warna utama"
              nilai={isi.gelap}
              onUbah={(gelap) => ubah({ gelap })}
              pilihan={warnaUtama}
            >
              Tulisan dan tombol di toko. Warna terang digelapkan sampai mudah dibaca.
            </Palet>
            <Palet
              judul="Warna pendamping"
              nilai={isi.langganan}
              onUbah={(langganan) => ubah({ langganan })}
              pilihan={warnaPendamping}
            >
              Bidang berwarna di belakang tulisan.
            </Palet>
            <Kelompok judul="Slogan" untuk="slogan">
              <input
                className={gayaIsian}
                id="slogan"
                maxLength={batasAturan.slogan}
                onChange={(e) => ubah({ slogan: e.target.value })}
                placeholder="Masakan rumah, diantar hangat"
                value={isi.slogan}
              />
              <p className="mt-1.5 text-[12px] leading-[18px] text-[#616161] tabular-nums">
                {isi.slogan.length} dari {batasAturan.slogan} huruf. Tampil di kaki toko.
              </p>
            </Kelompok>
            <Kelompok judul="Media sosial">
              {sosial.map((s) => (
                <label
                  className="flex min-h-11 cursor-text items-center gap-2.5 border-b border-line text-[13px] transition-colors focus-within:border-ink"
                  key={s.kunci}
                >
                  <HugeiconsIcon
                    aria-hidden="true"
                    className="shrink-0 text-[#4a4a4a]"
                    icon={s.ikon}
                    size={18}
                    strokeWidth={1.5}
                  />
                  <span className="w-18 shrink-0 text-ink">{s.label}</span>
                  <input
                    aria-describedby={s.kunci === "whatsapp" && galat ? "galat-whatsapp" : undefined}
                    aria-invalid={s.kunci === "whatsapp" && galat ? true : undefined}
                    autoComplete="off"
                    className="h-10 min-w-0 flex-1 border-0 bg-transparent text-ink outline-none placeholder:text-[#606060] max-md:text-base"
                    id={`sosial-${s.kunci}`}
                    maxLength={s.maks}
                    onChange={(e) => {
                      setGalat(null);
                      ubah({ [s.kunci]: e.target.value });
                    }}
                    placeholder={s.contoh}
                    spellCheck={false}
                    type={s.kunci === "whatsapp" ? "tel" : "text"}
                    value={isi[s.kunci]}
                  />
                </label>
              ))}
              {galat ? (
                <p className="mt-1.5 text-[12px] leading-[18px] text-[#8e1f0b]" id="galat-whatsapp" role="alert">
                  {galat}
                </p>
              ) : null}
            </Kelompok>
          </div>
          <Terpasang isi={isi} />
          <BilahSimpan
            berubah={berubah}
            onBuang={() => {
              setGalat(null);
              buang();
            }}
            onSimpan={simpan}
          />
        </div>
      ) : null}
    </HalamanPengaturan>
  );
}

function Kelompok({
  judul,
  untuk,
  children,
}: {
  judul: string;
  untuk?: string;
  children: ReactNode;
}) {
  const gaya = "mb-3 block text-[14.5px] leading-5 font-semibold text-ink";
  return (
    <section>
      {untuk ? (
        <label className={gaya} htmlFor={untuk}>
          {judul}
        </label>
      ) : (
        <h2 className={gaya}>{judul}</h2>
      )}
      {children}
    </section>
  );
}

function Palet({
  judul,
  nilai,
  pilihan,
  onUbah,
  children,
}: {
  judul: string;
  nilai: string;
  pilihan: readonly (readonly [string, string])[];
  onUbah: (warna: string) => void;
  children: ReactNode;
}) {
  const sendiri = !pilihan.some(([w]) => w === nilai);
  const kotak =
    "relative grid size-9 cursor-pointer place-items-center rounded-xl shadow-[inset_0_0_0_1px_rgba(16,24,18,0.16)] transition-[scale,border-radius] duration-200 ease-[cubic-bezier(.34,1.36,.64,1)] hover:scale-108 active:scale-95 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent max-md:size-10 motion-reduce:transition-none";
  const centang = (
    <motion.span animate={{ scale: 1 }} initial={{ scale: 0.3 }}>
      <HugeiconsIcon aria-hidden="true" icon={Tick02Icon} size={15} strokeWidth={2.6} />
    </motion.span>
  );
  return (
    <fieldset>
      <legend className="mb-3 text-[14.5px] leading-5 font-semibold text-ink">{judul}</legend>
      <div className="flex flex-wrap gap-2">
        {pilihan.map(([warna, nama]) => (
          <label
            className={`${kotak} ${warna === nilai ? "rounded-[18px]" : ""}`}
            key={warna}
            style={{ background: warna, color: terbaca(warna) }}
            title={nama}
          >
            <input
              aria-label={nama}
              checked={warna === nilai}
              className="sr-only"
              name={judul}
              onChange={() => onUbah(warna)}
              type="radio"
            />
            {warna === nilai ? centang : null}
          </label>
        ))}
        <label
          className={`${kotak} ${sendiri ? "rounded-[18px]" : "bg-[#f2f2f2] text-ink"}`}
          style={sendiri ? { background: nilai, color: terbaca(nilai) } : undefined}
          title="Warna lain"
        >
          <input
            aria-label={`${judul} lain`}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
            onChange={(e) => onUbah(e.target.value)}
            type="color"
            value={nilai}
          />
          {sendiri ? (
            centang
          ) : (
            <HugeiconsIcon aria-hidden="true" icon={PlusSignIcon} size={15} strokeWidth={2} />
          )}
        </label>
      </div>
      <p className="mt-2 text-[12px] leading-[18px] text-[#616161]">{children}</p>
    </fieldset>
  );
}

/** Contoh merek di empat tempat. Yang benar-benar terpasang hanya di toko. */
function Terpasang({ isi }: { isi: Isi }) {
  const [di, setDi] = useState<{ tempat: Tempat; arah: number }>({ tempat: "toko", arah: 1 });
  const { tinta, langganan } = turunkanWarna(isi);
  const urutan = (t: Tempat) => tempat.findIndex((x) => x.nilai === t);
  const warna = {
    "--w": tinta,
    "--wt": terbaca(tinta!),
    "--d": langganan,
    "--dt": terbaca(langganan!),
  } as CSSProperties;
  const logo = (className: string) => (
    <LogoUsaha
      className={`bg-(--w) text-(--wt) ${className}`}
      logo={isi.logo}
      nama={isi.nama}
    />
  );
  const nama = isi.nama || "Nama usaha";
  const lembar = "shadow-[0_20px_40px_-18px_rgba(16,24,18,0.3)]";
  const gambar: Record<Tempat, ReactNode> = {
    toko: (
      <div className={`w-full max-w-[520px] overflow-hidden rounded-[20px] bg-white ${lembar}`}>
        <div className="flex items-center gap-2.5 px-3.5 py-3 text-[13px] text-(--w)">
          {logo("size-8 rounded-[10px] text-[14px]")}
          <b className="min-w-0 flex-1 truncate font-semibold">{nama}</b>
          <span>Menu</span>
        </div>
        <div className="relative h-[290px]">
          <Image
            alt=""
            className="object-cover"
            fill
            loading="eager"
            sizes="520px"
            src="/assets/toko/spanduk.webp"
          />
          <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 to-transparent px-5 pt-20 pb-5">
            <p className="text-[24px] leading-7 font-semibold text-balance text-white">
              {isi.slogan || nama}
            </p>
            <span className="mt-3.5 inline-flex h-10 items-center rounded-full bg-(--w) px-4.5 text-[13px] font-semibold text-(--wt)">
              Pesan sekarang
            </span>
          </div>
        </div>
      </div>
    ),
    kotak: (
      <div className="relative aspect-[1/0.92] w-full max-w-[380px] rounded-[44px] bg-[linear-gradient(150deg,#d9b98d,#c39d6b)] shadow-[inset_0_0_0_10px_rgba(255,255,255,.13),inset_0_0_0_12px_rgba(94,62,24,.16),0_40px_60px_-24px_rgba(60,40,16,.5)]">
        <div className="absolute inset-x-0 top-[22%] flex h-[56%] flex-col items-center justify-center gap-2 bg-(--w) px-6 text-center text-(--wt) shadow-[0_6px_14px_-6px_rgba(40,24,6,.5)]">
          {logo("size-13 rounded-2xl bg-(--d)! text-[22px] text-(--dt)!")}
          <b className="max-w-full truncate text-[17px] leading-6 font-semibold">{nama}</b>
          {isi.slogan ? <span className="text-[13px] leading-[18px]">{isi.slogan}</span> : null}
        </div>
      </div>
    ),
    struk: (
      <div className="w-[290px] max-w-full drop-shadow-[0_18px_22px_rgba(16,24,18,0.18)]">
        <div className="gigi-struk bg-white px-5.5 pt-7 pb-9 text-[13px] leading-5 text-ink tabular-nums">
          <div className="grid justify-items-center text-center">
            {logo("size-10 rounded-xl text-[17px]")}
            <b className="mt-2.5 font-semibold">{nama}</b>
            {isi.slogan ? <span className="text-muted">{isi.slogan}</span> : null}
          </div>
          <dl className="mt-4 grid grid-cols-[1fr_auto] gap-y-1.5 border-t border-dashed border-[#b9c1ba] pt-3.5">
            <dt>2 Ayam madu</dt>
            <dd>Rp76.000</dd>
            <dt>Ongkir</dt>
            <dd>Rp10.000</dd>
            <dt className="border-t border-dashed border-[#b9c1ba] pt-3 font-semibold">Total</dt>
            <dd className="border-t border-dashed border-[#b9c1ba] pt-3 font-semibold">Rp86.000</dd>
          </dl>
        </div>
      </div>
    ),
    pesan: (
      <div className={`w-full max-w-[400px] rounded-3xl bg-white p-4 text-[13px] leading-5 text-ink ${lembar}`}>
        <div className="flex items-center gap-2.5 border-b border-line pb-3.5">
          {logo("size-9 rounded-full text-[15px]")}
          <div className="min-w-0">
            <b className="block truncate font-semibold">{nama}</b>
            <span className="text-muted">Contoh pesan</span>
          </div>
        </div>
        <p className="mt-3.5 w-fit max-w-[86%] rounded-[18px] rounded-tl-md bg-(--d) px-3.5 py-2.5 text-(--dt)">
          Pesananmu sudah kami terima. Kami masak besok pagi dan kirim jam 11.00.
        </p>
        {isi.slogan ? (
          <p className="mt-2 w-fit max-w-[86%] rounded-[18px] rounded-tl-md bg-(--d) px-3.5 py-2.5 text-(--dt)">
            {isi.slogan}
          </p>
        ) : null}
      </div>
    ),
  };
  return (
    <section
      aria-label="Dipakai di"
      className="min-w-0 overflow-hidden rounded-[28px] bg-[#eef2ee] p-5 max-lg:-order-1 max-md:rounded-[20px] max-md:p-3.5 lg:sticky lg:top-6"
      style={warna}
    >
      <div className="flex justify-center">
        <Segmen
          label="Dipakai di"
          nilai={di.tempat}
          onUbah={(t) => setDi({ tempat: t, arah: urutan(t) > urutan(di.tempat) ? 1 : -1 })}
          pilihan={tempat}
        />
      </div>
      <div className="relative grid min-h-[440px] place-items-center py-6 max-md:min-h-[400px]">
        <AnimatePresence custom={di.arah} initial={false} mode="popLayout">
          <motion.div
            animate={{ opacity: 1, x: 0, scale: 1 }}
            className="grid w-full place-items-center"
            exit={{ opacity: 0, x: -60 * di.arah, scale: 0.94 }}
            initial={{ opacity: 0, x: 90 * di.arah, scale: 0.94 }}
            key={di.tempat}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            {gambar[di.tempat]}
          </motion.div>
        </AnimatePresence>
      </div>
      <p className="text-center text-[12px] leading-[18px] text-[#4a4a4a]">
        {di.tempat === "toko"
          ? "Contoh susunan. Logo dan warnanya langsung dipakai toko setelah disimpan."
          : "Contoh pemakaian. Sajiola belum mencetak atau mengirimnya."}
      </p>
    </section>
  );
}
