// Jalankan: node --test app/dashboard/galeri/galeri.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  bacaAlbum,
  cariGambar,
  catatPakai,
  gabungGaleri,
  HARI_SAMPAH,
  kelompokTanggal,
  namaAlbumBebas,
  saringGaleri,
  sisaHari,
  tanggalUnggah,
  urutGaleri,
} from "./galeri.ts";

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

const gambar = (src, isi) => ({ src, nama: src, dibuat: 0, salinan: [], album: [], kunci: [src], pakai: [], ...isi });

test("album buatan, tanda sampah, dan versi kecil ikut digabung", () => {
  const [g] = gabungGaleri(
    [
      { ...berkas[0], album: ["#1"], dibuang: 3 },
      { ...berkas[1], album: ["#1", "#2"], kecil: "kecil" },
    ],
    new Map(),
  );
  assert.deepEqual([g.album, g.dibuang, g.kecil], [["#1", "#2"], 3, "kecil"]);
  assert.equal(saringGaleri([g], "#2").length, 1);
  assert.equal(saringGaleri([g], "#3").length, 0);
});

test("urutan dan kelompok tanggal", () => {
  const kini = new Date(2027, 0, 2, 9);
  const hari = (b, t) => new Date(2026, b, t, 23).getTime();
  const isi = [
    gambar("tanpa"),
    gambar("foto 10", { dibuat: hari(11, 3) }),
    gambar("foto 2", { dibuat: kini.getTime() }),
    gambar("foto 1", { dibuat: hari(11, 32) }),
    gambar("lama", { dibuat: hari(11, 1) }),
  ];
  assert.deepEqual(
    kelompokTanggal(urutGaleri(isi, "baru"), kini).map((k) => [k.judul, k.isi.length]),
    [["Hari ini", 1], ["Kemarin", 1], ["Desember 2026", 2], ["Tanpa tanggal", 1]],
  );
  assert.deepEqual(urutGaleri(isi, "lama").map((g) => g.src), ["lama", "foto 10", "foto 1", "foto 2", "tanpa"]);
  assert.deepEqual(urutGaleri(isi, "nama").slice(0, 3).map((g) => g.src), ["foto 1", "foto 2", "foto 10"]);
});

test("sisa hari di tempat sampah", () => {
  const sehari = 86_400_000;
  assert.equal(sisaHari(0, 0), HARI_SAMPAH);
  assert.equal(sisaHari(0, (HARI_SAMPAH - 1) * sehari + 1), 1);
  assert.equal(sisaHari(0, HARI_SAMPAH * sehari), 0);
});

test("daftar album rusak dilewati dan namanya tidak kembar", () => {
  assert.deepEqual(bacaAlbum("{"), []);
  assert.deepEqual(bacaAlbum('{"a":1}'), []);
  const daftar = bacaAlbum('[{"id":"#1","nama":"Acara"},{"id":"2","nama":"x"},null,{"id":"#3","nama":" "}]');
  assert.deepEqual(daftar, [{ id: "#1", nama: "Acara" }]);
  assert.equal(namaAlbumBebas(daftar, "acara"), "acara 2");
  assert.equal(namaAlbumBebas(daftar, "Menu"), "Menu 2");
  assert.equal(namaAlbumBebas(daftar, "  "), "Album baru");
});
