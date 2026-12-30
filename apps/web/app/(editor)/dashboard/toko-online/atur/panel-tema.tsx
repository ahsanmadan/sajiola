"use client";

import {
  pilihanGerak,
  pilihanHuruf,
  type Halaman,
  type TemaToko,
} from "@/app/_pelanggan/halaman";
import { hurufToko } from "@/app/_pelanggan/huruf";
import { temaAwal } from "@/app/_pelanggan/tema-awal";
import {
  paletWarna,
  turunkanWarna,
  variabelWarna,
} from "@/app/_pelanggan/warna";
import { fokus, PilihanJajar } from "./potongan";
import { SketsaTema } from "./sketsa";

const isiWarna = [
  ["gelap", "Tulisan dan tombol"],
  ["langganan", "Langganan"],
  ["acara", "Acara"],
] as const;

const judul = "text-[13px] leading-5 font-semibold text-[#101010]";

export function PanelTema({
  halaman,
  onTema,
  onPasangTema,
}: {
  halaman: Halaman;
  onTema: (tema: Partial<TemaToko>, kunci: string) => void;
  onPasangTema: (id: string) => void;
}) {
  const { warna, huruf } = halaman.tema;
  const jadi = turunkanWarna(warna);
  const disesuaikan =
    jadi.tinta !== warna.gelap.toLowerCase() ||
    jadi.langganan !== warna.langganan.toLowerCase() ||
    jadi.acara !== warna.acara.toLowerCase();

  return (
    <div className="grid gap-7 px-4 pt-1 pb-8">
      <section>
        <h3 className={judul}>Warna</h3>
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {paletWarna.map((p) => (
            <button
              aria-pressed={isiWarna.every(
                ([k]) => p.warna[k] === warna[k].toLowerCase(),
              )}
              className={`cursor-pointer rounded-lg p-1.5 text-left text-[12px] font-medium hover:bg-[#f2f2f2] aria-pressed:bg-[#e3eefb] aria-pressed:font-semibold ${fokus}`}
              key={p.nama}
              onClick={() => onTema({ warna: p.warna }, "palet")}
              type="button"
            >
              <span
                aria-hidden="true"
                className="mb-1 flex h-8 overflow-hidden rounded-md"
              >
                {isiWarna.map(([k]) => (
                  <span
                    className="flex-1"
                    key={k}
                    style={{ background: p.warna[k] }}
                  />
                ))}
              </span>
              {p.nama}
            </button>
          ))}
        </div>
        <div className="mt-3 grid gap-1">
          {isiWarna.map(([k, label]) => (
            <label
              className="flex min-h-9 cursor-pointer items-center justify-between gap-3 text-[13px] max-lg:min-h-11"
              key={k}
            >
              {label}
              <input
                className={`h-8 w-14 cursor-pointer rounded-md border border-[#8a8a8a] bg-white p-0.5 max-lg:h-11 ${fokus}`}
                onChange={(e) =>
                  onTema(
                    { warna: { ...warna, [k]: e.target.value } },
                    `warna-${k}`,
                  )
                }
                type="color"
                value={warna[k]}
              />
            </label>
          ))}
        </div>
        <p
          aria-live="polite"
          className="mt-1 text-[12px] leading-4 text-[#5c5c5c]"
        >
          {disesuaikan
            ? "Sebagian warna digeser sedikit di halaman toko supaya tulisannya tetap terbaca."
            : ""}
        </p>
      </section>

      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className={`p-0 ${judul}`}>Huruf judul</legend>
        <div className="mt-2 grid gap-1">
          {pilihanHuruf.map((h) => {
            const f = hurufToko[h];
            return (
              <label
                className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg px-3 hover:bg-[#f2f2f2] has-checked:bg-[#e3eefb] has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-[#101010]"
                key={h}
              >
                <input
                  checked={huruf === h}
                  className="sr-only"
                  name="huruf-judul"
                  onChange={() => onTema({ huruf: h }, "huruf")}
                  type="radio"
                  value={h}
                />
                <span
                  className="text-[20px] leading-none"
                  style={{
                    fontFamily: f.keluarga,
                    fontWeight: f.tebal,
                    letterSpacing: f.rapat,
                  }}
                >
                  Nasi Kotak
                </span>
                <span className="text-[12px] text-[#4a4a4a]">{f.nama}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div>
        <PilihanJajar
          label="Gerak halaman"
          nama="gerak-toko"
          nilai={halaman.tema.gerak}
          onUbah={(nilai) => {
            const gerak = pilihanGerak.find((g) => g === nilai);
            if (gerak) onTema({ gerak }, "gerak");
          }}
          opsi={[
            { nilai: "hidup", label: "Hidup" },
            { nilai: "tenang", label: "Tenang" },
          ]}
        />
        <p className="mt-1.5 text-[12px] leading-4 text-[#5c5c5c]">
          Tenang mematikan foto bergerak dan tulisan yang muncul bertahap.
          Pelanggan yang mengatur gerak minimal di perangkatnya selalu mendapat
          versi tenang.
        </p>
      </div>

      <section>
        <h3 className={judul}>Mulai dari tema lain</h3>
        <p className="mt-0.5 text-[12px] leading-4 text-[#5c5c5c]">
          Susunan bagian, warna, dan huruf diganti. Nama, logo, dan kalimat
          pembuka tetap. Bisa diurungkan.
        </p>
        <div className="mt-2 grid gap-1">
          {temaAwal.map((t) => (
            <button
              className={`flex cursor-pointer items-center gap-3 rounded-lg p-1.5 text-left hover:bg-[#f2f2f2] ${fokus}`}
              key={t.id}
              onClick={() => onPasangTema(t.id)}
              type="button"
            >
              <span
                aria-hidden="true"
                className="block h-14 w-20 shrink-0 overflow-hidden rounded-md border border-[#d9d9d9]"
                style={variabelWarna(t.warna)}
              >
                <SketsaTema id={t.id} />
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] leading-5 font-semibold">
                  {t.nama}
                </span>
                <span className="block text-[12px] leading-4 text-[#5c5c5c]">
                  {t.isi}
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
