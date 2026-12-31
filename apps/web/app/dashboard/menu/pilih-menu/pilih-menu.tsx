"use client";

import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { cariUbin, rapikanPilihan, type PilihanMenu, type UbinMenu } from "./pilihan-menu";
import { formatRupiah } from "../menu-utils";
import { TampilanPilihMenu } from "./tampilan-pilih-menu";

const LAMA_KELUAR = 160;

/**
 * Layar penuh yang menggantikan isi halaman tanpa pindah rute, supaya isian halaman tidak hilang.
 * Isi halaman dibungkus elemen ber-`inert` dan `gayaTertutup` selama `buka`.
 */
export function useLayarPenuh() {
  const [buka, setBuka] = useState(false);
  const pemicu = useRef<HTMLButtonElement>(null);
  const gulirSemula = useRef({ main: 0, jendela: 0 });
  // Pemicunya bisa hilang setelah pilihan diterapkan, jadi <main> diingat sendiri.
  const bingkai = useRef<HTMLElement | null>(null);
  return {
    buka,
    pemicu,
    bukaLayar(sebelum?: () => void) {
      bingkai.current = pemicu.current?.closest("main") ?? null;
      gulirSemula.current = letakGulir(bingkai.current);
      // Satu langkah riwayat, supaya tombol Kembali browser menutup layar ini saja.
      window.history.pushState(null, "");
      flushSync(() => {
        sebelum?.();
        setBuka(true);
      });
      gulirKe(bingkai.current, { main: 0, jendela: 0 });
    },
    tutupLayar(terapkan?: () => void) {
      // Pemicunya bisa berganti elemen, jadi fokus dipindah setelah tampil.
      flushSync(() => {
        terapkan?.();
        setBuka(false);
      });
      pemicu.current?.focus({ preventScroll: true });
      gulirKe(bingkai.current, gulirSemula.current);
    },
  };
}

export const gayaTertutup = "invisible h-0 overflow-hidden";

/** Pilihannya disimpan pemanggil, jadi tetap ada bila dibuka lagi. */
export function PilihMenu({
  siap,
  ubin,
  pilihan: pilihanMentah,
  mode = "jumlah",
  judul: teksJudul = "Pilih menu",
  labelKembali,
  labelTambah = "Tambah",
  tulisRingkasan = tulisJumlahDanTotal,
  catatan,
  kosong,
  onPilihan,
  onTambah,
  onTutup,
}: {
  siap: boolean;
  ubin: UbinMenu[];
  pilihan: PilihanMenu;
  /** "banyak" dan "satu" hanya memilih menu, tanpa jumlah. */
  mode?: "jumlah" | "banyak" | "satu";
  judul?: string;
  labelKembali: string;
  labelTambah?: string;
  tulisRingkasan?: (dipilih: UbinMenu[], pilihan: PilihanMenu) => string;
  /** Penjelasan atau isian di bawah kepala. */
  catatan?: ReactNode;
  /** Keterangan dan tautan saat tidak ada menu sama sekali. */
  kosong?: { keterangan: string; tautan: string; href: string };
  onPilihan: (pilihan: PilihanMenu) => void;
  onTambah: () => void;
  onTutup: () => void;
}) {
  const [cari, setCari] = useState("");
  const [kategori, setKategori] = useState("");
  const [kabar, setKabar] = useState("");
  const [keluar, setKeluar] = useState(false);
  const wadah = useRef<HTMLDivElement>(null);
  const inputCari = useRef<HTMLInputElement>(null);
  const judul = useRef<HTMLHeadingElement>(null);
  const jeda = useRef<ReturnType<typeof setTimeout>>(undefined);
  const sudahMundur = useRef(false);

  const pilihan = rapikanPilihan(pilihanMentah, ubin);
  const dipilih = ubin.filter(({ id }) => pilihan[id]);
  const daftarKategori = [...new Set(ubin.map((satu) => satu.kategori))];
  const kategoriAktif = daftarKategori.includes(kategori) ? kategori : "";
  const tampil = cariUbin(ubin, cari, kategoriAktif);
  const ringkas = (isi: PilihanMenu) => {
    const ada = ubin.filter(({ id }) => isi[id]);
    return ada.length ? tulisRingkasan(ada, isi) : "";
  };

  useEffect(() => {
    // Di ponsel, fokus ke pencarian akan langsung memunculkan papan ketik.
    const laptop = window.matchMedia("(min-width: 768px) and (pointer: fine)").matches;
    (laptop ? inputCari : judul).current?.focus({ preventScroll: true });
    return () => clearTimeout(jeda.current);
  }, []);

  function tutup(selesai: () => void) {
    if (keluar) return;
    const akhir = () => {
      selesai();
      if (!sudahMundur.current) window.history.back();
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      akhir();
      return;
    }
    setKeluar(true);
    jeda.current = setTimeout(akhir, LAMA_KELUAR);
  }

  const mundur = useEffectEvent(() => {
    sudahMundur.current = true;
    tutup(onTutup);
  });
  useEffect(() => {
    // Dipasang sekali. Next menggambar ulang di tengah popstate, jadi pendengar yang
    // dipasang ulang tiap render terlewat.
    const dengar = () => mundur();
    window.addEventListener("popstate", dengar);
    return () => window.removeEventListener("popstate", dengar);
  }, []);

  useEffect(() => {
    const tekan = (event: KeyboardEvent) => {
      const { target } = event;
      if (event.key !== "Escape" || event.defaultPrevented || event.isComposing) return;
      if (target !== document.body && !wadah.current?.contains(target as Node)) return;
      event.preventDefault();
      if (cari) {
        saring({ cari: "" });
        inputCari.current?.focus();
      } else {
        tutup(onTutup);
      }
    };
    document.addEventListener("keydown", tekan);
    return () => document.removeEventListener("keydown", tekan);
  });

  /** Hasil baru selalu dilihat dari atas. */
  function saring(isi: { cari?: string; kategori?: string }) {
    if (isi.cari !== undefined) setCari(isi.cari);
    if (isi.kategori !== undefined) setKategori(isi.kategori);
    gulirKeAtas(wadah.current);
  }

  function ubahJumlah(satu: UbinMenu, diminta: number) {
    const berikut = rapikanPilihan(
      { ...(mode === "satu" ? {} : pilihan), [satu.id]: diminta },
      ubin,
    );
    const jumlah = berikut[satu.id] ?? 0;
    const nama = satu.varian ? `${satu.menu.name}, ${satu.varian.label}` : satu.menu.name;
    onPilihan(berikut);
    setKabar(
      [
        mode === "jumlah"
          ? `${nama}: ${jumlah} dipilih.`
          : `${nama} ${jumlah ? "dipilih" : "tidak dipilih"}.`,
        mode === "jumlah" && jumlah === satu.batas ? `Stok tersisa ${satu.batas}.` : "",
        ringkas(berikut) ? `Semua: ${ringkas(berikut)}.` : "",
      ].join(" "),
    );
  }

  return (
    <div inert={keluar} ref={wadah}>
      <TampilanPilihMenu
        cari={cari}
        catatan={catatan}
        dipilih={dipilih}
        inputCari={inputCari}
        judul={judul}
        kategori={daftarKategori}
        kategoriAktif={kategoriAktif}
        keadaan={
          !siap ? "memuat" : !ubin.length ? "kosong" : !tampil.length ? "tidak-ditemukan" : "isi"
        }
        keluar={keluar}
        kosong={kosong}
        labelKembali={labelKembali}
        labelTambah={labelTambah}
        mode={mode}
        onCari={(teks) => saring({ cari: teks })}
        onHapusCari={() => {
          saring({ cari: "" });
          inputCari.current?.focus();
        }}
        onJumlah={ubahJumlah}
        onKategori={(nama) => saring({ kategori: nama })}
        onKembali={() => tutup(onTutup)}
        onTambah={() => tutup(onTambah)}
        onTampilkanSemua={() => {
          saring({ cari: "", kategori: "" });
          inputCari.current?.focus();
        }}
        pilihan={pilihan}
        ringkasan={ringkas(pilihan)}
        teksJudul={teksJudul}
        ubin={tampil}
      />
      <p className="sr-only" role="status">
        {kabar}
      </p>
    </div>
  );
}

function tulisJumlahDanTotal(dipilih: UbinMenu[], pilihan: PilihanMenu) {
  const total = dipilih.reduce((jumlah, { id, harga }) => jumlah + harga * pilihan[id], 0);
  return `${dipilih.length} menu, ${formatRupiah(total)}`;
}

/** Yang bergulir adalah jendela di ponsel dan <main> di laptop. */
function letakGulir(elemen: HTMLElement | null) {
  return { main: elemen?.closest("main")?.scrollTop ?? 0, jendela: window.scrollY };
}

function gulirKe(elemen: HTMLElement | null, letak: { main: number; jendela: number }) {
  elemen?.closest("main")?.scrollTo({ top: letak.main, behavior: "instant" });
  window.scrollTo({ top: letak.jendela, behavior: "instant" });
}

function gulirKeAtas(elemen: HTMLElement | null) {
  gulirKe(elemen, { main: 0, jendela: 0 });
}
