import assert from "node:assert/strict";
import test from "node:test";
import { bacaJam, geserBulan, jepitTanggal, kisiBulan } from "./waktu.ts";

test("bacaJam menerima cara tulis yang umum", () => {
  for (const [teks, hasil] of [
    ["8", "08:00"], ["08:30", "08:30"], ["8.30", "08:30"], ["830", "08:30"],
    ["1130", "11:30"], [" 23:59 ", "23:59"], ["0", "00:00"],
  ]) assert.equal(bacaJam(teks), hasil, teks);
});

test("bacaJam menolak jam yang tidak ada", () => {
  for (const teks of ["", "24:00", "12:60", "1:5", "abc", "12345", "-1"]) assert.equal(bacaJam(teks), null, teks);
});

test("kisiBulan mulai Senin dan memuat seluruh bulan", () => {
  const des = kisiBulan("2026-12-31");
  assert.equal(des[0], "2026-11-30");
  assert.equal(des.at(-1), "2027-01-03");
  assert.equal(des.length % 7, 0);
  assert.equal(kisiBulan("2027-02-10").length, 28);
  assert.equal(kisiBulan("2027-02-10")[0], "2027-02-01");
});

test("geserBulan menahan di akhir bulan dan melewati tahun", () => {
  assert.equal(geserBulan("2027-01-31", 1), "2027-02-28");
  assert.equal(geserBulan("2028-01-31", 1), "2028-02-29");
  assert.equal(geserBulan("2026-12-15", 1), "2027-01-15");
  assert.equal(geserBulan("2027-01-15", -1), "2026-12-15");
});

test("jepitTanggal menghormati batas", () => {
  assert.equal(jepitTanggal("2027-01-01", "2027-01-05"), "2027-01-05");
  assert.equal(jepitTanggal("2027-02-01", undefined, "2027-01-05"), "2027-01-05");
  assert.equal(jepitTanggal("2027-01-03", "2027-01-01", "2027-01-05"), "2027-01-03");
});
