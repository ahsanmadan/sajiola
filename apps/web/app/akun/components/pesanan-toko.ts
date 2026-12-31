"use client";

import { useEffect, useState } from "react";
import {
  muatPesanan,
  kodePesanan,
  punyaAcara,
  tahapKini,
  totalPesanan,
  type Pesanan,
} from "../../_usaha/pesanan";
import { daftarToko } from "../../toko/components/data-toko";
import {
  formatRupiah,
  formatTanggal,
  type LangkahTimeline,
  type RiwayatPesanan,
} from "./data-akun";

const hariSingkat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
});

const dua = (angka: number) => String(angka).padStart(2, "0");

const tulisWaktu = (nilai: string) => {
  const waktu = new Date(nilai);
  return `${hariSingkat.format(waktu)}, ${dua(waktu.getHours())}:${dua(waktu.getMinutes())}`;
};

/** Dimasak lalu diantar atau diambil, mengikuti tahap yang ditandai pemilik. */
function langkahDapur(p: Pesanan, kirim: string): LangkahTimeline[] {
  const [masak, siap] = p.tahap ?? [];
  const kini = tahapKini(p);
  const sampai = kini === "Terkirim" || kini === "Diambil";
  return [
    {
      judul: "Dimasak",
      waktu: masak ? tulisWaktu(masak) : "Belum dimulai",
      selesai: siap !== undefined,
      aktif: kini === "Dimasak",
    },
    {
      judul: p.ambil ? "Diambil" : "Diantar",
      waktu: sampai
        ? tulisWaktu(p.tahap!.at(-1)!)
        : kini === "Siap diambil"
          ? `Siap di ${p.ambil}`
          : kini === "Siap dikirim"
            ? `Siap dikirim, ${kirim}`
            : kini === "Dalam pengiriman"
              ? "Dalam perjalanan"
              : kirim,
      selesai: sampai,
      aktif: siap !== undefined && !sampai,
    },
  ];
}

function kePesananRiwayat(p: Pesanan, idToko: string): RiwayatPesanan {
  const [pertama] = p.paket;
  const kirim = hariSingkat.format(new Date(`${p.tanggal}T00:00:00`));
  const judul =
    p.paket.length > 1
      ? `${pertama.nama} dan ${p.paket.length - 1} paket lain`
      : pertama.nama;

  const rincian: string[] = [
    p.paket.length > 1
      ? p.paket.map((i) => `${i.jumlahPorsi} porsi ${i.nama}`).join(", ")
      : `${pertama.jumlahPorsi} porsi`,
  ];
  if (p.status === "Diterima" && p.ongkir !== null) {
    const ongkir = p.ambil
      ? `Diambil di ${p.ambil}`
      : p.ongkir === 0 ? "Ongkir gratis" : `Ongkir ${formatRupiah(p.ongkir)}`;
    rincian.push(p.dp === null ? ongkir : `${ongkir}, DP ${formatRupiah(p.dp)}`);
  }
  if (p.status === "Ditolak") {
    rincian.push(`Alasan penjual: ${p.alasan}`);
  }

  const dipesan: LangkahTimeline = {
    judul: "Dipesan",
    waktu: tulisWaktu(p.dibuat),
    selesai: true,
  };
  const diantar: LangkahTimeline = {
    judul: p.ambil ? "Diambil" : "Diantar",
    waktu: kirim,
    selesai: false,
  };
  const timeline: LangkahTimeline[] = [dipesan];
  if (p.status === "Menunggu konfirmasi") {
    timeline.push(
      {
        judul: "Menunggu konfirmasi",
        waktu: "Penjual belum menjawab",
        selesai: false,
        aktif: true,
      },
      { judul: "Dibayar", waktu: "Setelah dikonfirmasi", selesai: false },
      diantar,
    );
  } else if (p.status === "Diterima") {
    timeline.push(
      {
        judul: "Diterima penjual",
        waktu:
          p.ongkir === null
            ? "Ongkir belum ditentukan"
            : "Ongkir sudah ditentukan",
        selesai: true,
      },
      {
        judul: "Dibayar",
        waktu: "Pembayaran belum tersedia",
        selesai: false,
        aktif: !p.tahap?.length,
      },
      ...(punyaAcara(p) ? langkahDapur(p, kirim) : [diantar]),
    );
  } else {
    timeline.push({
      judul: "Ditolak penjual",
      waktu: "Pesanan tidak dilanjutkan",
      selesai: true,
    });
  }

  return {
    id: p.id,
    kode: kodePesanan(p),
    toko: idToko,
    judul,
    jenis: punyaAcara(p)
      ? "Katering Acara"
      : "Langganan",
    tanggalKirim: p.tanggal,
    jumlahPorsi: p.paket.reduce((n, i) => n + i.jumlahPorsi, 0),
    totalHarga: totalPesanan(p),
    ...(p.ongkir === null ? { belumOngkir: true as const } : {}),
    statusPembayaran: "Belum dibayar",
    waktu: `${p.ambil ? "Diambil" : "Dikirim"} ${formatTanggal(p.tanggal)} pukul ${p.jam.replace(":", ".")}`,
    rincian,
    timeline,
  };
}

/** Pesanan dari checkout di browser ini, semua toko, yang terbaru lebih dulu. */
export function usePesananToko(): RiwayatPesanan[] {
  const [daftar, setDaftar] = useState<RiwayatPesanan[]>([]);

  useEffect(() => {
    function muat() {
      const semua = daftarToko.flatMap((t) =>
        muatPesanan(t.id).map((p) => ({ toko: t.id, p })),
      );
      semua.sort((a, b) => Date.parse(b.p.dibuat) - Date.parse(a.p.dibuat));
      setDaftar(semua.map(({ toko, p }) => kePesananRiwayat(p, toko)));
    }

    muat();
    // Keputusan pemilik dari tab lain langsung tampil.
    window.addEventListener("storage", muat);
    return () => window.removeEventListener("storage", muat);
  }, []);

  return daftar;
}
