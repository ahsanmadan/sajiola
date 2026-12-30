import type { InputHTMLAttributes } from "react";
import { isian } from "./gaya";

export const hpSah = (hp: string) => /^[0-9+()\-\s]{8,20}$/.test(hp.trim());

/** Memindahkan fokus ke kolom pertama yang salah. */
export function fokusGalat(idForm: string) {
  window.requestAnimationFrame(() =>
    document
      .querySelector<HTMLElement>(`#${idForm} [aria-invalid="true"]`)
      ?.focus(),
  );
}

export function Kolom({
  id,
  label,
  galat,
  ...input
}: {
  id: string;
  label: string;
  galat?: string;
} & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="block font-semibold" htmlFor={id}>
        {label}
      </label>
      <input
        {...input}
        aria-describedby={galat ? `${id}-galat` : undefined}
        aria-invalid={Boolean(galat)}
        className={`${isian} mt-2`}
        id={id}
      />
      {galat ? (
        <p
          className="mt-1.5 text-[0.9375rem] font-semibold text-[#b3261e]"
          id={`${id}-galat`}
        >
          {galat}
        </p>
      ) : null}
    </div>
  );
}
