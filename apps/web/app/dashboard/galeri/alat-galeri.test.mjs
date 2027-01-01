// Jalankan: node --test app/dashboard/galeri/alat-galeri.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { geserKotak, kotakAwal, tarikSudut } from "./potong.ts";
import { buatZip, crc32, namaBerkas } from "./zip.ts";

const dekat = (a, b) => {
  for (const k of Object.keys(b)) assert.ok(Math.abs(a[k] - b[k]) < 1e-9, `${k}: ${a[k]} bukan ${b[k]}`);
};

test("kotak awal memakai bagian terbesar di tengah", () => {
  dekat(kotakAwal(1.5, null), { x: 0, y: 0, l: 1, t: 1 });
  dekat(kotakAwal(2, 1), { x: 0.25, y: 0, l: 0.5, t: 1 });
  dekat(kotakAwal(0.5, 1), { x: 0, y: 0.25, l: 1, t: 0.5 });
});

test("kotak tidak keluar dari gambar", () => {
  const k = { x: 0.25, y: 0.25, l: 0.5, t: 0.5 };
  dekat(geserKotak(k, 9, -9), { x: 0.5, y: 0, l: 0.5, t: 0.5 });
  dekat(tarikSudut(k, "kanan bawah", 9, 9, 1, null), { x: 0.25, y: 0.25, l: 0.75, t: 0.75 });
  dekat(tarikSudut(k, "kiri atas", 9, 9, 1, null), { x: 0.67, y: 0.67, l: 0.08, t: 0.08 });
});

test("bentuk terkunci tetap terjaga di semua sudut", () => {
  for (const sudut of ["kiri atas", "kanan atas", "kiri bawah", "kanan bawah"]) {
    for (const d of [-0.9, -0.1, 0.1, 0.9]) {
      const k = tarikSudut(kotakAwal(1.5, 1), sudut, d, 0, 1.5, 1);
      assert.ok(Math.abs((k.l * 1.5) / k.t - 1) < 1e-9);
      assert.ok(k.x >= -1e-9 && k.y >= -1e-9 && k.x + k.l <= 1 + 1e-9 && k.y + k.t <= 1 + 1e-9);
    }
  }
});

test("zip memuat semua berkas dengan nama yang aman dan tidak kembar", async () => {
  assert.equal(crc32(new TextEncoder().encode("123456789")), 0xcbf43926);
  const nama = namaBerkas(["Ayam/Madu", "ayam madu", "..", "Kué"], ["webp", "webp", "png", "jpg"]);
  assert.deepEqual(nama, ["Ayam Madu.webp", "ayam madu 2.webp", "Gambar.png", "Kué.jpg"]);
  const isi = new TextEncoder().encode("halo");
  const data = new DataView(await buatZip(nama.map((n) => ({ nama: n, isi }))).arrayBuffer());
  const akhir = data.byteLength - 22;
  assert.equal(data.getUint32(akhir, true), 0x06054b50);
  assert.equal(data.getUint16(akhir + 10, true), 4);
  const daftar = data.getUint32(akhir + 16, true);
  assert.equal(data.getUint32(daftar, true), 0x02014b50);
  assert.equal(daftar + data.getUint32(akhir + 12, true), akhir);
});
