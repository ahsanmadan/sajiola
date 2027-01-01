import type { ReactNode } from "react";

/** Satu batang abu-abu. Ukurannya diberikan lewat kelas. */
export function Tulang({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`rangka-tulang block [:where(&)]:rounded-md ${className}`}
    />
  );
}

/** Pembungkus: pembaca layar hanya mendengar satu kalimat. */
export function Rangka({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <p className="sr-only" role="status">
        {label}
      </p>
      {children}
    </div>
  );
}
