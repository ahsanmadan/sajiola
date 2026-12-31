"use client";

import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState, type ReactNode } from "react";
import {
  jadwalLangganan,
  PORSI_MAKSIMAL,
  type DataLangganan,
} from "../../../_usaha/langganan";
import { gayaJudulBagian, gayaTombolIkon, PengaturJumlah } from "../../components/bagian-formulir";
import { PilihJam } from "../../components/pilih-jam";
import { PilihTanggal } from "../../components/pilih-tanggal";
import { Segmen } from "../../components/segmen";
import { geserBulan, kisiBulan } from "../../components/waktu";
import {
  bacaAngka,
  formatHariTanggal,
  formatJam,
  formatTanggal,
  gayaLabel,
  keIsiJadwal,
  perkiraanBaru,
  rancanganLangganan,
  type NilaiJadwal,
} from "../bagian";

const porsiSah = (n: number) => n >= 1 && n <= PORSI_MAKSIMAL;
const HARI_KERJA = [1, 2, 3, 4, 5];
const SETIAP_HARI = [1, 2, 3, 4, 5, 6, 0];

type PilihanHari = "kerja" | "semua" | "sendiri";
const pilihanHari = [
  { nilai: "kerja", label: "Hari kerja" },
  { nilai: "semua", label: "Setiap hari" },
  { nilai: "sendiri", label: "Pilih sendiri" },
] as const;

const tanya = "text-[13px] leading-5 font-semibold text-ink";

/** Kiri tiga pertanyaan, kanan jawabannya: kapan jatah habis dan tanggal kirimnya. */
export function KalenderJadwal({
  jatah,
  jadwal,
  batas,
  kini,
  perkiraan,
  mulaiPalingAwal,
  onJatah,
  onJadwal,
  galatIsian,
  galatHari,
}: {
  jatah: string;
  jadwal: NilaiJadwal;
  batas: DataLangganan["batas"];
  kini: Date;
  perkiraan: ReturnType<typeof perkiraanBaru>;
  mulaiPalingAwal: string;
  onJatah: (jatah: string) => void;
  onJadwal: (jadwal: NilaiJadwal) => void;
  galatIsian: ReactNode;
  galatHari: ReactNode;
}) {
  const [sendiri, setSendiri] = useState(false);
  const sama = (hari: number[]) =>
    hari.length === jadwal.hari.length && hari.every((h) => jadwal.hari.includes(h));
  const mode: PilihanHari = sendiri
    ? "sendiri"
    : sama(HARI_KERJA)
      ? "kerja"
      : sama(SETIAP_HARI)
        ? "semua"
        : "sendiri";

  function pilihMode(ke: PilihanHari) {
    setSendiri(ke === "sendiri");
    if (ke !== "sendiri") onJadwal({ ...jadwal, hari: ke === "kerja" ? HARI_KERJA : SETIAP_HARI });
  }

  return (
    <section>
      <h2 className={gayaJudulBagian}>Jadwal kirim</h2>
      <div className="mt-3 grid grid-cols-1 gap-x-10 gap-y-7 lg:grid-cols-[minmax(0,1fr)_320px]" id="baru-jadwal">
        <div className="grid content-start gap-7">
          <div>
            <h3 className={tanya}>Berapa porsi?</h3>
            <div className="mt-2.5 flex flex-wrap gap-x-7 gap-y-3">
              {(
                [
                  ["baru-jatah", jatah, onJatah, "porsi seluruhnya"],
                  ["baru-porsi", jadwal.porsi, (porsi: string) => onJadwal({ ...jadwal, porsi }), "porsi tiap kirim"],
                ] as const
              ).map(([id, nilai, ubah, satuan]) => (
                <div className="flex items-center gap-2.5" key={id}>
                  <PengaturJumlah
                    id={id}
                    jumlah={bacaAngka(nilai) || 0}
                    maks={PORSI_MAKSIMAL}
                    nama={satuan}
                    onJumlah={(n) => ubah(String(n))}
                  />
                  <label className="text-[13px] text-ink" htmlFor={id}>
                    {satuan}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className={tanya}>Dikirim hari apa?</h3>
            <Segmen
              className="mt-2.5"
              label="Pilihan cepat hari kirim"
              nilai={mode}
              onUbah={pilihMode}
              pilihan={pilihanHari}
            />
            <fieldset
              aria-describedby={galatHari ? "baru-galat-hari" : undefined}
              className="m-0 mt-3 grid min-w-0 grid-cols-[repeat(7,minmax(0,44px))] gap-1.5 border-0 p-0 max-[400px]:gap-1"
            >
              <legend className="sr-only">Hari kirim</legend>
              {SETIAP_HARI.map((hari) => {
                // 4 Januari 2026 hari Minggu.
                const contoh = `2026-01-${String(4 + hari).padStart(2, "0")}`;
                return (
                  <label
                    className="grid aspect-square cursor-pointer place-items-center rounded-full text-[13px] font-medium text-[#4d574f] shadow-[inset_0_0_0_1px_#d3d8d3] transition-[background-color,color,scale] duration-200 select-none hover:bg-[#f2f4f2] active:scale-92 has-checked:bg-accent has-checked:text-white has-checked:shadow-none has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent motion-reduce:transition-none"
                    key={hari}
                  >
                    <input
                      aria-label={formatTanggal(contoh, { weekday: "long" })}
                      checked={jadwal.hari.includes(hari)}
                      className="sr-only"
                      onChange={(e) => {
                        setSendiri(false);
                        onJadwal({
                          ...jadwal,
                          hari: e.target.checked
                            ? [...jadwal.hari, hari]
                            : jadwal.hari.filter((h) => h !== hari),
                        });
                      }}
                      type="checkbox"
                    />
                    {formatTanggal(contoh, { weekday: "short" })}
                  </label>
                );
              })}
            </fieldset>
            {galatHari}
          </div>

          <div>
            <h3 className={tanya}>Mulai kapan dan jam berapa?</h3>
            <div className="mt-2.5 grid max-w-sm grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-3">
              <div>
                <label className="sr-only" htmlFor="baru-mulai">
                  Tanggal mulai
                </label>
                <PilihTanggal
                  id="baru-mulai"
                  min={mulaiPalingAwal}
                  nilai={jadwal.mulai}
                  onUbah={(mulai) => onJadwal({ ...jadwal, mulai })}
                />
              </div>
              <div className={gayaLabel}>
                <label className="sr-only" htmlFor="baru-jam">
                  Jam kirim
                </label>
                <PilihJam id="baru-jam" nilai={jadwal.jam} onUbah={(jam) => onJadwal({ ...jadwal, jam })} />
              </div>
            </div>
            {galatIsian}
          </div>
        </div>

        <HasilJadwal
          batas={batas}
          jadwal={jadwal}
          jatah={jatah}
          // Bulan yang tampil kembali ke awal saat tanggal mulainya diganti.
          key={jadwal.mulai}
          kini={kini}
          mulai={jadwal.mulai >= mulaiPalingAwal ? jadwal.mulai : mulaiPalingAwal}
          perkiraan={perkiraan}
        />
      </div>
    </section>
  );
}

function HasilJadwal({
  jatah,
  jadwal,
  mulai,
  batas,
  kini,
  perkiraan,
}: {
  jatah: string;
  jadwal: NilaiJadwal;
  mulai: string;
  batas: DataLangganan["batas"];
  kini: Date;
  perkiraan: ReturnType<typeof perkiraanBaru>;
}) {
  const [awalBulan, setAwalBulan] = useState(`${mulai.slice(0, 7)}-01`);
  const habis = perkiraan?.habis ?? null;
  // Jatah yang diperkecil bisa membuat bulan yang sedang dilihat tidak punya kiriman lagi.
  const tampil = habis && awalBulan > habis ? `${habis.slice(0, 7)}-01` : awalBulan;
  const bulan = tampil.slice(0, 7);
  const kisi = kisiBulan(tampil);
  const akhirBulan = kisi.findLast((t) => t.startsWith(bulan))!;

  // Selama jatah atau porsi belum terisi, hari yang dipilih tetap digambar.
  const isi = keIsiJadwal(jadwal);
  const tahuPorsi = porsiSah(isi.porsi);
  const rancangan = rancanganLangganan(
    perkiraan ? bacaAngka(jatah) : Number.POSITIVE_INFINITY,
    { ...isi, porsi: tahuPorsi ? isi.porsi : 1, jam: isi.jam || "11:00" },
    kini,
  );
  const kiriman = rancangan ? jadwalLangganan(rancangan, batas, akhirBulan, kini) : [];
  const dikirim = new Set(kiriman.map((j) => j.tanggal));
  const sisanya = habis ? perkiraan!.kiriman - kiriman.length : 0;
  const namaBulan = formatTanggal(tampil, { month: "long" });

  return (
    <div className="rounded-[20px] bg-[#f5f7f5] p-5">
      <div aria-live="polite">
        <p className="text-[17px] leading-6 font-semibold text-ink">
          {habis
            ? `Habis ${formatHariTanggal(habis)}`
            : perkiraan
              ? "Habis lebih dari 5 tahun lagi"
              : jadwal.hari.length === 0
                ? "Pilih hari kirim"
                : porsiSah(bacaAngka(jatah))
                  ? "Lengkapi isian di samping"
                  : "Isi jumlah porsi seluruhnya"}
        </p>
        <p className="mt-0.5 text-[13px] leading-5 text-muted">
          {habis
            ? `${perkiraan!.kiriman} kali kirim, pukul ${formatJam(jadwal.jam)}`
            : "Tanggal kirim dan hari terakhirnya tampil di sini."}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <p className="text-[13px] font-semibold text-ink">
          {formatTanggal(tampil, { month: "long", year: "numeric" })}
        </p>
        <div className="-mr-1.5 flex">
          {(
            [
              [-1, "Bulan sebelumnya", ArrowLeft01Icon, bulan <= mulai.slice(0, 7)],
              [1, "Bulan berikutnya", ArrowRight01Icon, Boolean(habis && bulan >= habis.slice(0, 7))],
            ] as const
          ).map(([geser, label, ikon, mati]) => (
            <button
              aria-label={label}
              className={`${gayaTombolIkon} hover:bg-[#e6eae6] disabled:cursor-not-allowed disabled:opacity-35`}
              disabled={mati}
              key={label}
              onClick={() => setAwalBulan(geserBulan(tampil, geser))}
              type="button"
            >
              <HugeiconsIcon aria-hidden="true" icon={ikon} size={16} strokeWidth={1.5} />
            </button>
          ))}
        </div>
      </div>

      {/* Gambaran saja. Kalimat di atas menyampaikan hal yang sama. */}
      <div aria-hidden="true">
        <div className="mt-1 grid grid-cols-7 text-center text-xs leading-6 text-muted">
          {kisi.slice(0, 7).map((t) => (
            <span key={t}>{formatTanggal(t, { weekday: "short" })}</span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-1">
          {kisi.map((t, i) => {
            if (!t.startsWith(bulan)) return <span key={t} />;
            const kirim = dikirim.has(t);
            const kiri = kirim && i % 7 > 0 && dikirim.has(kisi[i - 1]!) && kisi[i - 1]!.startsWith(bulan);
            const kanan = kirim && i % 7 < 6 && dikirim.has(kisi[i + 1]!) && kisi[i + 1]!.startsWith(bulan);
            const terakhir = kirim && t === habis;
            return (
              <span
                className={`relative grid h-9 place-items-center text-[13px] tabular-nums ${
                  kirim ? "font-semibold text-accent-strong" : t < mulai ? "text-[#9aa29b]" : "text-[#4d574f]"
                }`}
                key={t}
              >
                {/* Kiriman yang berurutan menyambung menjadi satu pita. */}
                {kirim ? (
                  <span
                    className={`absolute inset-y-0.5 bg-[#cfe2d4] ${kiri ? "left-0" : "left-[calc(50%-16px)] rounded-l-full"} ${
                      kanan ? "right-0" : "right-[calc(50%-16px)] rounded-r-full"
                    }`}
                  />
                ) : null}
                <span
                  className={`relative grid size-8 place-items-center rounded-full transition-colors duration-200 motion-reduce:transition-none ${
                    terakhir ? "bg-[#101010] text-white" : ""
                  }`}
                >
                  {Number(t.slice(-2))}
                </span>
              </span>
            );
          })}
        </div>
      </div>
      {sisanya > 0 ? (
        <p className="mt-3 text-[13px] leading-5 text-muted">{`${sisanya} kiriman lagi sesudah ${namaBulan}.`}</p>
      ) : null}
    </div>
  );
}
