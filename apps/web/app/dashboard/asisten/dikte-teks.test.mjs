// Jalankan: node --test app/dashboard/asisten/dikte-teks.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
const { galatDikte, sambungDikte } = await import("./dikte-teks.ts");

test("ucapan menyambung tulisan tanpa menimpanya", () => {
  assert.equal(sambungDikte("", " besok  masak apa "), "Besok masak apa");
  assert.equal(sambungDikte("Buat menu baru: ", "nasi kuning"), "Buat menu baru: nasi kuning");
  assert.equal(sambungDikte("Tambahkan", "area kirim"), "Tambahkan area kirim");
  assert.equal(sambungDikte("Tetap", "  "), "Tetap");
});

test("dihentikan sendiri tidak dianggap galat, sisanya punya penjelasan", () => {
  assert.equal(galatDikte("aborted"), null);
  assert.match(galatDikte("not-allowed"), /Izin mikrofon/);
  assert.match(galatDikte("kode-baru"), /Ketik dulu/);
});
