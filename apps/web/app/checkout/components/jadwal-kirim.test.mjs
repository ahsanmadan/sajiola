// Jalankan: node --test app/checkout/components/jadwal-kirim.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { periksaJadwal } from "./jadwal-kirim.ts";

const kini = new Date("2026-12-30T10:00");

test("jadwal yang masih di depan diterima", () => {
  assert.equal(periksaJadwal("2026-12-31", "08:00", kini), null);
  assert.equal(periksaJadwal("2026-12-30", "11:30", kini), null);
});

test("tanggal lampau ditolak", () => {
  assert.match(periksaJadwal("2026-12-29", "17:00", kini), /Tanggal itu sudah lewat/);
});

test("hari ini dengan jam yang sudah lewat ditolak", () => {
  assert.match(periksaJadwal("2026-12-30", "09:30", kini), /Jam kirim itu sudah lewat/);
  assert.match(periksaJadwal("2026-12-30", "10:00", kini), /Jam kirim itu sudah lewat/);
});

test("tanggal kosong atau rusak ditolak", () => {
  for (const tanggal of ["", "besok", "12026-12-31"]) {
    assert.equal(periksaJadwal(tanggal, "08:00", kini), "Pilih tanggal kirim.");
  }
});
