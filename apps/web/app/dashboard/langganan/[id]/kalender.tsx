"use client";

import {
  Alert02Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  MinusSignIcon,
  PauseIcon,
  SquareLock02Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import {
  aturTanggal,
  geserTanggal,
  jadwalLangganan,
  tanggalIso,
  terkunci,
  type DataLangganan,
  type JadwalLangganan,
  type Langganan,
} from "../../../_usaha/langganan";
import { ID_USAHA } from "../../../_usaha/pengaturan-usaha";
import {
  alamatHarian,
  bacaAngka,
  formatHariTanggal,
  formatJam,
  formatTanggal,
  Galat,
  gayaIsiSel,
  gayaSel,
  IsianPorsi,
  kabari,
  tombolHitam,
  tombolPutih,
} from "../bagian";

const keadaan = {
  Terkirim: { ikon: Tick02Icon, warna: "bg-accent text-white" },
  Gagal: { ikon: Cancel01Icon, warna: "bg-[#fbe9e9] text-[#8e1f1f]" },
  "Belum ditandai": {
    ikon: Alert02Icon,
    warna: "bg-[#ffe0cc] text-[#7a2e00] shadow-[inset_0_0_0_1px_#c2571a]",
  },
  Terkunci: { ikon: SquareLock02Icon, warna: "bg-[#e9ebe9] text-[#2f362f]" },
  // Satu-satunya tanpa ikon, jadi tidak perlu masuk legenda.
  "Akan dikirim": { ikon: null, warna: "bg-accent-soft text-ink" },
  Dilewati: { ikon: MinusSignIcon, warna: "bg-[#fdf0d5] text-[#6b4700]" },
  Dijeda: { ikon: PauseIcon, warna: "bg-[#e6eef8] text-[#1e3f66]" },
} as const;
type Keadaan = keyof typeof keadaan;

function keadaanJadwal(j: JadwalLangganan, hariIni: string): Keadaan {
  if (j.catatan) return j.catatan.status;
  if (j.keadaan === "dilewati") return "Dilewati";
  if (j.keadaan === "dijeda") return "Dijeda";
  if (j.tanggal < hariIni) return "Belum ditandai";
  return j.terkunci ? "Terkunci" : "Akan dikirim";
}

const awalBulan = (tanggal: string) => `${tanggal.slice(0, 7)}-01`;
const bulanLain = (awal: string, arah: 1 | -1) =>
  awalBulan(geserTanggal(awal, arah === 1 ? 31 : -1));

export function Kalender({
  langganan,
  batas,
  kini,
  habis,
  onBerubah,
}: {
  langganan: Langganan;
  batas: DataLangganan["batas"];
  kini: Date;
  /** Perkiraan tanggal porsi terakhir. */
  habis: string | null;
  onBerubah: () => void;
}) {
  const hariIni = tanggalIso(kini);
  const [dipilih, setDipilih] = useState(
    langganan.mulai > hariIni ? langganan.mulai : hariIni,
  );
  const petak = useRef<HTMLDivElement>(null);
  const awal = awalBulan(dipilih);
  const akhir = geserTanggal(bulanLain(awal, 1), -1);
  const jadwal = new Map(
    jadwalLangganan(langganan, batas, akhir, kini).map((j) => [j.tanggal, j]),
  );
  const jumlahHari = Number(akhir.slice(8));
  const tanggal = Array.from({ length: jumlahHari }, (_, i) =>
    geserTanggal(awal, i),
  );
  const legenda = new Set(
    [...jadwal]
      .filter(([t]) => t.slice(0, 7) === awal.slice(0, 7))
      .map(([, j]) => keadaanJadwal(j, hariIni)),
  );
  // Senin di kolom pertama.
  const kolomAwal = ((new Date(`${awal}T12:00`).getDay() + 6) % 7) + 1;

  function tekan(e: KeyboardEvent) {
    const geser = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[
      e.key
    ];
    if (!geser) return;
    e.preventDefault();
    const tujuan = geserTanggal(dipilih, geser);
    setDipilih(tujuan);
    // Bulan bisa berganti, jadi tombolnya dicari setelah digambar ulang.
    requestAnimationFrame(() =>
      petak.current
        ?.querySelector<HTMLElement>(`[data-tanggal="${tujuan}"]`)
        ?.focus(),
    );
  }

  return (
    <div className="rounded-[24px] bg-[#f5f5f5] p-1">
      <div className="flex items-center gap-1 py-1 pr-2 pl-3 sm:pl-4">
        <h3 aria-live="polite" className="mr-auto text-[13px] font-medium text-ink">
          {formatTanggal(awal, { month: "long", year: "numeric" })}
        </h3>
        {([-1, 1] as const).map((arah) => (
          <button
            aria-label={arah === 1 ? "Bulan berikutnya" : "Bulan sebelumnya"}
            className="grid size-7 cursor-pointer place-items-center rounded-full text-ink transition-colors hover:bg-[#e6e8e6] focus-visible:outline-2 focus-visible:outline-accent max-md:size-10 motion-reduce:transition-none"
            key={arah}
            onClick={() => setDipilih(bulanLain(awal, arah))}
            type="button"
          >
            <HugeiconsIcon
              aria-hidden="true"
              icon={arah === 1 ? ArrowRight01Icon : ArrowLeft01Icon}
              size={16}
              strokeWidth={1.5}
            />
          </button>
        ))}
      </div>
      <div className="overflow-hidden rounded-[20px] bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_2px_12px_rgba(0,0,0,0.04)]">
        <div className="p-2 sm:p-4">
          <div
            aria-hidden="true"
            className="grid grid-cols-7 gap-0.5 text-xs leading-5 font-medium text-muted sm:gap-1"
          >
            {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((h) => (
              <span className="px-1 sm:px-2" key={h}>
                {h}
              </span>
            ))}
          </div>
          <div
            aria-label="Tanggal kirim, pindah dengan tombol panah"
            className="mt-1 grid grid-cols-7 gap-0.5 sm:gap-1"
            onKeyDown={tekan}
            ref={petak}
            role="group"
          >
            {tanggal.map((t, i) => {
              const j = jadwal.get(t);
              const k = j ? keadaanJadwal(j, hariIni) : null;
              const ikon = k ? keadaan[k].ikon : null;
              const terakhir = t === habis && k === "Akan dikirim";
              return (
                <button
                  aria-current={t === hariIni ? "date" : undefined}
                  aria-label={`${formatHariTanggal(t)}, ${k ? `${k}${j!.porsi > 0 ? `, ${j!.porsi} porsi` : ""}` : "tidak ada kiriman"}${terakhir ? ", perkiraan jatah habis" : ""}`}
                  aria-pressed={t === dipilih}
                  className={`relative flex min-w-0 cursor-pointer flex-col items-start rounded-[10px] text-left ${gayaSel} ${gayaIsiSel} focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent aria-pressed:z-10 aria-pressed:ring-2 aria-pressed:ring-[#101010] aria-pressed:ring-offset-2 ${
                    terakhir
                      ? "bg-[#101010] text-white"
                      : k
                        ? keadaan[k].warna
                        : "text-muted hover:bg-[#f5f6f5]"
                  }`}
                  data-tanggal={t}
                  key={t}
                  onClick={() => setDipilih(t)}
                  style={i === 0 ? { gridColumnStart: kolomAwal } : undefined}
                  tabIndex={t === dipilih ? 0 : -1}
                  type="button"
                >
                  <span
                    className={`${k ? "font-semibold" : ""} ${t === hariIni ? "font-bold underline underline-offset-2" : ""}`}
                  >
                    {i + 1}
                  </span>
                  {j ? (
                    <span className="flex items-center gap-0.5 text-[11px] whitespace-nowrap max-sm:mt-0.5">
                      {ikon ? (
                        <HugeiconsIcon
                          aria-hidden="true"
                          className="shrink-0"
                          icon={ikon}
                          size={13}
                          strokeWidth={2}
                        />
                      ) : null}
                      {terakhir ? (
                        "Habis"
                      ) : j.porsi > 0 ? (
                        <span>
                          {j.porsi}
                          <span className="max-sm:hidden"> porsi</span>
                        </span>
                      ) : null}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
          <ul className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs leading-5 text-muted not-empty:mt-3">
            {(Object.keys(keadaan) as Keadaan[]).map((k) => {
              const { ikon, warna } = keadaan[k];
              return ikon && legenda.has(k) ? (
                <li className="flex items-center gap-1.5" key={k}>
                  <span
                    aria-hidden="true"
                    className={`grid size-5 place-items-center rounded-md ${warna}`}
                  >
                    <HugeiconsIcon icon={ikon} size={12} strokeWidth={2} />
                  </span>
                  {k}
                </li>
              ) : null;
            })}
          </ul>
        </div>
        <PanelTanggal
          batas={batas}
          jadwal={jadwal.get(dipilih) ?? null}
          key={dipilih}
          kini={kini}
          langganan={langganan}
          onBerubah={onBerubah}
          tanggal={dipilih}
        />
      </div>
    </div>
  );
}

function PanelTanggal({
  langganan,
  batas,
  kini,
  tanggal,
  jadwal,
  onBerubah,
}: {
  langganan: Langganan;
  batas: DataLangganan["batas"];
  kini: Date;
  tanggal: string;
  jadwal: JadwalLangganan | null;
  onBerubah: () => void;
}) {
  const [porsi, setPorsi] = useState(jadwal?.porsi ? String(jadwal.porsi) : "");
  const [galat, setGalat] = useState<string | null>(null);
  const judul = useRef<HTMLHeadingElement>(null);
  const hariIni = tanggalIso(kini);
  const khusus = tanggal in langganan.khusus;
  const bisaDiubah =
    !langganan.berhenti &&
    langganan.pola.length > 0 &&
    tanggal >= langganan.mulai &&
    !terkunci(batas, tanggal, kini);

  function atur(nilai: number | null, kabar: string) {
    const hasil = aturTanggal(ID_USAHA, langganan.id, tanggal, nilai);
    setGalat(hasil.galat);
    onBerubah();
    if (!hasil.galat) {
      kabari(hasil, kabar);
      // Tombol yang ditekan bisa hilang, jadi fokus tinggal di panel ini.
      judul.current?.focus();
    }
  }

  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-t border-line bg-[#f7f7f7] px-4 py-3 text-[13px] leading-5">
      <div className="min-w-48 flex-1 self-start">
        <h3
          className="font-medium text-ink focus-visible:rounded focus-visible:outline-2 focus-visible:outline-accent"
          ref={judul}
          tabIndex={-1}
        >
          {formatHariTanggal(tanggal)}
        </h3>
        <p className="mt-0.5 text-muted">
          {jadwal
            ? `${keadaanJadwal(jadwal, hariIni)}${jadwal.porsi > 0 ? `, ${jadwal.porsi} porsi pukul ${formatJam(jadwal.jam)}` : ""}`
            : "Tidak ada kiriman."}
        </p>
        {jadwal?.catatan?.alasan ? (
          <p className="mt-0.5 wrap-anywhere text-muted">
            Alasan: {jadwal.catatan.alasan}.{" "}
            {jadwal.catatan.terpakai > 0 ? "Jatah terpakai." : "Jatah tetap ada."}
          </p>
        ) : null}
      </div>
      {jadwal?.keadaan === "kirim" && tanggal <= hariIni ? (
        <Link className={tombolPutih} href={alamatHarian(tanggal)}>
          Buka di Harian
        </Link>
      ) : null}
      {bisaDiubah ? (
        <form
          className="grid max-w-full gap-2 max-sm:w-full"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            atur(bacaAngka(porsi), "Porsi tanggal ini diubah.");
          }}
        >
          <div className="flex flex-wrap items-end gap-2">
            <IsianPorsi
              aria-describedby={galat ? "galat-tanggal" : undefined}
              aria-invalid={galat ? true : undefined}
              id="porsi-tanggal"
              label="Porsi tanggal ini"
              nilai={porsi}
              onUbah={setPorsi}
            />
            <button className={`${tombolHitam} md:h-8`} type="submit">
              Ubah porsi
            </button>
            {jadwal && jadwal.keadaan !== "dilewati" ? (
              <button
                className={`${tombolPutih} md:h-8`}
                onClick={() => atur(0, "Tanggal ini dilewati.")}
                type="button"
              >
                Lewati
              </button>
            ) : null}
            {khusus ? (
              <button
                className={`${tombolPutih} md:h-8`}
                onClick={() => atur(null, "Kembali ke jadwal biasa.")}
                type="button"
              >
                Kembalikan ke jadwal biasa
              </button>
            ) : null}
          </div>
          {galat ? (
            <div id="galat-tanggal">
              <Galat>{galat}</Galat>
            </div>
          ) : null}
        </form>
      ) : null}
    </div>
  );
}
