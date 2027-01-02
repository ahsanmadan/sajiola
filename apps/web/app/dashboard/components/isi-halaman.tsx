"use client";

import type { ReactNode } from "react";
import { useHalaman } from "./perpindahan";
import { RangkaHalaman } from "./rangka-halaman";

/**
 * Kerangka tujuan bergeser masuk begitu ditekan, lalu isinya menggantikan di tempat
 * yang sama. Geserannya CSS, bukan PageTransition: yang itu memotret seluruh layar
 * dan menahan tekanan berikutnya, juga setiap kali daftar panjang bertambah.
 */
export function IsiHalaman({ children }: { children: ReactNode }) {
  const { halaman, memuat, baruDitekan } = useHalaman();
  return (
    <div className="w-full overflow-x-clip">
      <div className={baruDitekan ? "geser-halaman" : undefined} key={halaman}>
        {memuat ? <RangkaHalaman alamat={halaman} /> : children}
      </div>
    </div>
  );
}
