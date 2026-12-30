// Jalankan: node --test app/_usaha/preferensi-toko.test.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

registerHooks({ resolve: (s, k, lanjut) => { try { return lanjut(s, k); } catch (e) { if (s.startsWith(".")) return lanjut(`${s}.ts`, k); throw e; } } });
const { bacaPreferensi, batasPreferensi, hariIni, sedangTutup } = await import(
  "./preferensi-toko.ts"
);

test("isian asing dan rusak kembali ke bawaan", () => {
  const kosong = bacaPreferensi(null);
  assert.equal(kosong.tutup, false);
  for (const rusak of [1, "x", [], { tutup: "ya", bukaLagi: "2026-02-31", gambarBagikan: "javascript:1" }]) {
    assert.deepEqual(bacaPreferensi(rusak), kosong);
  }
  assert.equal(
    bacaPreferensi({ judulBagikan: "x".repeat(999) }).judulBagikan.length,
    batasPreferensi.judulBagikan,
  );
  const sah = { ...kosong, tutup: true, bukaLagi: "2027-01-02", pesanTutup: "Libur" };
  assert.deepEqual(bacaPreferensi(JSON.parse(JSON.stringify(sah))), sah);
});

test("toko buka lagi sendiri pada tanggalnya", () => {
  const p = { tutup: true, bukaLagi: "2027-01-02" };
  assert.equal(sedangTutup(p, "2027-01-01"), true);
  assert.equal(sedangTutup(p, "2027-01-02"), false);
  assert.equal(sedangTutup({ tutup: true, bukaLagi: "" }, "2099-01-01"), true);
  assert.equal(sedangTutup({ tutup: false, bukaLagi: "2027-01-02" }, "2026-01-01"), false);
  assert.equal(hariIni(new Date(2026, 11, 30, 23, 59)), "2026-12-30");
});
