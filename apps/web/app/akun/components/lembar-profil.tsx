"use client";

import { useState, type FormEvent } from "react";
import { fokus, isian, tombolGaris, tombolGelap } from "../../_pelanggan/gaya";
import { Lembar } from "../../_pelanggan/lembar";
import type { ProfilPelanggan } from "./data-akun";
import { fokusGalat, hpSah, Kolom } from "../../_pelanggan/kolom";

const pantanganUmum = [
  "Tanpa Kacang",
  "Tidak Pedas",
  "Tanpa Seafood",
  "Tanpa Telur",
  "Tanpa Susu",
  "Vegetarian",
];

type Galat = Partial<Record<"nama" | "email" | "noHp", string>>;

export function LembarProfil({
  profil,
  buka,
  onTutup,
  onSimpan,
}: {
  profil: ProfilPelanggan;
  buka: boolean;
  onTutup: () => void;
  onSimpan: (profil: ProfilPelanggan) => void;
}) {
  const [form, setForm] = useState(profil);
  const [galat, setGalat] = useState<Galat>({});
  const [lain, setLain] = useState("");

  function tambahLain() {
    const baru = lain.trim();
    setLain("");
    if (!baru) return form.pantangan;
    const sama = (p: string) => p.toLowerCase() === baru.toLowerCase();
    if (form.pantangan.some(sama)) return form.pantangan;
    const pantangan = [...form.pantangan, pantanganUmum.find(sama) ?? baru];
    setForm({ ...form, pantangan });
    return pantangan;
  }

  function kirim(event: FormEvent) {
    event.preventDefault();
    const temuan: Galat = {};
    if (!form.nama.trim()) temuan.nama = "Isi nama lengkap.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      temuan.email = "Isi alamat email, misalnya nama@contoh.id.";
    }
    if (!hpSah(form.noHp)) temuan.noHp = "Isi nomor HP, 8 angka atau lebih.";
    setGalat(temuan);
    if (Object.keys(temuan).length > 0) {
      fokusGalat("form-profil");
      return;
    }
    onSimpan({
      nama: form.nama.trim(),
      email: form.email.trim(),
      noHp: form.noHp.trim(),
      pantangan: tambahLain(),
    });
  }

  const atribut = (kunci: keyof Galat) => ({
    galat: galat[kunci],
    id: `profil-${kunci}`,
    maxLength: 120,
    onChange: (e: { target: { value: string } }) =>
      setForm({ ...form, [kunci]: e.target.value }),
    value: form[kunci],
  });

  return (
    <Lembar
      buka={buka}
      judul="Ubah profil"
      kaki={
        <button
          className={`${tombolGelap} w-full`}
          form="form-profil"
          type="submit"
        >
          Simpan profil
        </button>
      }
      onTutup={onTutup}
    >
      <form
        className="mt-6 grid gap-5"
        id="form-profil"
        noValidate
        onSubmit={kirim}
      >
        <Kolom autoComplete="name" label="Nama lengkap" {...atribut("nama")} />
        <Kolom
          autoComplete="email"
          label="Email"
          type="email"
          {...atribut("email")}
        />
        <Kolom
          autoComplete="tel"
          label="Nomor HP atau WhatsApp"
          type="tel"
          {...atribut("noHp")}
        />
        <fieldset>
          <legend className="font-semibold">Alergi atau pantangan</legend>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {[...new Set([...pantanganUmum, ...form.pantangan])].map((p) => (
              <button
                aria-pressed={form.pantangan.includes(p)}
                className={`min-h-11 cursor-pointer rounded-xl border-2 border-(--t-garis) px-4 font-semibold hover:bg-(--t-samar) aria-pressed:border-(--t-tinta) aria-pressed:bg-(--t-tinta) aria-pressed:text-white ${fokus}`}
                key={p}
                onClick={() =>
                  setForm({
                    ...form,
                    pantangan: form.pantangan.includes(p)
                      ? form.pantangan.filter((x) => x !== p)
                      : [...form.pantangan, p],
                  })
                }
                type="button"
              >
                {p}
              </button>
            ))}
          </div>
          <label className="mt-4 block font-semibold" htmlFor="pantangan-lain">
            Pantangan lain
          </label>
          <div className="mt-2 flex gap-2">
            <input
              className={isian}
              id="pantangan-lain"
              maxLength={60}
              onChange={(e) => setLain(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  tambahLain();
                }
              }}
              value={lain}
            />
            <button className={tombolGaris} onClick={tambahLain} type="button">
              Tambah
            </button>
          </div>
        </fieldset>
      </form>
    </Lembar>
  );
}
