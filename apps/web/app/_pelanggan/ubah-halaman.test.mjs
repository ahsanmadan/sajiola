// Jalankan: node --test app/_pelanggan/ubah-halaman.test.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

registerHooks({
  resolve: (s, k, lanjut) => {
    try {
      return lanjut(s, k);
    } catch (e) {
      if (s.startsWith(".")) return lanjut(`${s}.ts`, k);
      throw e;
    }
  },
});
const { bacaHalaman } = await import("./halaman.ts");
const { halamanDariTema } = await import("./tema-awal.ts");
const { riwayat, riwayatBaru } = await import("./riwayat.ts");
const u = await import("./ubah-halaman.ts");

const awal = halamanDariTema("spanduk", {
  nama: "Toko Contoh",
  judul: "Masakan rumah",
});
const jenis = (h) => h.bagian.map((b) => b.jenis);
const pertama = (h, j) => h.bagian.find((b) => b.jenis === j);
const sah = (h) =>
  assert.deepEqual(bacaHalaman(JSON.parse(JSON.stringify(h))), h);

test("bagian wajib tidak bisa dihapus atau disembunyikan", () => {
  for (const id of ["kepala", pertama(awal, "menu").id]) {
    assert.equal(u.hapus(awal, id), awal);
    assert.equal(u.sembunyikan(awal, id), awal);
  }
  assert.equal(u.hapus(awal, "pengumuman"), awal);
});

test("tambah bagian ditaruh di bawah pilihan dan berhenti di batasnya", () => {
  let h = awal;
  const asal = h.bagian[0].id;
  h = u.tambahBagian(h, "foto", asal).halaman;
  assert.equal(h.bagian[1].jenis, "foto");
  sah(h);
  while (u.tambahBagian(h, "foto", null)) {
    h = u.tambahBagian(h, "foto", null).halaman;
  }
  assert.equal(jenis(h).filter((j) => j === "foto").length, 5);
  assert.equal(u.tambahBagian(h, "menu", null), null);
  sah(h);
});

test("menggandakan memberi id baru untuk bagian dan semua bloknya", () => {
  const { halaman, id } = u.tambahBagian(awal, "foto", null);
  const salinan = u.gandakan(halaman, id);
  const ids = salinan.halaman.bagian.flatMap((b) => [
    b.id,
    ...b.blok.map((k) => k.id),
  ]);
  assert.equal(new Set(ids).size, ids.length);
  sah(salinan.halaman);
  assert.equal(u.gandakan(awal, pertama(awal, "menu").id), null);
});

test("isian hanya mengubah sasarannya dan tidak menyentuh halaman lama", () => {
  const spanduk = pertama(awal, "spanduk");
  const salinan = structuredClone(awal);
  const h = u.isi(awal, spanduk.blok[0].id, { teks: "Baru" });
  assert.equal(pertama(h, "spanduk").blok[0].atur.teks, "Baru");
  assert.deepEqual(awal, salinan);
  assert.equal(u.isi(awal, "tidak-ada", { teks: "x" }), awal);
});

test("geser berhenti di ujung dan urutan yang tidak lengkap diabaikan", () => {
  const ids = awal.bagian.map((b) => b.id);
  assert.equal(u.geser(awal, ids[0], -1), awal);
  assert.equal(u.geser(awal, ids.at(-1), 1), awal);
  assert.equal(u.geser(awal, "kepala", 1), awal);
  assert.deepEqual(
    u.geser(awal, ids[0], 1).bagian.map((b) => b.id).slice(0, 2),
    [ids[1], ids[0]],
  );
  assert.deepEqual(u.urutkan(awal, ids.slice(1)).bagian, awal.bagian);
});

test("ketikan beruntun menjadi satu langkah urungkan", () => {
  let r = riwayatBaru("");
  for (const [n, isi] of ["a", "ab", "abc"].entries()) {
    r = riwayat(r, { jenis: "ubah", isi, kunci: "judul", waktu: 1000 + n * 200 });
  }
  r = riwayat(r, { jenis: "ubah", isi: "abc!", kunci: "judul", waktu: 9000 });
  r = riwayat(r, { jenis: "urungkan" });
  assert.equal(r.kini, "abc");
  r = riwayat(r, { jenis: "urungkan" });
  assert.equal(r.kini, "");
  assert.equal(riwayat(r, { jenis: "urungkan" }), r);
  r = riwayat(r, { jenis: "ulangi" });
  assert.equal(r.kini, "abc");
});

test("perubahan baru menghapus langkah ulangi, dan riwayat dibatasi 50", () => {
  let r = riwayatBaru(0);
  for (let n = 1; n <= 60; n++) r = riwayat(r, { jenis: "ubah", isi: n, waktu: n });
  assert.equal(r.lalu.length, 50);
  r = riwayat(r, { jenis: "urungkan" });
  r = riwayat(r, { jenis: "ubah", isi: 99, waktu: 99 });
  assert.equal(riwayat(r, { jenis: "ulangi" }).kini, 99);
});

test("dua geseran terpisah menjadi dua langkah", () => {
  let r = riwayatBaru("a");
  r = riwayat(r, { jenis: "ubah", isi: "b", kunci: "geser", waktu: 1 });
  r = riwayat(r, { jenis: "putus" });
  r = riwayat(r, { jenis: "ubah", isi: "c", kunci: "geser", waktu: 2 });
  assert.equal(riwayat(r, { jenis: "urungkan" }).kini, "b");
});
