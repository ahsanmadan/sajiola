"use client";

import { MotionConfig } from "motion/react";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState, type ComponentType } from "react";
import { gayaLatar, tepi } from "../../_pelanggan/gaya";
import { ID_KERANJANG, KepalaEtalase } from "./kepala-etalase";
import { KakiEtalase } from "./kaki-etalase";
import type { Halaman, JenisBagian } from "../../_pelanggan/halaman";
import { Tema } from "../../_pelanggan/tema";
import { TeksBerjalan } from "../bagian/berjalan";
import { CaraPesan } from "../bagian/cara";
import { TeksFoto } from "../bagian/foto";
import { KategoriMenu } from "../bagian/kategori";
import { Keunggulan } from "../bagian/keunggulan";
import {
  KonteksEtalase,
  type PropsBagian,
  type Saringan,
} from "../bagian/konteks";
import { PilihanLayanan } from "../bagian/layanan";
import { BagianMenu, ID_MENU } from "../bagian/menu";
import { Spanduk } from "../bagian/spanduk";
import { WilayahAntar } from "../bagian/wilayah";
import {
  cocokLayanan,
  kunciKeranjang,
  layananTersedia,
  type ItemKeranjang,
  type MenuKatalog,
  type Toko,
} from "./data-toko";
import { LembarKeranjang, Nampan } from "./keranjang";
import { LembarMenu } from "./lembar-menu";
import { usePratinjau, useToko } from "./pakai-toko";
import { muatKeranjang } from "./simpanan";
import { terbangKe } from "./terbang";
import { TokoTerkunci } from "./toko-terkunci";
import { TokoTidakAda } from "./toko-tidak-ada";

// Hanya dimuat di dalam editor, jadi pelanggan tidak ikut mengunduhnya.
const AlatPratinjau = dynamic(() => import("./alat-pratinjau"));

const tampil: Record<JenisBagian, ComponentType<PropsBagian>> = {
  spanduk: Spanduk,
  layanan: PilihanLayanan,
  menu: BagianMenu,
  kategori: KategoriMenu,
  keunggulan: Keunggulan,
  cara: CaraPesan,
  foto: TeksFoto,
  berjalan: TeksBerjalan,
  wilayah: WilayahAntar,
};

/** Garis bagian yang sedang disorot kursor, hanya di dalam bingkai editor. */
const PenandaEditor = () => (
  <style
    dangerouslySetInnerHTML={{
      __html:
        "[data-atur],[data-atur] *{cursor:pointer!important}[data-atur]:hover:not(:has([data-atur]:hover)){outline:2px solid #2b7bb9;outline-offset:-2px}",
    }}
  />
);

/**
 * Halaman satu toko. `slug` adalah alamat yang dibuka pelanggan, dan harus
 * sama dengan alamat yang sedang dipakai toko itu.
 */
export function Etalase({ contoh, slug }: { contoh: Toko; slug: string }) {
  const { toko, halaman: terbit, terkunci, siap, buka } = useToko(contoh);
  const pratinjau = usePratinjau();

  if (siap && toko.slug !== slug) return <TokoTidakAda />;
  // Pemilik tetap bisa melihat dan mengatur tokonya selama toko privat.
  if (siap && (pratinjau ? pratinjau.kunci : terkunci)) {
    return <TokoTerkunci halaman={terbit} idToko={toko.id} onBuka={buka} />;
  }
  return (
    // Isi dari simpanan browser baru ada setelah halaman terpasang. Sampai saat
    // itu halaman disembunyikan, supaya data contoh tidak berkedip.
    <div className={siap ? undefined : "invisible"}>
      <IsiToko
        halaman={pratinjau?.draf ?? terbit}
        key={siap ? "siap" : "muat"}
        pratinjau={pratinjau}
        toko={toko}
      />
    </div>
  );
}

function IsiToko({
  toko,
  halaman,
  pratinjau,
}: {
  toko: Toko;
  halaman: Halaman;
  pratinjau: ReturnType<typeof usePratinjau>;
}) {
  const { katalog } = toko;
  const [saringan, setSaringan] = useState<Saringan>({
    layanan: null,
    kategori: null,
  });
  const [kata, setKata] = useState("");
  const [keranjang, setKeranjang] = useState<ItemKeranjang[]>([]);
  const [sudahMuat, setSudahMuat] = useState(false);
  const [rusak, setRusak] = useState(false);
  const [kabar, setKabar] = useState("");
  const [keranjangBuka, setKeranjangBuka] = useState(false);
  const [tampilkanKepala, setTampilkanKepala] = useState(0);
  const [detail, setDetail] = useState<{
    menu: MenuKatalog;
    buka: boolean;
    urutan: number;
  } | null>(null);
  const diEditor = pratinjau !== null;

  useEffect(() => {
    const dimuat = muatKeranjang(toko);
    setKeranjang(dimuat.isi);
    setRusak(dimuat.rusak);
    setSudahMuat(true);
  }, [toko]);

  useEffect(() => {
    // Pratinjau tidak boleh mengubah keranjang yang sebenarnya.
    if (!sudahMuat || diEditor) return;
    try {
      window.localStorage.setItem(
        kunciKeranjang(toko.id),
        JSON.stringify(keranjang),
      );
    } catch {
      // Penyimpanan penuh atau diblokir: keranjang tetap berlaku di sesi ini.
    }
  }, [keranjang, sudahMuat, toko.id, diEditor]);

  const hasil = useMemo(() => {
    const dicari = kata.trim().toLocaleLowerCase("id-ID");
    return katalog.filter(
      (m) =>
        cocokLayanan(m.layanan, saringan.layanan) &&
        (saringan.kategori === null || m.kategori === saringan.kategori) &&
        [m.nama, m.kategori, ...m.isiPaket]
          .join(" ")
          .toLocaleLowerCase("id-ID")
          .includes(dicari),
    );
  }, [katalog, saringan, kata]);

  function saring(baru: Partial<Saringan>, gulir = false) {
    setSaringan((s) => ({ ...s, ...baru }));
    if (gulir) {
      setTampilkanKepala((n) => n + 1);
      document.getElementById(ID_MENU)?.scrollIntoView({ block: "start" });
    }
  }

  function simpan(item: ItemKeranjang) {
    const ada = keranjang.some((k) => k.menuId === item.menuId);
    setKeranjang(
      ada
        ? keranjang.map((k) => (k.menuId === item.menuId ? item : k))
        : [...keranjang, item],
    );
    setDetail((d) => d && { ...d, buka: false });
    setKabar(ada ? "Keranjang diperbarui." : "Menu masuk keranjang.");
  }

  function tambah(menu: MenuKatalog, foto: HTMLElement) {
    simpan({ menuId: menu.id, jumlahPorsi: menu.minimalPorsi, catatan: "" });
    setKabar(`${menu.minimalPorsi} porsi ${menu.nama} masuk keranjang.`);
    setTampilkanKepala((n) => n + 1);
    const tenang =
      halaman.tema.gerak === "tenang" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!tenang) terbangKe(foto, ID_KERANJANG);
  }

  const { pengumuman, kepala, tema } = halaman;
  const nama = kepala.atur.nama?.trim() || "Toko tanpa nama";
  const pesan = pengumuman.sembunyi ? "" : pengumuman.atur.teks?.trim();
  // Kepala hanya tembus bila foto pembuka benar-benar tepat di bawahnya.
  const pembuka = halaman.bagian.find((b) => !b.sembunyi);
  const ditimpa =
    toko.menerima &&
    (diEditor || !rusak) &&
    pembuka?.jenis === "spanduk" &&
    pembuka.atur.susunan === "layar" &&
    (katalog.length > 0 || pembuka.atur.foto || pembuka.atur.fotoPonsel)
      ? pembuka
      : null;
  const adaNampan = toko.menerima && !diEditor && keranjang.length > 0;

  return (
    <MotionConfig reducedMotion={tema.gerak === "tenang" ? "always" : "user"}>
      <Tema gerak={tema.gerak} huruf={tema.huruf} warna={tema.warna} />
      {pratinjau && !pratinjau.lihatSaja ? <PenandaEditor /> : null}
      <KonteksEtalase.Provider
        value={{
          toko,
          saringan,
          saring,
          kata,
          onKata: setKata,
          hasil,
          tersedia: layananTersedia(katalog),
          porsi: (id) =>
            keranjang.find((k) => k.menuId === id)?.jumlahPorsi ?? 0,
          onBuka: (menu) =>
            setDetail((d) => ({
              menu,
              buka: true,
              urutan: (d?.urutan ?? 0) + 1,
            })),
          onTambah: toko.menerima && !diEditor ? tambah : undefined,
          tertimpa: ditimpa?.id ?? null,
          diEditor,
        }}
      >
        <div
          className={`min-h-dvh overflow-x-clip bg-white text-(--t-tinta) ${adaNampan ? "pb-20" : ""}`}
          data-gerak=""
        >
          {pesan ? (
            <p
              className={`py-2.5 text-center text-[0.9375rem] leading-snug font-semibold break-words ${gayaLatar[pengumuman.latar].bidang} ${tepi}`}
              data-atur={pengumuman.id}
            >
              {pesan}
            </p>
          ) : null}
          <KepalaEtalase
            bagian={kepala}
            jumlahKeranjang={diEditor ? 0 : keranjang.length}
            menimpa={ditimpa?.latar ?? null}
            nama={nama}
            onKeranjang={
              toko.menerima ? () => setKeranjangBuka(true) : undefined
            }
            tampilkan={tampilkanKepala}
          />
          <main id="isi">
            <h1 className="sr-only">{nama}</h1>
            {toko.menerima ? null : (
              <p
                className={`bg-(--t-acara-muda) py-4 ${tepi}`}
                role="status"
              >
                Toko ini belum menerima pesanan baru. Menu dan harganya tetap
                bisa dilihat.
              </p>
            )}
            {rusak && !diEditor ? (
              <p className={`bg-(--t-acara-muda) py-4 ${tepi}`} role="status">
                Sebagian isi keranjang tidak terbaca atau menunya sudah tidak
                dijual, jadi dilepas. Silakan periksa lagi keranjang Anda.
              </p>
            ) : null}
            <p aria-live="polite" className="sr-only">
              {kabar} {hasil.length} menu ditampilkan.
            </p>
            {halaman.bagian.map((bagian) => {
              if (bagian.sembunyi) return null;
              const Tampil = tampil[bagian.jenis];
              return <Tampil bagian={bagian} key={bagian.id} />;
            })}
          </main>
          <KakiEtalase
            catatan={
              toko.contoh
                ? "Menu, harga, dan foto di halaman ini masih contoh. Pemesanan belum dibuka."
                : "Login pelanggan dan pembayaran belum tersedia."
            }
            nama={nama}
          />
        </div>
      </KonteksEtalase.Provider>

      {pratinjau?.sorot ? (
        <AlatPratinjau
          halaman={halaman}
          onAksi={pratinjau.onAksi}
          sorot={pratinjau.sorot}
        />
      ) : null}
      {toko.menerima ? (
        <>
          <Nampan
            katalog={katalog}
            keranjang={diEditor ? [] : keranjang}
            onBuka={() => setKeranjangBuka(true)}
          />
          <LembarKeranjang
            buka={keranjangBuka}
            idToko={toko.id}
            katalog={katalog}
            keranjang={keranjang}
            onTutup={() => setKeranjangBuka(false)}
            onUbah={setKeranjang}
          />
        </>
      ) : null}
      {detail ? (
        <LembarMenu
          ada={keranjang.find((k) => k.menuId === detail.menu.id)}
          buka={detail.buka}
          key={detail.urutan}
          menerima={toko.menerima}
          menu={detail.menu}
          onSimpan={simpan}
          onTutup={() => setDetail((d) => d && { ...d, buka: false })}
        />
      ) : null}
    </MotionConfig>
  );
}
