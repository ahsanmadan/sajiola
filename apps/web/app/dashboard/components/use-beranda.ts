"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { kebijakanTampil, muatAturan } from "../../_usaha/aturan-usaha";
import { muatLangganan, tarikDariPesanan } from "../../_usaha/langganan";
import {
  ID_USAHA,
  muatPengaturanUsaha,
  pengaturanAwal,
} from "../../_usaha/pengaturan-usaha";
import { muatPesanan, punyaAcara } from "../../_usaha/pesanan";
import { useMenuCatalog } from "../menu/menu-catalog";
import { PERISTIWA } from "../notifikasi/use-notifikasi";
import { useCustomerCatalog } from "../pelanggan/customer-catalog";
import { muatIdentitas, tokoDiatur } from "../toko-online/data";
import {
  muatDitutup,
  simpanDitutup,
  susunLangkah,
  susunTugas,
  type IdLangkah,
} from "./langkah-beranda";

export function bacaBeranda() {
  const kini = new Date();
  const pesanan = muatPesanan(ID_USAHA);
  tarikDariPesanan(ID_USAHA, pesanan, kini);
  const data = muatLangganan(ID_USAHA);
  const aturan = muatAturan(ID_USAHA);
  const layanan = muatPengaturanUsaha() ?? pengaturanAwal;
  return {
    tugas: susunTugas(pesanan, data, kini),
    ditutup: muatDitutup(ID_USAHA),
    keadaan: {
      kontakLengkap: Boolean(
        aturan.kontak.alamat && (aturan.kontak.telepon || aturan.kontak.email),
      ),
      adaArea: aturan.pengiriman.area.length > 0,
      langgananAktif: layanan.statusLangganan === "Aktif",
      acaraAktif: layanan.statusAcara === "Aktif",
      tokoDiatur: tokoDiatur(),
      adaLogo: muatIdentitas().logo !== "",
      adaKapasitas: aturan.kapasitas !== null,
      adaKebijakan: kebijakanTampil(aturan).length > 0,
      adaLangganan: data.langganan.length > 0,
      adaAcara: pesanan.some(punyaAcara),
    },
  };
}

/** `isi` bernilai `null` selama belum dibaca, karena simpanan hanya ada di browser. */
export function useBeranda() {
  const { menus, ready: menuSiap } = useMenuCatalog();
  const { customers, ready: pelangganSiap } = useCustomerCatalog();
  const [data, setData] = useState<ReturnType<typeof bacaBeranda> | null>(null);

  useEffect(() => {
    const segarkan = () => setData(bacaBeranda());
    segarkan();
    window.addEventListener("storage", segarkan);
    window.addEventListener(PERISTIWA, segarkan);
    const jeda = window.setInterval(segarkan, 60_000);
    return () => {
      window.removeEventListener("storage", segarkan);
      window.removeEventListener(PERISTIWA, segarkan);
      window.clearInterval(jeda);
    };
  }, []);

  /** `false` bila belum tersimpan. Dibaca ulang dulu, supaya tab lain tidak tertimpa. */
  const aturTutup = useCallback((id: IdLangkah[], tutup: boolean) => {
    const ditutup = muatDitutup(ID_USAHA);
    for (const i of id) {
      if (tutup) ditutup.add(i);
      else ditutup.delete(i);
    }
    const berhasil = simpanDitutup(ID_USAHA, ditutup);
    if (berhasil) setData(bacaBeranda());
    return berhasil;
  }, []);

  const adaMenu = menus.length > 0;
  const adaPelanggan = customers.length > 0;
  const isi = useMemo(() => {
    if (!data || !menuSiap || !pelangganSiap) return null;
    const langkah = susunLangkah({ ...data.keadaan, adaMenu, adaPelanggan }, data.ditutup);
    return { tugas: data.tugas, langkah, beres: langkah.selesai === langkah.semua };
  }, [adaMenu, adaPelanggan, data, menuSiap, pelangganSiap]);
  return { isi, aturTutup };
}
