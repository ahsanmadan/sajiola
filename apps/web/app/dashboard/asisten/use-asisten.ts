"use client";

import { useChat } from "@ai-sdk/react";
import {
  DefaultChatTransport,
  lastAssistantMessageIsCompleteWithToolCalls,
  type UIMessage,
} from "ai";
import { useEffect, useRef, useState } from "react";
import { muatAturan, simpanAturan, type IdKebijakan } from "../../_usaha/aturan-usaha";
import { muatLangganan, tanggalIso } from "../../_usaha/langganan";
import { ID_USAHA, muatPengaturanUsaha, pengaturanAwal } from "../../_usaha/pengaturan-usaha";
import { muatPesanan } from "../../_usaha/pesanan";
import { ambilBlob } from "../../_pelanggan/gambar";
import { readFacts, writeFacts, type FactCategoryId } from "../agentik/agentic-facts";
import { susunLangkah } from "../components/langkah-beranda";
import { bacaBeranda } from "../components/use-beranda";
import { useMenuCatalog, type MenuRecord } from "../menu/menu-catalog";
import { menuDescriptionText } from "../menu/menu-utils";
import { kabarkanPerubahan } from "../notifikasi/use-notifikasi";
import { useCustomerCatalog } from "../pelanggan/customer-catalog";
import { namaToko } from "../toko-online/data";
import { alatBacaAda, alatSiapkanAda, type NamaSiapkan } from "./alat";
import { bacaUsaha, type SumberUsaha } from "./baca-usaha";
import {
  jumlahLangkah,
  LANGKAH_MAKSIMAL,
  susunKiriman,
  type DaftarKeputusan,
  type Keputusan,
} from "./kiriman";
import { keBagian, lampiranDari, type Lampiran } from "./lampiran";
import { simpanObrolan, type Obrolan } from "./riwayat";
import {
  periksaUsulan,
  rapikanUsulan,
  usulan,
  type IsiUsulan,
  type KonteksUsulan,
} from "./usulan";

const PENUH = "Belum tersimpan. Penyimpanan browser penuh atau diblokir.";

const aman = (teks: string) =>
  teks.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** Deskripsi menu disimpan sebagai HTML dari editornya. */
const keParagraf = (teks: string) =>
  teks
    .split(/\n+/)
    .filter((t) => t.trim())
    .map((t) => `<p>${aman(t.trim())}</p>`)
    .join("");

const konteksKiriman = () => ({
  nama: namaToko().slice(0, 120),
  hariIni: tanggalIso(new Date()),
  fakta: readFacts()
    .facts.filter((f) => f.published)
    .map(({ title, content }) => ({ title, content })),
});

const keDataUrl = (blob: Blob) =>
  new Promise<string>((jadi, gagal) => {
    const pembaca = new FileReader();
    pembaca.onload = () => jadi(String(pembaca.result));
    pembaca.onerror = () => gagal(pembaca.error);
    pembaca.readAsDataURL(blob);
  });

/** Yang disimpan di percakapan hanya alamat gambarnya. Isinya disisipkan saat dikirim. */
const sisipkanGambar = (pesan: UIMessage[]) =>
  Promise.all(
    pesan.map(async (p): Promise<UIMessage> => ({
      ...p,
      parts: await Promise.all(
        p.parts.map(async (b): Promise<UIMessage["parts"][number]> => {
          const l = lampiranDari(b);
          if (l?.jenis !== "gambar") return b;
          const blob = await ambilBlob(l.alamat).catch(() => undefined);
          return blob
            ? { type: "file", mediaType: blob.type, url: await keDataUrl(blob) }
            : { type: "text", text: "[Gambarnya sudah tidak ada di perangkat ini.]" };
        }),
      ),
    })),
  );

const bagianPesan = (teks: string, lampiran: Lampiran[]) => [
  ...lampiran.map(keBagian),
  ...(teks ? [{ type: "text" as const, text: teks }] : []),
];

export function useAsisten() {
  const katalog = useMenuCatalog();
  const { customers } = useCustomerCatalog();
  // Alat dipanggil di tengah jawaban, jadi selalu membaca keadaan terakhir.
  const data = useRef({ katalog, adaPelanggan: false });
  useEffect(() => {
    data.current = { katalog, adaPelanggan: customers.length > 0 };
  }, [katalog, customers]);

  const [keputusan, setKeputusan] = useState<DaftarKeputusan>({});
  const keputusanRef = useRef<DaftarKeputusan>({});
  function pasangKeputusan(baru: DaftarKeputusan) {
    keputusanRef.current = baru;
    setKeputusan(baru);
  }

  const [transport] = useState(
    () =>
      new DefaultChatTransport({
        api: "/api/agentik/chat",
        prepareSendMessagesRequest: async ({ messages }) => {
          // Disimpan sejak dikirim, supaya pertanyaannya tidak hilang saat berpindah halaman.
          simpanObrolan(ID_USAHA, messages, keputusanRef.current);
          return {
            body: {
              messages: await sisipkanGambar(susunKiriman(messages, keputusanRef.current)),
              konteks: konteksKiriman(),
            },
          };
        },
      }),
  );

  function sumber(): SumberUsaha {
    const { menus } = data.current.katalog;
    return {
      nama: namaToko(),
      pesanan: muatPesanan(ID_USAHA),
      langganan: muatLangganan(ID_USAHA),
      aturan: muatAturan(ID_USAHA),
      layanan: muatPengaturanUsaha() ?? pengaturanAwal,
      menu: menus.map((m) => ({
        id: m.id,
        nama: m.name,
        harga: m.price,
        porsi: m.portionLabel,
        layanan: m.service,
        status: m.status,
        deskripsi: menuDescriptionText(m.description),
      })),
      langkah: susunLangkah(
        {
          ...bacaBeranda().keadaan,
          adaMenu: menus.length > 0,
          adaPelanggan: data.current.adaPelanggan,
        },
        new Set(),
      ).tersisa.filter((id) => id !== "laporan"),
      kini: new Date(),
    };
  }

  const konteksUsulan = (): KonteksUsulan => ({
    menu: data.current.katalog.menus.map((m) => ({ id: m.id, nama: m.name })),
    judulFakta: readFacts().facts.map((f) => f.title),
    aturan: muatAturan(ID_USAHA),
    kini: new Date(),
  });

  const obrolan = useChat({
    transport,
    throttle: 40,
    sendAutomaticallyWhen: ({ messages }) =>
      jumlahLangkah(messages.at(-1)) < LANGKAH_MAKSIMAL &&
      lastAssistantMessageIsCompleteWithToolCalls({ messages }),
    onToolCall: ({ toolCall }) => {
      const { toolName: nama, toolCallId, input } = toolCall;
      // Tidak ditunggu: menunggu di sini membuat percakapannya macet.
      try {
        let output: unknown;
        if (alatBacaAda(nama)) output = bacaUsaha(nama, input, sumber());
        else if (alatSiapkanAda(nama)) {
          const galat = periksaUsulan(nama, rapikanUsulan(nama, input), konteksUsulan());
          const pesan = Object.values(galat);
          if (pesan.length > 0) throw new Error(pesan.join(" "));
          output = { status: "menunggu", catatan: "Kartunya tampil dan belum disimpan." };
        } else throw new Error("Alat itu tidak ada.");
        void obrolan.addToolOutput({ tool: nama, toolCallId, output });
      } catch (galat) {
        void obrolan.addToolOutput({
          tool: nama,
          toolCallId,
          state: "output-error",
          errorText: galat instanceof Error ? galat.message : "Datanya tidak bisa dibaca.",
        });
      }
    },
    onFinish: ({ messages }) => {
      simpanObrolan(ID_USAHA, messages, keputusanRef.current);
    },
  });
  const { messages, status, error, sendMessage, setMessages, stop, regenerate, clearError } =
    obrolan;
  const sibuk = status === "submitted" || status === "streaming";

  /** Keadaan sebelumnya dikembalikan sebagai bahan Urungkan, atau pesan kesalahannya. */
  function terapkan(jenis: NamaSiapkan, isi: IsiUsulan): { urung: unknown } | { gagal: string } {
    const { katalog: k } = data.current;
    const aturan = muatAturan(ID_USAHA);
    const hasil = (berhasil: boolean, urung: unknown) =>
      berhasil ? { urung } : { gagal: PENUH };
    switch (jenis) {
      case "siapkan_menu": {
        const stok = Object.fromEntries(k.locations.map((l) => [l.id, 0]));
        const { id } = k.addMenu({
          name: isi.nama!,
          description: keParagraf(isi.deskripsi ?? ""),
          categoryId: "",
          service: isi.layanan as MenuRecord["service"],
          price: Number(isi.harga),
          portionLabel: isi.porsi!,
          status: isi.status as MenuRecord["status"],
          collections: [],
          tags: [],
          taxable: true,
          // Dimasak sesuai pesanan. Stok nol akan membuatnya tampak habis.
          inventoryTracked: false,
          continueSellingWhenOutOfStock: false,
          sku: "",
          barcode: "",
          barcodeType: "EAN",
          barcodes: [],
          physical: true,
          weight: 0,
          weightUnit: "kg",
          dimensionsUnit: "cm",
          packageName: "",
          deliveryAreas: [],
          originLocationId: "",
          hsCode: "",
          optionName: "Pilihan",
          variants: [],
          stockByLocation: stok,
        });
        k.clearNotice();
        return { urung: { id } };
      }
      case "siapkan_deskripsi": {
        const menu = k.menus.find((m) => m.id === isi.menuId);
        if (!menu) return { gagal: "Menunya sudah tidak ada." };
        const { id, ...sisanya } = menu;
        k.updateMenu(id, { ...sisanya, description: keParagraf(isi.deskripsi!) });
        k.clearNotice();
        return { urung: { id, deskripsi: menu.description } };
      }
      case "siapkan_fakta": {
        const id = crypto.randomUUID();
        return hasil(
          writeFacts([
            ...readFacts().facts,
            {
              id,
              title: isi.judul!,
              content: isi.isi!,
              category: isi.kategori as FactCategoryId,
              published: true,
            },
          ]),
          { id },
        );
      }
      case "siapkan_area": {
        const id = crypto.randomUUID();
        const baru = {
          id,
          nama: isi.nama!,
          cakupan: isi.cakupan ?? "",
          tarif: isi.tarif ? Number(isi.tarif) : null,
        };
        const { pengiriman } = aturan;
        return hasil(
          simpanAturan(ID_USAHA, {
            pengiriman: { ...pengiriman, area: [...pengiriman.area, baru] },
          }),
          { id },
        );
      }
      case "siapkan_libur":
        return hasil(
          simpanAturan(ID_USAHA, {
            libur: [...aturan.libur, { tanggal: isi.tanggal!, nama: isi.nama ?? "" }],
          }),
          { tanggal: isi.tanggal },
        );
      case "siapkan_kebijakan": {
        const id = isi.kebijakan as IdKebijakan;
        const lama = aturan.kebijakan[id];
        return hasil(
          simpanAturan(ID_USAHA, {
            kebijakan: { ...aturan.kebijakan, [id]: { ...lama, isi: isi.isi! } },
          }),
          { id, ...lama },
        );
      }
      case "siapkan_profil": {
        const lama: IsiUsulan = {
          ...aturan.kontak,
          slogan: aturan.merek.slogan,
          kapasitas: String(aturan.kapasitas ?? ""),
        };
        const diubah = Object.keys(isi).filter((n) => isi[n] && n in lama);
        return hasil(simpanProfil(Object.fromEntries(diubah.map((n) => [n, isi[n]!]))), {
          lama: Object.fromEntries(diubah.map((n) => [n, lama[n]!])),
        });
      }
    }
  }

  function simpanProfil(isi: IsiUsulan): boolean {
    const { kontak, merek } = muatAturan(ID_USAHA);
    return simpanAturan(ID_USAHA, {
      kontak: {
        email: isi.email ?? kontak.email,
        telepon: isi.telepon ?? kontak.telepon,
        alamat: isi.alamat ?? kontak.alamat,
      },
      merek: { ...merek, slogan: isi.slogan ?? merek.slogan },
      ...("kapasitas" in isi ? { kapasitas: Number(isi.kapasitas) || null } : {}),
    });
  }

  function kembalikan(jenis: NamaSiapkan, urung: Record<string, unknown>): boolean {
    const { katalog: k } = data.current;
    const aturan = muatAturan(ID_USAHA);
    const id = String(urung.id);
    switch (jenis) {
      case "siapkan_menu":
        return k.removeMenu(id);
      case "siapkan_deskripsi": {
        const menu = k.menus.find((m) => m.id === id);
        if (!menu) return false;
        const { id: _, ...sisanya } = menu;
        const berhasil = k.updateMenu(id, { ...sisanya, description: String(urung.deskripsi ?? "") });
        k.clearNotice();
        return berhasil;
      }
      case "siapkan_fakta":
        return writeFacts(readFacts().facts.filter((f) => f.id !== id));
      case "siapkan_area":
        return simpanAturan(ID_USAHA, {
          pengiriman: {
            ...aturan.pengiriman,
            area: aturan.pengiriman.area.filter((a) => a.id !== id),
          },
        });
      case "siapkan_libur":
        return simpanAturan(ID_USAHA, {
          libur: aturan.libur.filter((l) => l.tanggal !== urung.tanggal),
        });
      case "siapkan_kebijakan":
        return simpanAturan(ID_USAHA, {
          kebijakan: {
            ...aturan.kebijakan,
            [id]: { isi: String(urung.isi ?? ""), tampil: urung.tampil === true },
          },
        });
      case "siapkan_profil":
        return simpanProfil((urung.lama ?? {}) as IsiUsulan);
    }
  }

  function catat(idPanggilan: string, k: Keputusan) {
    pasangKeputusan({ ...keputusanRef.current, [idPanggilan]: k });
    simpanObrolan(ID_USAHA, messages, keputusanRef.current);
    kabarkanPerubahan();
  }

  async function baru() {
    await stop();
    clearError();
    setMessages([]);
    pasangKeputusan({});
  }

  return {
    pesan: messages,
    keputusan,
    sibuk,
    galat: error
      ? error.message.length > 0 && error.message.length < 160 && !/fetch|json/i.test(error.message)
        ? error.message
        : "Asisten tidak terhubung. Periksa koneksi, lalu coba lagi."
      : null,
    kirim(teks: string, lampiran: Lampiran[] = []) {
      const parts = bagianPesan(teks.trim(), lampiran);
      if (parts.length === 0 || sibuk) return false;
      void sendMessage({ parts });
      return true;
    },
    berhenti: () => void stop(),
    ulangi: () => void regenerate(),
    baru,
    /** Mulai obrolan baru langsung dengan pertanyaannya. */
    async mulai(teks: string, lampiran: Lampiran[] = []) {
      await baru();
      void sendMessage({ parts: bagianPesan(teks.trim(), lampiran) });
    },
    async buka(o: Obrolan) {
      await stop();
      clearError();
      pasangKeputusan(o.keputusan);
      setMessages(o.pesan);
    },
    namaMenu: (id: string | undefined) => katalog.menus.find((m) => m.id === id)?.name ?? "",
    /** Kesalahan per isian, `""` untuk kesalahan umum. Kosong berarti tersimpan. */
    simpan(idPanggilan: string, jenis: NamaSiapkan, isi: IsiUsulan): Record<string, string> {
      const rapi = rapikanUsulan(jenis, isi);
      const galat = periksaUsulan(jenis, rapi, konteksUsulan());
      if (Object.keys(galat).length > 0) return galat;
      const hasil = terapkan(jenis, rapi);
      if ("gagal" in hasil) return { "": hasil.gagal };
      catat(idPanggilan, { status: "disimpan", isi: rapi, urung: hasil.urung });
      return {};
    },
    batalkan: (idPanggilan: string, isi: IsiUsulan) =>
      catat(idPanggilan, { status: "dibatalkan", isi }),
    urungkan(idPanggilan: string, jenis: NamaSiapkan): boolean {
      const k = keputusanRef.current[idPanggilan];
      if (k?.status !== "disimpan" || typeof k.urung !== "object" || k.urung === null) return false;
      if (!kembalikan(jenis, k.urung as Record<string, unknown>)) return false;
      catat(idPanggilan, { status: "diurungkan", isi: k.isi });
      return true;
    },
    /** Halaman tempat hasilnya bisa dilihat. */
    alamat(jenis: NamaSiapkan, k: Keputusan): string {
      const { id } = (k.urung ?? {}) as { id?: unknown };
      return (jenis === "siapkan_menu" || jenis === "siapkan_deskripsi") && typeof id === "string"
        ? `${usulan[jenis].href}/${id}`
        : usulan[jenis].href;
    },
  };
}

export type Asisten = ReturnType<typeof useAsisten>;
