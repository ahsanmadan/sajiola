"use client";

import { MotionConfig } from "motion/react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
} from "react";
import { gayaLatar, tepi } from "../../_pelanggan/gaya";
import { ID_KERANJANG, KepalaEtalase } from "./kepala-etalase";
import { KakiEtalase } from "./kaki-etalase";
import {
  buatBagian,
  type Halaman,
  type JenisBagian,
} from "../../_pelanggan/halaman";
import {
  alamatHalaman,
  halamanTampil,
  statusHalaman,
  susunHalaman,
  type HalamanLain,
} from "../../_pelanggan/halaman-lain";
import { Tema } from "../../_pelanggan/tema";
import { alamatKebijakan, kebijakanTampil } from "../../_usaha/aturan-usaha";
import { TeksBerjalan } from "../bagian/berjalan";
import { CaraPesan } from "../bagian/cara";
import { TeksFoto } from "../bagian/foto";
import { KategoriMenu } from "../bagian/kategori";
import { Keunggulan } from "../bagian/keunggulan";
import { Kontak } from "../bagian/kontak";
import {
  KonteksEtalase,
  type PropsBagian,
  type Saringan,
} from "../bagian/konteks";
import { PilihanLayanan } from "../bagian/layanan";
import { BagianMenu, ID_MENU } from "../bagian/menu";
import { Spanduk } from "../bagian/spanduk";
import { TanyaJawab } from "../bagian/tanya";
import { Tulisan } from "../bagian/tulisan";
import { WilayahAntar } from "../bagian/wilayah";
import {
  alamatToko,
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
import { TokoTutup } from "./toko-tutup";
import { RangkaToko } from "../../_pelanggan/rangka";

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
  tulisan: Tulisan,
  tanya: TanyaJawab,
  kontak: Kontak,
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
 * sama dengan alamat yang sedang dipakai toko itu. `slugHalaman` diisi untuk
 * halaman selain beranda.
 */
export function Etalase({
  contoh,
  slug,
  slugHalaman,
  idKebijakan,
}: {
  contoh: Toko;
  slug: string;
  slugHalaman?: string;
  /** Diisi untuk halaman satu kebijakan toko. */
  idKebijakan?: string;
}) {
  const { toko, halaman: beranda, lain, terkunci, siap, buka } = useToko(contoh);
  const pratinjau = usePratinjau();
  const diEditor = pratinjau !== null;
  const halamanLain = slugHalaman
    ? lain.find((h) => h.slug === slugHalaman)
    : undefined;
  // Pemilik melihat draf terakhirnya, pelanggan hanya yang sudah terbit.
  const kebijakan = kebijakanTampil(toko.aturan).find((k) => k.id === idKebijakan);
  const isiKebijakan = useMemo(
    () =>
      kebijakan
        ? [
            buatBagian(
              "tulisan",
              {
                atur: { judul: kebijakan.label },
                blok: [["paragraf", { judul: "", teks: kebijakan.isi }]],
              },
              "kebijakan",
            ),
          ]
        : null,
    // Aturan dibaca ulang setiap kali toko dimuat, jadi dibandingkan isinya.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [kebijakan?.id, kebijakan?.isi],
  );
  const bukanBeranda = slugHalaman ?? idKebijakan;
  const judulLain = kebijakan?.label ?? halamanLain?.judul;
  const isiLain = idKebijakan
    ? isiKebijakan
    : halamanLain
      ? diEditor
        ? (halamanLain.draf ?? halamanLain.terbit)
        : statusHalaman(halamanLain) === "Terlihat"
          ? halamanLain.terbit
          : null
      : null;
  const terbit = useMemo(
    () => (isiLain ? susunHalaman(beranda, isiLain) : beranda),
    [beranda, isiLain],
  );

  const nama = beranda.kepala.atur.nama?.trim() || "Toko tanpa nama";
  const judulTab = bukanBeranda
    ? isiLain && `${judulLain} | ${nama}`
    : toko.preferensi.judulBagikan;
  useEffect(() => {
    if (!judulTab || terkunci) return;
    // Next memasang judul bawaannya belakangan, jadi judul ini dijaga selama
    // alamatnya belum berpindah.
    const { pathname } = window.location;
    const pasang = () => {
      if (
        window.location.pathname === pathname &&
        document.title !== judulTab
      ) {
        document.title = judulTab;
      }
    };
    pasang();
    const penjaga = new MutationObserver(pasang);
    penjaga.observe(document.head, {
      characterData: true,
      childList: true,
      subtree: true,
    });
    return () => penjaga.disconnect();
  }, [judulTab, terkunci]);

  // Alamat yang pernah dipakai toko ini diteruskan ke alamatnya sekarang.
  const pindah =
    siap && toko.slug !== slug && toko.aturan.slugLama.includes(slug)
      ? slugHalaman
        ? alamatHalaman(toko.slug, slugHalaman)
        : idKebijakan
          ? alamatKebijakan(toko.slug, idKebijakan)
          : alamatToko(toko.slug)
      : null;
  useEffect(() => {
    if (pindah) window.location.replace(pindah);
  }, [pindah]);

  if (pindah) return <div className="min-h-dvh bg-white" />;
  if (siap && toko.slug !== slug) return <TokoTidakAda />;
  // Pemilik tetap bisa melihat dan mengatur tokonya selama toko privat.
  if (siap && (pratinjau ? pratinjau.kunci : terkunci)) {
    return (
      <TokoTerkunci
        halaman={beranda}
        idToko={toko.id}
        onBuka={buka}
        pesan={toko.preferensi.pesanPrivat}
      />
    );
  }
  if (siap && bukanBeranda && !isiLain) {
    return <TokoTidakAda rumah={alamatToko(slug)} />;
  }
  return (
    // Isi dari simpanan browser baru ada setelah halaman terpasang. Sampai saat
    // itu halaman disembunyikan, supaya data contoh tidak berkedip.
    <div className={siap ? undefined : "invisible relative"}>
      {siap ? null : (
        <div className="visible absolute inset-x-0 top-0 z-10 h-dvh">
          <RangkaToko />
        </div>
      )}
      <IsiToko
        halaman={pratinjau?.draf ?? terbit}
        judul={judulLain}
        key={siap ? "siap" : "muat"}
        lain={lain}
        pratinjau={pratinjau}
        siap={siap}
        toko={toko}
      />
    </div>
  );
}

function IsiToko({
  toko,
  halaman,
  judul,
  lain,
  siap,
  pratinjau,
}: {
  toko: Toko;
  halaman: Halaman;
  /** Judul halaman tambahan. Kosong untuk beranda. */
  judul?: string;
  lain: HalamanLain[];
  siap: boolean;
  pratinjau: ReturnType<typeof usePratinjau>;
}) {
  const { katalog } = toko;
  const router = useRouter();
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
    if (gulir && halaman.tambahan) {
      // Daftar menu hanya ada di beranda, jadi saringannya dibawa ke sana.
      const cari = new URLSearchParams();
      if (baru.kategori) cari.set("kategori", baru.kategori);
      if (baru.layanan) cari.set("layanan", baru.layanan);
      router.push(
        `${alamatToko(toko.slug)}${cari.size > 0 ? `?${cari}` : ""}#${ID_MENU}`,
      );
      return;
    }
    setSaringan((s) => ({ ...s, ...baru }));
    if (gulir) {
      setTampilkanKepala((n) => n + 1);
      document.getElementById(ID_MENU)?.scrollIntoView({ block: "start" });
    }
  }

  // Datang dari halaman tambahan: pasang saringan yang dibawa alamatnya.
  const datang = useRef(false);
  useEffect(() => {
    if (!siap || diEditor || datang.current) return;
    datang.current = true;
    if (halaman.tambahan || window.location.hash !== `#${ID_MENU}`) return;
    const dibawa = new URLSearchParams(window.location.search);
    const kategori = dibawa.get("kategori");
    const layanan = dibawa.get("layanan");
    saring(
      {
        kategori: katalog.some((m) => m.kategori === kategori) ? kategori : null,
        layanan: layananTersedia(katalog).find((l) => l === layanan) ?? null,
      },
      true,
    );
  });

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
          halamanLain: halamanTampil(lain).map((h) => ({
            judul: h.judul,
            alamat: alamatHalaman(toko.slug, h.slug),
          })),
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
            <h1 className="sr-only">{judul ?? nama}</h1>
            {toko.menerima ? null : toko.tutup ? (
              <TokoTutup preferensi={toko.preferensi} />
            ) : (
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
              {kabar}
              {halaman.tambahan ? null : ` ${hasil.length} menu ditampilkan.`}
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
