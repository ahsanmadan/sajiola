import type { ComponentProps, ReactNode } from "react";

export const fokus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]";

export const isian = `w-full rounded-lg border border-[#8a8a8a] bg-white px-3 py-1.5 text-[13px] leading-5 text-[#101010] placeholder:text-[#6b6b6b] aria-invalid:border-[#b42318] max-lg:min-h-11 max-lg:text-[16px] ${fokus}`;

/** Tombol ikon tanpa tulisan. `label` dibacakan pembaca layar. */
export function TombolIkon({
  label,
  gelap = false,
  className = "",
  children,
  ...props
}: Omit<ComponentProps<"button">, "aria-label"> & {
  label: string;
  gelap?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      {...props}
      aria-label={label}
      className={`grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-35 max-lg:size-11 ${
        gelap
          ? "text-white enabled:hover:bg-white/15 aria-pressed:bg-white aria-pressed:text-[#101010] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          : `text-[#303030] enabled:hover:bg-[#ebebeb] ${fokus}`
      } ${className}`}
      title={label}
      type="button"
    >
      {children}
    </button>
  );
}

/** Satu pilihan dari dua atau tiga, tampil berjajar. */
export function PilihanJajar({
  nama,
  label,
  nilai,
  opsi,
  onUbah,
}: {
  nama: string;
  label: string;
  nilai: string;
  opsi: { nilai: string; label: string }[];
  onUbah: (nilai: string) => void;
}) {
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="mb-1.5 p-0 text-[13px] leading-5 font-medium">
        {label}
      </legend>
      <div className="flex gap-1 rounded-[10px] bg-[#ebebeb] p-1">
        {opsi.map((o) => (
          <label
            className="flex min-h-7 flex-1 cursor-pointer items-center justify-center rounded-md px-2 text-center text-[13px] leading-4 text-[#303030] has-checked:bg-white has-checked:font-semibold has-checked:text-[#101010] has-checked:shadow-[0_0_2px_rgba(0,0,0,0.3)] has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-[#101010] max-lg:min-h-11"
            key={o.nilai}
          >
            <input
              checked={nilai === o.nilai}
              className="sr-only"
              name={nama}
              onChange={() => onUbah(o.nilai)}
              type="radio"
              value={o.nilai}
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
