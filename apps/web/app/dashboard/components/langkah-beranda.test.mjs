// Jalankan: node --test app/dashboard/components/langkah-beranda.test.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

registerHooks({ resolve: (s, k, lanjut) => { try { return lanjut(s, k); } catch (e) { if (s.startsWith(".")) return lanjut(`${s}.ts`, k); throw e; } } });
const { muatDitutup, simpanDitutup, susunLangkah, susunTugas } = await import("./langkah-beranda.ts");

const kosong = {
  adaMenu: false, adaPelanggan: false, kontakLengkap: false, adaArea: false,
  langgananAktif: false, acaraAktif: false, tokoDiatur: false, adaLogo: false,
  adaKapasitas: false, adaKebijakan: false, adaLangganan: false, adaAcara: false,
};
const tidakAda = new Set();

test("usaha baru melihat langkah dasar, bukan yang belum berguna", () => {
  const { tersisa, selesai, semua } = susunLangkah(kosong, tidakAda);
  assert.equal(tersisa[0], "menu");
  assert.equal(semua, 9);
  assert.equal(selesai, 0);
  for (const id of ["langganan", "acara", "laporan"]) assert.ok(!tersisa.includes(id));
});

test("kartu hilang setelah datanya ada dan menyesuaikan layanan", () => {
  const k = { ...kosong, adaMenu: true, langgananAktif: true };
  const h = susunLangkah(k, tidakAda);
  assert.ok(!h.tersisa.includes("menu") && !h.tersisa.includes("layanan"));
  assert.ok(h.tersisa.includes("langganan") && !h.tersisa.includes("acara"));
  assert.deepEqual([h.selesai, h.semua], [2, 10]);
});

test("kartu yang ditutup dipisah dan tidak dihitung selesai", () => {
  const h = susunLangkah(kosong, new Set(["menu", "langganan"]));
  assert.ok(!h.tersisa.includes("menu"));
  assert.deepEqual(h.ditutup, ["menu"]);
  assert.equal(h.selesai, 0);
});

test("laporan muncul setelah ada pesanan tanpa menambah hitungan", () => {
  const semua = Object.fromEntries(Object.keys(kosong).map((k) => [k, true]));
  const h = susunLangkah(semua, tidakAda);
  assert.deepEqual(h.tersisa, ["laporan"]);
  assert.deepEqual([h.selesai, h.semua], [11, 11]);
});

const kini = new Date(2027, 0, 1, 9);
const dataKosong = { batas: [], menu: [], langganan: [] };
const pesanan = (isi) => ({
  id: "a/1", nomor: 1001, awalan: "", dibuat: kini.toISOString(), status: "Diterima",
  tanggal: "2027-01-01", jam: "11:30", ongkir: 0, dp: null, caraBayar: "lunas",
  tahap: [], pemesan: { nama: "Uji" },
  paket: [{ layanan: "Katering Acara", jumlahPorsi: 40 }, { layanan: "Langganan", jumlahPorsi: 5 }],
  ...isi,
});

test("tanpa pesanan tidak ada tugas", () => {
  assert.deepEqual(susunTugas([], dataKosong, kini), []);
});

test("pesanan yang perlu ditinjau, satu langsung dibuka", () => {
  const baru = pesanan({ status: "Menunggu konfirmasi", ongkir: null, tanggal: "2027-01-05" });
  const [satu] = susunTugas([baru], dataKosong, kini);
  assert.equal(satu.judul, "1 pesanan perlu ditinjau");
  assert.equal(satu.href, "/dashboard/pesanan?buka=a%2F1");
  const [dua] = susunTugas([baru, { ...baru, status: "Diterima" }], dataKosong, kini);
  assert.match(dua.keterangan, /^1 menunggu jawaban/);
  assert.match(dua.href, /tampil=Menunggu/);
});

test("acara hari ini dihitung sampai keluar dapur, tanpa porsi langganannya", () => {
  const [t] = susunTugas([pesanan()], dataKosong, kini);
  assert.equal(t.id, "kiriman");
  assert.match(t.keterangan, /^40 porsi disiapkan, paling awal pukul 11\.30/);
  assert.deepEqual(susunTugas([pesanan({ tanggal: "2027-01-02" })], dataKosong, kini), []);
  const tahap = (n) => pesanan({ tahap: Array(n).fill(kini.toISOString()) });
  assert.equal(susunTugas([tahap(2)], dataKosong, kini).length, 1);
  assert.deepEqual(susunTugas([tahap(3)], dataKosong, kini), []);
});

test("kartu yang ditutup tersimpan, isian asing dibuang", () => {
  const isi = new Map();
  globalThis.window = { localStorage: { getItem: (k) => isi.get(k) ?? null, setItem: (k, v) => isi.set(k, v) } };
  assert.equal(simpanDitutup("x", new Set(["menu"])), true);
  assert.deepEqual([...muatDitutup("x")], ["menu"]);
  isi.set("sajiola_beranda_v1:x", '["menu","asing",1]');
  assert.deepEqual([...muatDitutup("x")], ["menu"]);
  isi.set("sajiola_beranda_v1:x", "{rusak");
  assert.equal(muatDitutup("x").size, 0);
  globalThis.window.localStorage.setItem = () => { throw new Error("penuh"); };
  assert.equal(simpanDitutup("x", new Set()), false);
});
