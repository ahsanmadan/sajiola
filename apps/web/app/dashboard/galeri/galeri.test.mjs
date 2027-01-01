// Jalankan: node --test app/dashboard/galeri/galeri.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { cariGambar, catatPakai, gabungGaleri, saringGaleri, tanggalUnggah } from "./galeri.ts";

const pakai = () => {
  const daftar = new Map();
  catatPakai(daftar, "data:image/a", { tempat: "Menu", nama: "Nasi Box" });
  catatPakai(daftar, "data:image/a", { tempat: "Menu", nama: "Nasi Box" });
  catatPakai(daftar, "idb:a", { tempat: "Toko online", nama: "Spanduk" });
  catatPakai(daftar, "idb:lama", { tempat: "Merek", nama: "Logo usaha" });
  return daftar;
};
const berkas = [
  { src: "idb:a", salinan: ["data:image/a"], nama: "Ayam", dibuat: 5, kunci: "k1" },
  { src: "data:image/a", nama: "Ayam lagi", dibuat: 9, kunci: "k2" },
  { src: "idb:b", nama: "Sambal", dibuat: 7, kunci: "k3" },
];

test("gambar yang sama muncul sekali dengan semua tempat pemakaiannya", () => {
  const hasil = gabungGaleri(berkas, pakai());
  assert.deepEqual(hasil.map((g) => g.src), ["idb:b", "idb:a", "idb:lama"]);
  const [, ayam, logo] = hasil;
  assert.deepEqual(ayam.kunci, ["k1", "k2"]);
  assert.deepEqual(ayam.pakai.map((p) => p.nama).sort(), ["Nasi Box", "Spanduk"]);
  assert.deepEqual([logo.nama, logo.kunci], ["Logo usaha", []]);
});

test("album dan pencarian menyaring menurut tempat dipakai", () => {
  const semua = gabungGaleri(berkas, pakai());
  const s = (album, cari) => saringGaleri(semua, album, cari).map((g) => g.src).join();
  assert.equal(s("Menu"), "idb:a");
  assert.equal(s("Toko online"), "idb:a");
  assert.equal(s("Merek"), "idb:lama");
  assert.equal(s("Belum dipakai"), "idb:b");
  assert.equal(s("Semua", "BOX nasi"), "idb:a");
  assert.equal(s("Semua", "rendang"), "");
});

test("gambar bawaan tema tidak dianggap unggahan", () => {
  const data = { kepala: { atur: { logo: "idb:x" } }, bagian: [{ atur: { foto: "/assets/toko/a.webp" }, blok: [{ atur: { foto: "data:image/webp;base64,AA" } }] }, null] };
  assert.deepEqual(cariGambar(data), ["idb:x", "data:image/webp;base64,AA"]);
});

test("tanggal unggah memakai hari kalender, bukan 24 jam", () => {
  const kini = new Date(2027, 0, 2, 0, 30);
  assert.equal(tanggalUnggah(new Date(2027, 0, 2, 0, 1).getTime(), kini), "hari ini");
  assert.equal(tanggalUnggah(new Date(2027, 0, 1, 23, 50).getTime(), kini), "kemarin");
  assert.equal(tanggalUnggah(new Date(2026, 11, 28, 9).getTime(), kini), "28 Desember 2026");
});
