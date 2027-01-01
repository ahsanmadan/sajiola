// Data contoh untuk melihat Analitik sebelum ada pesanan. Hanya dibuat di memori,
// tidak pernah disimpan, dan halaman yang memakainya wajib menulis "data contoh".
import {
  geserTanggal,
  tanggalIso,
  type CatatanKirim,
  type DataLangganan,
  type Langganan,
} from "./langganan";
import type { PaketPesanan, Pesanan } from "./pesanan";

const menu = [
  ["Nasi ayam bakar", 28_000],
  ["Nasi rendang sapi", 38_000],
  ["Gado-gado telur", 22_000],
  ["Nasi ikan asam manis", 32_000],
  ["Tumpeng mini", 45_000],
  ["Snack box tiga isi", 15_000],
  ["Sup ayam jagung", 24_000],
] as const;
/** Foto menu contoh. Sup ayam jagung sengaja tanpa foto, seperti menu yang belum difoto. */
export const fotoContoh = (nama: string) =>
  nama === "Sup ayam jagung"
    ? undefined
    : `/assets/menu-contoh/${nama.toLowerCase().replaceAll(" ", "-")}.webp`;
const pemesan = [
  "Kantor Contoh A", "Kantor Contoh B", "Arisan Contoh", "Keluarga Contoh",
  "Sekolah Contoh", "Pelanggan Contoh 1", "Pelanggan Contoh 2",
  "Pelanggan Contoh 3", "Pelanggan Contoh 4", "Pelanggan Contoh 5",
  "Pelanggan Contoh 6", "Pelanggan Contoh 7",
];

export function dataContoh(kini: Date): {
  pesanan: Pesanan[];
  data: DataLangganan;
} {
  // Pengacak bibit tetap, supaya angkanya sama setiap dibuka.
  let bibit = 20_261;
  const acak = () => {
    bibit = (bibit * 48_271) % 2_147_483_647;
    return bibit / 2_147_483_647;
  };
  const pilih = <T,>(daftar: readonly T[]) =>
    // Dikuadratkan supaya yang di depan lebih sering terpilih.
    daftar[Math.floor(acak() ** 2 * daftar.length)]!;
  const hariIni = tanggalIso(kini);
  const paket = (acara: boolean): PaketPesanan => {
    const [nama, harga] = pilih(menu);
    return {
      menuId: nama,
      nama,
      layanan: acara ? "Katering Acara" : "Langganan",
      hargaPerPorsi: harga,
      jumlahPorsi: acara ? 20 + Math.floor(acak() * 12) * 5 : 10 + Math.floor(acak() * 3) * 10,
      catatan: "",
    };
  };

  const pesanan: Pesanan[] = [];
  for (let mundur = 200; mundur >= 0; mundur--) {
    const tanggal = geserTanggal(hariIni, -mundur);
    const hari = new Date(`${tanggal}T12:00`).getDay();
    const ramai = (hari === 0 || hari === 6 ? 1.2 : 2.4) + (200 - mundur) / 90;
    for (let n = Math.floor(acak() * ramai + 0.45); n > 0; n--) {
      const acara = acak() > 0.6;
      const nama = pilih(pemesan);
      const nomor = 1001 + pesanan.length;
      const dibuat = new Date(`${tanggal}T${8 + Math.floor(acak() * 9)}`.replace(/T(\d)$/, "T0$1") + ":20");
      const undi = acak();
      const status =
        mundur < 2 ? "Menunggu konfirmasi" : undi > 0.93 ? "Ditolak" : "Diterima";
      pesanan.push({
        id: `contoh-${nomor}`,
        nomor,
        dibuat: new Date(Math.min(dibuat.getTime(), kini.getTime() - n * 1_500_000)).toISOString(),
        status,
        pemesan: { nama, noHp: "", email: "" },
        tujuan: { penerima: nama, noHp: "", alamatLengkap: "Alamat contoh", patokan: "", latitude: "", longitude: "" },
        tanggal: geserTanggal(tanggal, 2 + Math.floor(acak() * 6)),
        jam: "11:30",
        catatan: "",
        caraBayar: acara ? "lunas" : null,
        paket: [paket(acara), ...(acak() > 0.75 ? [paket(acara)] : [])],
        ongkir: status === "Diterima" ? 10_000 + Math.floor(acak() * 4) * 5_000 : null,
        dp: null,
        alasan: status === "Ditolak" ? "Jadwal penuh" : "",
      });
    }
  }

  const alasan = ["Penerima tidak di tempat", "Alamat tidak ditemukan", "Motor kurir mogok"];
  const langganan = Array.from({ length: 16 }, (_, i): Langganan => {
    const lama = 25 + i * 9;
    const mulai = geserTanggal(hariIni, -lama);
    const hari = i % 3 === 0 ? [1, 3, 5] : [1, 2, 3, 4, 5];
    const porsi = 1 + (i % 4);
    const dibuat = `${geserTanggal(mulai, -3)}T03:00:00.000Z`;
    const belumDiatur = i === 0;
    const kirim: Record<string, CatatanKirim> = {};
    for (let t = mulai; t < hariIni && !belumDiatur; t = geserTanggal(t, 1)) {
      if (!hari.includes(new Date(`${t}T12:00`).getDay())) continue;
      if (t === geserTanggal(hariIni, -1) && i % 5 === 1) continue;
      const gagal = acak() > 0.965;
      kirim[t] = {
        waktu: new Date(`${t}T13:00`).toISOString(),
        status: gagal ? "Gagal" : "Terkirim",
        porsi,
        terpakai: gagal ? 0 : porsi,
        alasan: gagal ? pilih(alasan) : "",
      };
    }
    const terpakai = Object.values(kirim).reduce((n, k) => n + k.terpakai, 0);
    const nama = menu[i % 4]![0];
    return {
      id: `contoh-${i}`,
      nomor: i + 1,
      dibuat,
      nomorPesanan: null,
      pelanggan: { nama: `Pelanggan Contoh ${i + 1}`, noHp: "" },
      tujuan: { penerima: "", noHp: "", alamatLengkap: "Alamat contoh", patokan: "" },
      catatan: "",
      paket: { menuId: nama, nama },
      mulai,
      jam: "11:30",
      jatahAwal: terpakai + (i % 6 === 2 ? porsi : 40),
      tambahan: [],
      pola: belumDiatur ? [] : [{ waktu: dibuat, hari, porsi, jam: "11:30" }],
      khusus: {},
      jeda: [],
      berhenti: null,
      kirim,
    };
  });
  return {
    pesanan: pesanan.reverse(),
    data: { batas: [], menu: [], langganan },
  };
}
