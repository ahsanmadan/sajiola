import { PilihTanggal } from "../components/pilih-tanggal";
import { gayaIsian, gayaTeksPanjang } from "../pengaturan/components/potongan";

/** Isian berlabel dengan penghitung dan pesan kesalahan di bawahnya. */
export function Isian({
  id,
  label,
  nilai,
  onUbah,
  maks,
  galat,
  bantuan,
  awalan,
  panjang = false,
  type = "text",
  min,
  placeholder,
}: {
  id: string;
  label: string;
  nilai: string;
  onUbah: (nilai: string) => void;
  maks?: number;
  galat?: string | null;
  bantuan?: string;
  awalan?: string;
  panjang?: boolean;
  type?: "text" | "date";
  min?: string;
  placeholder?: string;
}) {
  const sifat = {
    "aria-describedby": `${id}-bawah`,
    "aria-invalid": Boolean(galat),
    id,
    maxLength: maks,
    placeholder,
    value: nilai,
  };

  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-2 text-[13px] leading-5">
        <label className="font-medium text-[#101010]" htmlFor={id}>
          {label}
        </label>
        {maks && type === "text" ? (
          <span className="text-[#616161] tabular-nums">
            {nilai.length}/{maks}
          </span>
        ) : null}
      </div>
      {panjang ? (
        <textarea
          {...sifat}
          className={`${gayaTeksPanjang} min-h-20`}
          onChange={(e) => onUbah(e.target.value)}
        />
      ) : type === "date" ? (
        <PilihTanggal
          describedBy={`${id}-bawah`}
          id={id}
          invalid={Boolean(galat)}
          min={min}
          nilai={nilai}
          onUbah={onUbah}
        />
      ) : (
        <div className="flex items-center gap-1.5">
          {awalan ? (
            <span className="max-w-[45%] truncate text-[13px] text-[#616161]">
              {awalan}
            </span>
          ) : null}
          <input
            {...sifat}
            className={`${gayaIsian} min-w-0 flex-1`}
            onChange={(e) => onUbah(e.target.value)}
            type="text"
          />
        </div>
      )}
      <p
        className={`mt-1 text-[12px] leading-[18px] ${galat ? "text-[#8e1f0b]" : "text-[#4a4a4a]"}`}
        id={`${id}-bawah`}
        role={galat ? "alert" : undefined}
      >
        {galat ?? bantuan}
      </p>
    </div>
  );
}
