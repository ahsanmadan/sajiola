"use client";

import {
  ArrowDown,
  ArrowUp,
  CopySimple,
  EyeSlash,
  Plus,
  Trash,
  type Icon,
} from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import {
  definisiBagian,
  definisiBlok,
  type Halaman,
} from "../../_pelanggan/halaman";
import type { AksiPratinjau } from "../../_pelanggan/simpanan-halaman";
import {
  bisaGandakan,
  bisaHapus,
  bisaSembunyi,
  cari,
} from "../../_pelanggan/ubah-halaman";

const BIRU = "#1f5e9e";

/**
 * Nama dan tombol cepat yang menempel pada bagian terpilih di pratinjau.
 * Letaknya ditulis langsung ke elemen setiap bingkai gambar, karena bagian
 * bisa bergeser oleh gulir, gerak, maupun isi yang baru diketik.
 */
export default function AlatPratinjau({
  halaman,
  sorot,
  onAksi,
}: {
  halaman: Halaman;
  sorot: string;
  onAksi: (aksi: AksiPratinjau) => void;
}) {
  const garis = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLDivElement>(null);
  const alat = useRef<HTMLDivElement>(null);
  const sisip = useRef<HTMLDivElement>(null);
  const [kali, setKali] = useState(1);
  const kena = cari(halaman, sorot);

  useEffect(() => {
    let id = 0;
    const taruh = (el: HTMLElement | null, x: number, y: number, ada: boolean) => {
      if (!el) return;
      el.style.visibility = ada ? "visible" : "hidden";
      el.style.transform = `translate(${x}px, ${y}px)`;
    };
    function ikuti() {
      id = requestAnimationFrame(ikuti);
      // Bingkai bisa diperkecil agar muat, jadi alatnya dibesarkan sebaliknya.
      const bingkai = window.frameElement?.getBoundingClientRect();
      const balik = bingkai?.width ? window.innerWidth / bingkai.width : 1;
      setKali((k) => (Math.abs(k - balik) > 0.01 ? balik : k));

      const r = document
        .querySelector(`[data-atur="${CSS.escape(sorot)}"]`)
        ?.getBoundingClientRect();
      const tinggi = window.innerHeight;
      const ada = Boolean(r && r.bottom > 0 && r.top < tinggi);
      // Garis digambar di atas halaman, supaya foto sampai tepi tidak menutupinya.
      if (garis.current && r) {
        garis.current.style.width = `${r.width}px`;
        garis.current.style.height = `${r.height}px`;
      }
      taruh(garis.current, r?.left ?? 0, r?.top ?? 0, ada);
      const l = label.current?.offsetHeight ?? 0;
      const a = alat.current?.getBoundingClientRect();
      const kiri = Math.max(0, r?.left ?? 0);
      const atas = (r?.top ?? 0) >= l ? (r?.top ?? 0) - l : Math.max(0, r?.top ?? 0);
      taruh(label.current, kiri, atas, ada);
      const lebarAlat = a?.width ?? 0;
      const tinggiAlat = a?.height ?? 0;
      const tengah = (r ? r.left + r.width / 2 : 0) - lebarAlat / 2;
      const batas = window.innerWidth - lebarAlat - 8;
      const tinggiSisip = sisip.current?.offsetHeight ?? 0;
      const tepiBawah = r?.bottom ?? 0;
      const atasSisip = Math.min(
        tepiBawah - tinggiSisip / 2,
        tinggi - tinggiSisip - 2,
      );
      // Bagian yang pendek mendapat alat di bawahnya supaya isinya tidak
      // tertutup. Tanpa ruang di bawah, alatnya naik ke atas tombol tambah.
      const pendek = (r?.height ?? 0) < tinggiAlat * 3;
      const bawah = tepiBawah + tinggiSisip / 2 + 8;
      const muat = pendek && bawah + tinggiAlat + 8 < tinggi;
      const dalam =
        Math.min(tepiBawah - tinggiSisip / 2, tinggi - tinggiSisip) -
        tinggiAlat -
        10;
      taruh(
        alat.current,
        Math.min(batas, Math.max(8, tengah)),
        muat ? bawah : Math.max(8, dalam),
        ada,
      );
      taruh(
        sisip.current,
        (r ? r.left + r.width / 2 : 0) - (sisip.current?.offsetWidth ?? 0) / 2,
        atasSisip,
        ada && tepiBawah <= tinggi + 4,
      );
    }
    ikuti();
    return () => cancelAnimationFrame(id);
  }, [sorot]);

  if (!kena) return null;
  const { bagian, blok } = kena;
  const nama = (blok ? definisiBlok[blok.jenis] : definisiBagian[bagian.jenis]).label;
  const saudara: { id: string }[] = blok ? bagian.blok : halaman.bagian;
  const letak = saudara.findIndex((b) => b.id === sorot);
  const tombol: [AksiPratinjau, string, Icon, boolean][] = [
    ["naik", "Naikkan", ArrowUp, letak > 0],
    ["turun", "Turunkan", ArrowDown, letak >= 0 && letak < saudara.length - 1],
    ["gandakan", "Gandakan", CopySimple, bisaGandakan(halaman, kena)],
    ["sembunyi", "Sembunyikan", EyeSlash, bisaSembunyi(kena)],
    ["hapus", "Hapus", Trash, bisaHapus(kena)],
  ];
  const tampil = tombol.filter(([, , , bisa]) => bisa);

  return (
    <div className="font-sans" data-alat="">
      <div
        className="pointer-events-none fixed top-0 left-0 z-80"
        ref={garis}
        style={{
          visibility: "hidden",
          boxShadow: `inset 0 0 0 ${2 * kali}px ${BIRU}`,
        }}
      />
      <div
        className="pointer-events-none fixed top-0 left-0 z-80"
        ref={label}
        style={{ visibility: "hidden" }}
      >
        <span
          className="block rounded-t-md px-2.5 py-1 text-[13px] leading-5 font-semibold text-white"
          style={{ background: BIRU, zoom: kali }}
        >
          {nama}
        </span>
      </div>
      {tampil.length > 0 ? (
        <div
          aria-label={`Alat ${nama}`}
          className="fixed top-0 left-0 z-80"
          ref={alat}
          role="group"
          style={{ visibility: "hidden" }}
        >
          <div
            className="flex gap-0.5 rounded-xl bg-white p-1 shadow-[0_4px_18px_rgba(0,0,0,0.28)]"
            style={{ zoom: kali }}
          >
            {tampil.map(([aksi, tulisan, Ikon]) => (
              <button
                aria-label={`${tulisan} ${nama}`}
                className={`grid size-9 cursor-pointer place-items-center rounded-lg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#101010] ${aksi === "hapus" ? "text-[#b42318] hover:bg-[#fdecea]" : "text-[#303030] hover:bg-[#ebebeb]"}`}
                key={aksi}
                onClick={() => onAksi(aksi)}
                title={tulisan}
                type="button"
              >
                <Ikon aria-hidden="true" size={18} />
              </button>
            ))}
          </div>
        </div>
      ) : null}
      {!blok && letak >= 0 ? (
        <div
          className="fixed top-0 left-0 z-81"
          ref={sisip}
          style={{ visibility: "hidden" }}
        >
          <button
            aria-label={`Tambah bagian di bawah ${nama}`}
            className="group/sisip flex h-8 cursor-pointer items-center rounded-full text-[13px] font-semibold text-white shadow-[0_2px_8px_rgba(0,0,0,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]"
            onClick={() => onAksi("tambah")}
            style={{ background: BIRU, zoom: kali }}
            type="button"
          >
            <span className="grid size-8 place-items-center">
              <Plus aria-hidden="true" size={16} weight="bold" />
            </span>
            <span className="grid grid-cols-[0fr] transition-[grid-template-columns] duration-200 group-hover/sisip:grid-cols-[1fr] group-focus-visible/sisip:grid-cols-[1fr]">
              <span className="overflow-hidden whitespace-nowrap">
                <span className="block pr-3.5">Tambah bagian</span>
              </span>
            </span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
