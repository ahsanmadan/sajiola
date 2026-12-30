// Jalankan: node --test app/_pelanggan/akses-toko.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { bacaAkses, bolehMasuk, SANDI_MAKSIMAL } from "./akses-toko.ts";

test("simpanan kosong atau rusak dianggap publik tanpa sandi", () => {
  for (const nilai of [null, undefined, "x", 1, [], {}, { privat: "ya", sandi: 3 }]) {
    assert.deepEqual(bacaAkses(nilai), { privat: false, sandi: "" });
  }
});

test("sandi dirapikan dan dibatasi panjangnya", () => {
  assert.equal(bacaAkses({ privat: true, sandi: "  dapur  " }).sandi, "dapur");
  assert.equal(bacaAkses({ sandi: "a".repeat(200) }).sandi.length, SANDI_MAKSIMAL);
});

test("toko privat hanya terbuka dengan sandi yang tepat", () => {
  const akses = { privat: true, sandi: "dapur" };
  assert.equal(bolehMasuk(akses, "dapur"), true);
  assert.equal(bolehMasuk(akses, " dapur "), true);
  assert.equal(bolehMasuk(akses, "Dapur"), false);
  assert.equal(bolehMasuk(akses, ""), false);
  assert.equal(bolehMasuk({ privat: true, sandi: "" }, ""), false);
  assert.equal(bolehMasuk({ privat: false, sandi: "dapur" }, ""), true);
});
