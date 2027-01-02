// Jalankan: node --test app/_usaha/analitik.test.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

// Berkas _usaha saling mengimpor tanpa akhiran, seperti yang diminta Next.
registerHooks({
  resolve: (alamat, konteks, lanjut) =>
    lanjut(/^\.\/[\w-]+$/.test(alamat) ? `${alamat}.ts` : alamat, konteks),
});
const { hitungAnalitik, jumlahHari, kebutuhanPorsi, periksaRentang, perubahan, porsiMendatang, rentangDari, rentangSebelum } =
  await import("./analitik.ts");
const { belumDibaca, kelompokkan, muatDibaca, potongKelompok, simpanDibaca, susunNotifikasi } =
  await import("./notifikasi.ts");
const { dataContoh } = await import("./contoh.ts");

const kini = new Date("2026-12-31T10:00");
const kosong = { batas: [], menu: [], langganan: [] };
const pesan = (isi = {}) => ({
  id: "p1", nomor: 1001, dibuat: new Date("2026-12-30T09:00").toISOString(), status: "Diterima",
  pemesan: { nama: "Rina", noHp: "0812-1", email: "" }, tujuan: {}, tanggal: "2027-01-01", jam: "11:30",
  catatan: "", caraBayar: null, ongkir: 10_000, dp: null, alasan: "",
  paket: [{ menuId: "m1", nama: "Nasi", layanan: "Katering Acara", hargaPerPorsi: 20_000, jumlahPorsi: 10, catatan: "" }],
  ...isi,
});
const langganan = (isi = {}) => ({
  id: "l1", nomor: 1, dibuat: "2026-12-01T00:00:00.000Z", nomorPesanan: null, pelanggan: { nama: "Budi", noHp: "" },
  tujuan: {}, catatan: "", paket: { menuId: "m1", nama: "Nasi" }, mulai: "2026-12-28", jam: "11:30", jatahAwal: 20,
  tambahan: [], pola: [{ waktu: "2026-12-01T00:00:00.000Z", hari: [0, 1, 2, 3, 4, 5, 6], porsi: 2, jam: "11:30" }],
  khusus: {}, jeda: [], berhenti: null, kirim: {}, ...isi,
});
const kirim = (status, isi = {}) => ({ waktu: "2026-12-29T06:00:00.000Z", status, porsi: 2, terpakai: 2, alasan: "", ...isi });

test("rentang dan periode sebelumnya sama panjang", () => {
  assert.deepEqual(rentangDari("7", kini), { dari: "2026-12-25", sampai: "2026-12-31" });
  assert.deepEqual(rentangDari("bulan-lalu", kini), { dari: "2026-11-01", sampai: "2026-11-30" });
  assert.deepEqual(rentangSebelum({ dari: "2026-12-25", sampai: "2026-12-31" }), { dari: "2026-12-18", sampai: "2026-12-24" });
  assert.equal(jumlahHari(rentangDari("90", kini)), 90);
});

test("rentang sendiri ditolak bila tidak masuk akal", () => {
  assert.equal(periksaRentang({ dari: "2026-12-01", sampai: "2026-12-31" }, kini), null);
  for (const [dari, sampai] of [["", "2026-12-31"], ["2026-12-31", "2026-12-01"], ["2026-12-01", "2027-01-01"], ["2025-01-01", "2026-12-31"], ["2026-02-31", "2026-12-31"]]) {
    assert.ok(periksaRentang({ dari, sampai }, kini), `${dari} ${sampai}`);
  }
});

test("hanya pesanan diterima yang menambah nilai, tiap orang dihitung sekali", () => {
  const hasil = hitungAnalitik(
    [
      pesan(),
      pesan({ id: "p2", dibuat: new Date("2026-12-29T09:00").toISOString(), pemesan: { nama: "Rina P", noHp: "62812 1", email: "" } }),
      pesan({ id: "p3", status: "Menunggu konfirmasi", ongkir: null, pemesan: { nama: "Sari", noHp: "", email: "" } }),
      pesan({ id: "p4", dibuat: new Date("2026-12-20T09:00").toISOString() }),
    ],
    kosong,
    rentangDari("7", kini),
  );
  assert.equal(hasil.metrik.nilai.nilai, 420_000);
  assert.equal(hasil.metrik.nilai.sebelum, 210_000);
  assert.equal(perubahan(hasil.metrik.nilai), 1);
  assert.equal(hasil.metrik.pesanan.nilai, 3);
  assert.equal(hasil.metrik.pelanggan.nilai, 2);
  assert.deepEqual(hasil.metrik.pesanan.seri, [0, 0, 0, 0, 1, 2, 0]);
  assert.equal(hasil.rincian.acara + hasil.rincian.ongkir, hasil.rincian.total);
  assert.deepEqual(hasil.rincian.menunggu, { jumlah: 1, nilai: 200_000 });
  assert.deepEqual(hasil.menu.map((m) => [m.nama, m.porsi, m.pesanan]), [["Nasi", 20, 2]]);
  assert.equal(perubahan({ nilai: 5, sebelum: 0 }), null);
});

test("titik grafik menutup seluruh rentang di semua panjang", () => {
  for (const hari of [1, 7, 31, 32, 90, 182, 183, 366]) {
    const r = { dari: rentangDari("7", kini).dari, sampai: "2026-12-31" };
    r.dari = new Date(Date.parse("2026-12-31T12:00Z") - (hari - 1) * 864e5).toISOString().slice(0, 10);
    const { titik, titikSebelum, metrik } = hitungAnalitik([], kosong, r);
    assert.equal(titik[0].dari, r.dari);
    assert.equal(titik.at(-1).sampai, r.sampai);
    assert.equal(titik.length, metrik.nilai.seri.length);
    assert.equal(titikSebelum.length, metrik.nilai.seriSebelum.length);
    assert.ok(titik.length <= 31);
  }
});

test("kiriman langganan dan alasan gagal", () => {
  const data = { ...kosong, langganan: [langganan({ kirim: { "2026-12-28": kirim("Terkirim"), "2026-12-29": kirim("Gagal", { terpakai: 0, alasan: "Hujan" }), "2026-12-01": kirim("Terkirim") } })] };
  const hasil = hitungAnalitik([], data, rentangDari("7", kini));
  assert.equal(hasil.metrik.porsi.nilai, 2);
  assert.deepEqual(hasil.kiriman, { terkirim: 1, gagal: 1, alasan: [{ teks: "Hujan", jumlah: 1 }] });
});

test("porsi mendatang tidak menghitung paket langganan dua kali", () => {
  const p = pesan({ paket: [...pesan().paket, { ...pesan().paket[0], layanan: "Langganan", jumlahPorsi: 99 }] });
  const besok = porsiMendatang([p, pesan({ status: "Ditolak" })], { ...kosong, langganan: [langganan()] }, kini)[1];
  assert.deepEqual(besok, { tanggal: "2027-01-01", langganan: 2, acara: 10, menu: "Nasi" });
});

test("kebutuhan porsi: digabung per menu, yang sudah dikirim dan menu pengganti dipisah", () => {
  const data = { ...kosong, langganan: [langganan({ kirim: { "2026-12-31": kirim("Terkirim") } })], menu: [{ tanggal: "2027-01-02", menuId: "m1", nama: "Soto" }] };
  const [hariIni, besok, lusa] = kebutuhanPorsi([pesan(), pesan({ status: "Menunggu konfirmasi" })], data, kini);
  assert.deepEqual(hariIni, { tanggal: "2026-12-31", menu: [] });
  assert.deepEqual(besok.menu, [{ menuId: "m1", nama: "Nasi", porsi: 12 }]);
  assert.deepEqual(lusa.menu, [{ menuId: "", nama: "Soto", porsi: 2 }]);
});

test("notifikasi: id tetap, pesanan yang diputuskan dianggap selesai", () => {
  const menunggu = susunNotifikasi([pesan({ status: "Menunggu konfirmasi" })], kosong, kini);
  assert.equal(menunggu[0].aksi, "Tinjau");
  assert.ok(belumDibaca(menunggu[0], new Set()));
  const diterima = susunNotifikasi([pesan()], kosong, kini);
  assert.deepEqual(diterima.map((n) => n.jenis).sort(), ["acara", "pesanan"]);
  const lama = diterima.find((n) => n.jenis === "pesanan");
  assert.deepEqual(lama.id, menunggu[0].id);
  assert.ok(!belumDibaca(lama, new Set()));
});

test("notifikasi: jadwal terkunci, belum ditandai, dan yang lama hilang", () => {
  const data = { ...kosong, langganan: [langganan()] };
  const jenis = susunNotifikasi([pesan({ status: "Ditolak", dibuat: "2026-10-01T00:00:00.000Z" })], data, kini).map((n) => n.id[0]);
  assert.ok(jenis.includes("dapur:2026-12-31") && !jenis.includes("dapur:2027-01-01"));
  assert.ok(jenis.includes("tandai:2026-12-30"));
  assert.ok(!jenis.includes("pesanan:p1"));
});

test("notifikasi sejenis digabung mulai tiga", () => {
  const banyak = (n) => ({ ...kosong, langganan: Array.from({ length: n }, (_, i) => langganan({ id: `l${i}`, pola: [] })) });
  const isi = (n) => kelompokkan(susunNotifikasi([], banyak(n), kini), kini)[0].isi;
  assert.equal(isi(2).length, 2);
  assert.equal(isi(3).length, 1);
  assert.equal(isi(3)[0].id.length, 3);
});

test("potong kelompok: batasnya dihitung lintas kelompok", () => {
  const k = [{ waktu: "Hari ini", isi: [1, 2] }, { waktu: "Kemarin", isi: [3, 4, 5] }];
  assert.deepEqual(potongKelompok(k, 3), [k[0], { waktu: "Kemarin", isi: [3] }]);
  assert.deepEqual(potongKelompok(k, 2), [k[0]]);
  assert.deepEqual(potongKelompok(k, 50), k);
});

test("tanda dibaca tersimpan, id lama dibuang, simpanan rusak aman", () => {
  const isi = new Map();
  globalThis.window = { localStorage: { getItem: (k) => isi.get(k) ?? null, setItem: (k, v) => isi.set(k, v) } };
  const ada = susunNotifikasi([pesan()], kosong, kini);
  assert.ok(simpanDibaca("u", new Set(["acara:p1", "sudah-tiada"]), ada));
  assert.deepEqual([...muatDibaca("u")], ["acara:p1"]);
  isi.set("sajiola_notifikasi_v1:u", "{rusak");
  assert.equal(muatDibaca("u").size, 0);
});

test("data contoh lengkap dan tidak berubah tiap dibuka", () => {
  const a = dataContoh(kini);
  assert.deepEqual(a, dataContoh(kini));
  const hasil = hitungAnalitik(a.pesanan, a.data, rentangDari("30", kini));
  assert.ok(hasil.metrik.nilai.nilai > 0 && hasil.metrik.nilai.sebelum > 0 && hasil.kiriman.gagal > 0);
  assert.ok(a.pesanan.every((p) => !Number.isNaN(Date.parse(p.dibuat)) && Date.parse(p.dibuat) <= kini.getTime()));
});
