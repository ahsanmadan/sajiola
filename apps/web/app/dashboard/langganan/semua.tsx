"use client";

import { Cancel01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useRef, useState } from "react";
import {
  geserTanggal,
  jadwalLangganan,
  sisaJatah,
  statusLangganan,
  tanggalIso,
  totalJatah,
  type DataLangganan,
} from "../../_usaha/langganan";
import {
  alamatRincian,
  BatangJatah,
  formatHariKirim,
  formatSingkat,
  LabelStatus,
} from "./bagian";

const saringan = [
  "Semua",
  "Perlu jadwal",
  "Aktif",
  "Dijeda",
  "Selesai",
  "Berhenti",
] as const;
type Saringan = (typeof saringan)[number];

export function SemuaLangganan({
  data,
  kini,
}: {
  data: DataLangganan;
  kini: Date;
}) {
  const [cari, setCari] = useState("");
  const kotakCari = useRef<HTMLInputElement>(null);
  const [saring, setSaring] = useState<Saringan>("Semua");
  const hariIni = tanggalIso(kini);
  const sampai = geserTanggal(hariIni, 60);
  const kata = cari.trim().toLowerCase();

  const daftar = data.langganan
    .map((l) => ({ l, status: statusLangganan(l) }))
    .filter(
      ({ l, status }) =>
        (saring === "Semua" || status === saring) &&
        (kata === "" ||
          [l.pelanggan.nama, l.paket.nama, `#${l.nomor}`].some((teks) =>
            teks.toLowerCase().includes(kata),
          )),
    )
    .map(({ l, status }) => ({
      l,
      status,
      berikut: jadwalLangganan(l, data.batas, sampai, kini).find(
        (j) =>
          j.tanggal >= hariIni && j.keadaan === "kirim" && j.catatan === null,
      ),
    }));

  return (
    <>
      <div className="mt-4 overflow-x-auto">
        <div
          aria-label="Saringan status"
          className="flex w-max rounded-full bg-[#f0f1f0] p-0.5"
          role="group"
        >
          {saringan.map((item) => (
            <button
              aria-pressed={saring === item}
              className={`h-7 cursor-pointer rounded-full px-3 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent max-md:h-10 ${
                saring === item
                  ? "bg-white text-ink shadow-[0_1px_4px_rgba(0,0,0,0.18)]"
                  : "text-muted hover:text-ink"
              }`}
              key={item}
              onClick={() => setSaring(item)}
              type="button"
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3">
        <label className="flex h-10 items-center gap-2 rounded-full border border-line bg-white px-3 focus-within:border-[#101010]">
          <HugeiconsIcon
            aria-hidden="true"
            className="shrink-0 text-muted"
            icon={Search01Icon}
            size={17}
            strokeWidth={1.5}
          />
          <span className="sr-only">Cari langganan</span>
          <input
            className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted max-md:text-base"
            onChange={(e) => setCari(e.target.value)}
            placeholder="Cari nama, paket, atau nomor"
            ref={kotakCari}
            type="search"
            value={cari}
          />
          {cari ? (
            <button
              aria-label="Hapus pencarian"
              className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-muted hover:bg-[#f2f3f2] hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
              onClick={() => {
                setCari("");
                kotakCari.current?.focus();
              }}
              type="button"
            >
              <HugeiconsIcon
                aria-hidden="true"
                icon={Cancel01Icon}
                size={14}
                strokeWidth={1.5}
              />
            </button>
          ) : null}
        </label>
      </div>

      {daftar.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted">
          Tidak ada langganan yang cocok. Ubah pencarian atau saringan.
        </p>
      ) : (
        <table className="mt-3 w-full border-separate border-spacing-0 text-left text-[13px]">
          <caption className="sr-only">Daftar semua langganan</caption>
          <thead>
            <tr className="bg-[#f3f4f3] text-muted">
              <th className="px-4 py-2.5 font-medium" scope="col">
                Pelanggan
              </th>
              <th className="px-4 py-2.5 font-medium max-md:hidden" scope="col">
                Paket
              </th>
              <th className="px-4 py-2.5 font-medium max-md:hidden" scope="col">
                Status
              </th>
              <th className="px-4 py-2.5 font-medium max-md:hidden" scope="col">
                Hari kirim
              </th>
              <th className="px-4 py-2.5 font-medium" scope="col">
                Sisa jatah
              </th>
              <th className="px-4 py-2.5 font-medium max-md:hidden" scope="col">
                Kiriman berikutnya
              </th>
            </tr>
          </thead>
          <tbody>
            {daftar.map(({ l, status, berikut }) => {
              const pola = l.pola.at(-1);
              const hari = pola ? formatHariKirim(pola.hari) : "Belum diatur";
              const kiriman = berikut ? formatSingkat(berikut.tanggal) : "Tidak ada";
              return (
                <tr
                  className="align-top text-ink transition-colors hover:bg-[#fafbfa] motion-reduce:transition-none [&>td]:border-b [&>td]:border-line [&>td]:px-4 [&>td]:py-3"
                  key={l.id}
                >
                  <td className="wrap-anywhere">
                    <Link
                      className="font-medium text-ink no-underline hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-accent"
                      href={alamatRincian(l.id)}
                    >
                      {l.pelanggan.nama}
                    </Link>
                    <span className="block text-muted">#{l.nomor}</span>
                    <div className="mt-1.5 grid gap-1 text-muted md:hidden">
                      <p>{l.paket.nama}</p>
                      <p>
                        <LabelStatus status={status} />
                      </p>
                      <p>
                        Hari kirim: {hari}
                        {pola ? `, ${pola.porsi} porsi per kirim` : ""}
                      </p>
                      <p>Kiriman berikutnya: {kiriman}</p>
                    </div>
                  </td>
                  <td className="wrap-anywhere max-md:hidden">{l.paket.nama}</td>
                  <td className="max-md:hidden">
                    <LabelStatus status={status} />
                  </td>
                  <td className="wrap-anywhere max-md:hidden">
                    {hari}
                    {pola ? (
                      <span className="block text-muted">
                        {pola.porsi} porsi per kirim
                      </span>
                    ) : null}
                  </td>
                  <td>
                    <span className="block">
                      {sisaJatah(l)} dari {totalJatah(l)} porsi
                    </span>
                    <div className="mt-1.5">
                      <BatangJatah langganan={l} />
                    </div>
                  </td>
                  <td className="whitespace-nowrap max-md:hidden">{kiriman}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </>
  );
}
