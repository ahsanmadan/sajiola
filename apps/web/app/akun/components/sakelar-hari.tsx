import { LockSimple } from "@phosphor-icons/react";
import { judul } from "../../_pelanggan/gaya";
import { formatTanggal, type JadwalKirim } from "./data-akun";

const hari = new Intl.DateTimeFormat("id-ID", { weekday: "long" });
const bulan = new Intl.DateTimeFormat("id-ID", { month: "long" });

/** Satu tanggal kiriman. Sakelarnya menentukan dikirim atau dilewati. */
export function PetakHari({
  jadwal,
  dilewati,
  dijeda,
  onUbah,
}: {
  jadwal: JadwalKirim;
  dilewati: boolean;
  dijeda: boolean;
  onUbah: () => void;
}) {
  const tanggal = new Date(`${jadwal.tanggal}T00:00:00`);
  const dikirim = jadwal.terkunci || (!dilewati && !dijeda);
  const warna = jadwal.terkunci
    ? "bg-(--t-tinta) text-white"
    : dikirim
      ? "bg-(--t-acara) text-(--t-tinta)"
      : "bg-[#edf0ea] text-(--t-sekunder)";

  return (
    <li
      className={`flex items-center gap-4 px-[clamp(1rem,4vw,4rem)] py-4 transition-colors duration-300 lg:min-h-[25rem] lg:flex-col lg:items-stretch lg:gap-0 lg:px-[clamp(1rem,1.8vw,2rem)] lg:py-7 lg:border-l-2 lg:border-(--t-tinta)/15 lg:first:border-l-0 lg:first:pl-[clamp(1rem,4vw,4rem)] ${warna}`}
    >
      <p className="w-17 shrink-0 lg:w-auto">
        <span className="block text-[0.9375rem] leading-tight font-semibold lg:text-[1.125rem]">
          {hari.format(tanggal)}
        </span>
        <span
          className={`${judul} block text-[2.75rem] leading-none tabular-nums lg:mt-2 lg:text-[clamp(4.5rem,7vw,8rem)] lg:leading-[0.85]`}
        >
          {tanggal.getDate()}
        </span>
        <span className="block text-[0.9375rem] leading-tight lg:mt-2 lg:text-[1.125rem]">
          {bulan.format(tanggal)}
        </span>
      </p>
      <p
        className={`min-w-0 flex-1 leading-snug font-semibold lg:mt-6 lg:text-[1.125rem] ${dikirim ? "" : "line-through decoration-2"}`}
      >
        {jadwal.menu.replace(" + ", " dan ")}
      </p>
      {jadwal.terkunci ? (
        <p className="flex w-20 shrink-0 flex-col items-center gap-1 text-center text-[0.875rem] leading-tight font-semibold lg:h-11 lg:w-auto lg:flex-row lg:gap-2 lg:text-[1rem]">
          <LockSimple aria-hidden="true" size={20} weight="fill" />
          Pasti dikirim
        </p>
      ) : (
        <button
          aria-checked={dikirim}
          aria-label={`Kirim ${formatTanggal(jadwal.tanggal)}`}
          className="group flex min-h-12 w-20 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl text-[0.875rem] font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-(--t-tinta) disabled:cursor-not-allowed lg:min-h-11 lg:w-auto lg:flex-row lg:justify-start lg:gap-3 lg:text-[1rem]"
          disabled={dijeda}
          onClick={onUbah}
          role="switch"
          type="button"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-14 shrink-0 items-center rounded-full bg-[#6a7a70] p-1 transition-colors duration-200 group-aria-checked:bg-(--t-tinta) group-disabled:bg-[#a9b4ac]"
          >
            <span className="size-6 rounded-full bg-white transition-transform duration-200 ease-out group-aria-checked:translate-x-6" />
          </span>
          {dijeda ? "Dijeda" : dikirim ? "Dikirim" : "Dilewati"}
        </button>
      )}
    </li>
  );
}
