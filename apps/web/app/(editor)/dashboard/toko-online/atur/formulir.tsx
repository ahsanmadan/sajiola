"use client";

import {
  ArrowDown,
  ArrowUp,
  CopySimple,
  ImageSquare,
  Trash,
} from "@phosphor-icons/react";
import { useId, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/animate-ui/select";
import {
  jenisGambar,
  simpanGambar,
  useGambar,
} from "@/app/_pelanggan/gambar";
import {
  definisiBagian,
  definisiBlok,
  type Atur,
  type Bidang,
  type Halaman,
  type Latar,
  type TemuanHalaman,
} from "@/app/_pelanggan/halaman";
import {
  bisaGandakan,
  bisaHapus,
  type Temuan,
} from "@/app/_pelanggan/ubah-halaman";
import { variabelWarna, type WarnaToko } from "@/app/_pelanggan/warna";
import { fokus, isian, PilihanJajar, TombolIkon } from "./potongan";

const labelLatar: Record<Latar, { label: string; warna: string }> = {
  terang: { label: "Putih", warna: "#ffffff" },
  warna: { label: "Warna Langganan", warna: "var(--t-langganan)" },
  kedua: { label: "Warna Acara", warna: "var(--t-acara)" },
  gelap: { label: "Gelap", warna: "var(--t-tinta)" },
};

function PilihLatar({
  nilai,
  pilihan,
  warna,
  onUbah,
}: {
  nilai: Latar;
  pilihan: Latar[];
  warna: WarnaToko;
  onUbah: (latar: Latar) => void;
}) {
  const nama = useId();
  return (
    <fieldset
      className="m-0 min-w-0 border-0 p-0"
      style={variabelWarna(warna)}
    >
      <legend className="mb-1.5 p-0 text-[13px] leading-5 font-medium">
        Warna latar: {labelLatar[nilai].label}
      </legend>
      <div className="flex gap-2">
        {pilihan.map((l) => (
          <label
            className="block h-9 flex-1 cursor-pointer rounded-lg border border-[#8a8a8a] has-checked:outline-2 has-checked:outline-offset-2 has-checked:outline-[#101010] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#1f5e9e] max-lg:h-11"
            key={l}
            style={{ background: labelLatar[l].warna }}
            title={labelLatar[l].label}
          >
            <input
              checked={nilai === l}
              className="sr-only"
              name={nama}
              onChange={() => onUbah(l)}
              type="radio"
              value={l}
            />
            <span className="sr-only">{labelLatar[l].label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function BidangGambar({
  label,
  bantuan,
  nilai,
  onUbah,
}: {
  label: string;
  bantuan?: string;
  nilai: string;
  onUbah: (nilai: string) => void;
}) {
  const id = useId();
  const alamat = useGambar(nilai);
  const [proses, setProses] = useState(false);
  const [galat, setGalat] = useState("");

  async function pasang(berkas: File) {
    setGalat("");
    setProses(true);
    try {
      onUbah(await simpanGambar(berkas));
    } catch {
      setGalat(
        "Gambar belum tersimpan. Pakai PNG, JPG, atau WebP di bawah 10 MB, dan pastikan penyimpanan browser tidak penuh.",
      );
    } finally {
      setProses(false);
    }
  }

  return (
    <div>
      <p className="mb-1.5 text-[13px] leading-5 font-medium">{label}</p>
      <input
        accept={jenisGambar.join(",")}
        aria-describedby={galat ? `${id}-galat` : undefined}
        className="peer sr-only"
        disabled={proses}
        id={id}
        onChange={(e) => {
          const berkas = e.target.files?.[0];
          // Dikosongkan supaya berkas yang sama bisa dipilih lagi.
          e.target.value = "";
          if (berkas) void pasang(berkas);
        }}
        type="file"
      />
      <label
        className="flex min-h-24 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed border-[#8a8a8a] bg-[#f7f7f7] text-[13px] font-semibold text-[#1f5e9e] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#101010] hover:bg-[#f0f0f0]"
        htmlFor={id}
      >
        {proses ? (
          "Mengolah gambar"
        ) : alamat ? (
          // Pratinjau kecil dari berkas di perangkat, jadi tidak perlu dioptimalkan.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            alt={`${label} sekarang. Pilih untuk mengganti.`}
            className="max-h-40 w-full object-contain"
            src={alamat}
          />
        ) : (
          <span className="flex items-center gap-2 px-3 py-6">
            <ImageSquare aria-hidden="true" size={18} />
            Pilih {label.toLowerCase()}
          </span>
        )}
      </label>
      {nilai ? (
        <div className="mt-1.5 flex gap-4 text-[13px]">
          <label
            className="cursor-pointer font-semibold text-[#1f5e9e] hover:underline"
            htmlFor={id}
          >
            Ganti
          </label>
          <button
            className={`cursor-pointer rounded font-semibold text-[#b42318] hover:underline ${fokus}`}
            onClick={() => onUbah("")}
            type="button"
          >
            Lepas
          </button>
        </div>
      ) : null}
      {bantuan ? (
        <p className="mt-1 text-[12px] leading-4 text-[#5c5c5c]">{bantuan}</p>
      ) : null}
      {galat ? (
        <p
          className="mt-1 text-[12px] leading-4 text-[#b42318]"
          id={`${id}-galat`}
          role="alert"
        >
          {galat}
        </p>
      ) : null}
    </div>
  );
}

function IsiBidang({
  bidang,
  nilai,
  galat,
  onUbah,
}: {
  bidang: Bidang;
  nilai: string;
  galat?: string;
  onUbah: (nilai: string) => void;
}) {
  const id = useId();
  if (bidang.jenis === "gambar") {
    return (
      <BidangGambar
        bantuan={bidang.bantuan}
        label={bidang.label}
        nilai={nilai}
        onUbah={onUbah}
      />
    );
  }
  if (bidang.jenis === "pilihan") {
    return bidang.opsi.length <= 3 ? (
      <PilihanJajar
        label={bidang.label}
        nama={id}
        nilai={nilai}
        onUbah={onUbah}
        opsi={bidang.opsi}
      />
    ) : (
      <div>
        <p className="mb-1.5 text-[13px] leading-5 font-medium" id={`${id}-l`}>
          {bidang.label}
        </p>
        <Select
          items={bidang.opsi.map((o) => ({ value: o.nilai, label: o.label }))}
          onValueChange={(baru) => onUbah(String(baru))}
          value={nilai}
        >
          <SelectTrigger
            aria-labelledby={`${id}-l`}
            className="w-full cursor-pointer max-lg:h-11!"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {bidang.opsi.map((o) => (
              <SelectItem key={o.nilai} value={o.nilai}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  }
  const umum = {
    "aria-describedby":
      [bidang.bantuan && `${id}-bantuan`, galat && `${id}-galat`]
        .filter(Boolean)
        .join(" ") || undefined,
    "aria-invalid": galat ? true : undefined,
    className: isian,
    id,
    maxLength: bidang.maks,
    onChange: (e: { target: { value: string } }) => onUbah(e.target.value),
    value: nilai,
  };
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label className="text-[13px] leading-5 font-medium" htmlFor={id}>
          {bidang.label}
        </label>
        {nilai.length > bidang.maks * 0.7 ? (
          <span className="text-[12px] text-[#5c5c5c] tabular-nums">
            {nilai.length}/{bidang.maks}
          </span>
        ) : null}
      </div>
      {bidang.panjang ? <textarea {...umum} rows={4} /> : <input {...umum} />}
      {bidang.bantuan ? (
        <p
          className="mt-1 text-[12px] leading-4 text-[#5c5c5c]"
          id={`${id}-bantuan`}
        >
          {bidang.bantuan}
        </p>
      ) : null}
      {galat ? (
        <p
          className="mt-1 text-[12px] leading-4 text-[#b42318]"
          id={`${id}-galat`}
          role="alert"
        >
          {galat}
        </p>
      ) : null}
    </div>
  );
}

/** Isian bagian atau blok yang dipilih, dibangun dari daftar bidangnya. */
export function Formulir({
  halaman,
  kena,
  galat,
  onIsi,
  onLatar,
  onGeser,
  onGandakan,
  onHapus,
}: {
  halaman: Halaman;
  kena: Temuan;
  galat: TemuanHalaman[];
  onIsi: (baru: Atur, kunci: string) => void;
  onLatar: (latar: Latar) => void;
  onGeser: (arah: -1 | 1) => void;
  onGandakan: () => void;
  onHapus: () => void;
}) {
  const { bagian, blok } = kena;
  const def = definisiBagian[bagian.jenis];
  const { label, bidang } = blok ? definisiBlok[blok.jenis] : def;
  const atur = (blok ?? bagian).atur;
  const saudara: { id: string }[] = blok ? bagian.blok : halaman.bagian;
  const letak = saudara.findIndex((b) => b.id === (blok ?? bagian).id);

  return (
    <div className="grid gap-5 px-4 pt-1 pb-8">
      {bidang.map((b) => (
        <IsiBidang
          bidang={b}
          galat={galat.find((t) => t.kunci === b.kunci)?.pesan}
          key={b.kunci}
          nilai={atur[b.kunci] ?? ""}
          onUbah={(nilai) => onIsi({ [b.kunci]: nilai }, b.kunci)}
        />
      ))}
      {!blok && def.latar.length > 1 ? (
        <PilihLatar
          nilai={bagian.latar}
          onUbah={onLatar}
          pilihan={def.latar}
          warna={halaman.tema.warna}
        />
      ) : null}
      {!blok && bagian.jenis === "menu" ? (
        <p className="text-[13px] leading-5 text-[#4a4a4a]">
          Nama, harga, dan foto menu diatur di Menu dan Porsi. Hanya menu
          berstatus Aktif yang tampil.
        </p>
      ) : null}
      {letak >= 0 ? (
        <div className="flex items-center gap-1 border-t border-[#e3e3e3] pt-3">
          <TombolIkon
            disabled={letak === 0}
            label={`Naikkan ${label}`}
            onClick={() => onGeser(-1)}
          >
            <ArrowUp aria-hidden="true" size={16} />
          </TombolIkon>
          <TombolIkon
            disabled={letak === saudara.length - 1}
            label={`Turunkan ${label}`}
            onClick={() => onGeser(1)}
          >
            <ArrowDown aria-hidden="true" size={16} />
          </TombolIkon>
          <TombolIkon
            disabled={!bisaGandakan(halaman, kena)}
            label={`Gandakan ${label}`}
            onClick={onGandakan}
          >
            <CopySimple aria-hidden="true" size={16} />
          </TombolIkon>
          {bisaHapus(kena) ? (
            <button
              className={`ml-auto inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-semibold text-[#b42318] hover:bg-[#fdecea] max-lg:min-h-11 ${fokus}`}
              onClick={onHapus}
              type="button"
            >
              <Trash aria-hidden="true" size={16} />
              Hapus {blok ? "blok" : "bagian"}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
