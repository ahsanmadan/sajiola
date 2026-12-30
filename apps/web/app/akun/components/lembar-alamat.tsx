"use client";

import { useState, type FormEvent } from "react";
import { tombolGelap } from "../../_pelanggan/gaya";
import { Lembar } from "../../_pelanggan/lembar";
import type { AlamatPelanggan } from "./data-akun";
import { fokusGalat, hpSah, Kolom } from "../../_pelanggan/kolom";

const kosong: AlamatPelanggan = {
  id: "",
  label: "",
  penerima: "",
  noHp: "",
  alamatLengkap: "",
  patokan: "",
  latitude: "",
  longitude: "",
  utama: false,
};

type Teks = Exclude<keyof AlamatPelanggan, "id" | "utama">;
type Galat = Partial<Record<Teks, string>>;

function periksa(a: AlamatPelanggan): Galat {
  const galat: Galat = {};
  if (!a.label.trim()) galat.label = "Isi label, misalnya Rumah.";
  if (!a.penerima.trim()) galat.penerima = "Isi nama penerima.";
  if (!hpSah(a.noHp)) galat.noHp = "Isi nomor HP, 8 angka atau lebih.";
  if (!a.alamatLengkap.trim()) galat.alamatLengkap = "Isi alamat lengkap.";
  const lat = a.latitude.trim();
  const lng = a.longitude.trim();
  if (
    (lat || lng) &&
    !(lat && lng && Math.abs(Number(lat)) <= 90 && Math.abs(Number(lng)) <= 180)
  ) {
    galat.latitude = "Isi kedua angka titik peta, atau kosongkan keduanya.";
  }
  return galat;
}

export function LembarAlamat({
  alamat,
  buka,
  onTutup,
  onSimpan,
}: {
  /** Kosong berarti menambah alamat baru. */
  alamat: AlamatPelanggan | null;
  buka: boolean;
  onTutup: () => void;
  onSimpan: (alamat: AlamatPelanggan) => void;
}) {
  const [form, setForm] = useState(alamat ?? kosong);
  const [galat, setGalat] = useState<Galat>({});

  function kirim(event: FormEvent) {
    event.preventDefault();
    const temuan = periksa(form);
    setGalat(temuan);
    if (Object.keys(temuan).length > 0) {
      fokusGalat("form-alamat");
      return;
    }
    onSimpan({
      ...form,
      label: form.label.trim(),
      penerima: form.penerima.trim(),
      noHp: form.noHp.trim(),
      alamatLengkap: form.alamatLengkap.trim(),
      patokan: form.patokan.trim(),
      latitude: form.latitude.trim(),
      longitude: form.longitude.trim(),
    });
  }

  const atribut = (kunci: Teks) => ({
    galat: galat[kunci],
    id: `alamat-${kunci}`,
    maxLength: 200,
    onChange: (e: { target: { value: string } }) =>
      setForm({ ...form, [kunci]: e.target.value }),
    value: form[kunci],
  });

  return (
    <Lembar
      buka={buka}
      judul={alamat ? "Ubah alamat" : "Tambah alamat"}
      kaki={
        <button
          className={`${tombolGelap} w-full`}
          form="form-alamat"
          type="submit"
        >
          Simpan alamat
        </button>
      }
      onTutup={onTutup}
    >
      <form
        className="mt-6 grid gap-5"
        id="form-alamat"
        noValidate
        onSubmit={kirim}
      >
        <Kolom label="Label" placeholder="Contoh: Rumah" {...atribut("label")} />
        <Kolom
          autoComplete="name"
          label="Nama penerima"
          {...atribut("penerima")}
        />
        <Kolom
          autoComplete="tel"
          label="Nomor HP penerima"
          type="tel"
          {...atribut("noHp")}
        />
        <Kolom
          autoComplete="street-address"
          label="Alamat lengkap"
          {...atribut("alamatLengkap")}
        />
        <Kolom label="Patokan (boleh kosong)" {...atribut("patokan")} />
        <details open={Boolean(form.latitude || galat.latitude)}>
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold underline decoration-2 underline-offset-4">
            Titik peta (boleh kosong)
          </summary>
          <div className="mt-2 grid grid-cols-2 gap-4">
            <Kolom
              inputMode="text"
              label="Latitude"
              {...atribut("latitude")}
            />
            <Kolom
              inputMode="text"
              label="Longitude"
              {...atribut("longitude")}
            />
          </div>
        </details>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
          <input
            checked={form.utama}
            className="size-6 cursor-pointer accent-(--t-tinta)"
            onChange={(e) => setForm({ ...form, utama: e.target.checked })}
            type="checkbox"
          />
          Kirim langganan ke alamat ini
        </label>
      </form>
    </Lembar>
  );
}
