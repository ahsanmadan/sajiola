// Jalankan: node --test app/dashboard/langganan/baru/pelanggan-sama.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { cocokDicari, namaSama, orangSama } from "./pelanggan-sama.ts";

const siti = { firstName: "Bu", lastName: "Siti", phone: "0812-3456-7890" };

test("nama sama mengabaikan besar kecil huruf dan spasi ganda", () => {
  assert.ok(namaSama(siti, "  bu   SITI "));
  assert.ok(namaSama({ ...siti, firstName: "Bu  Siti", lastName: "" }, "Bu Siti"));
  assert.ok(!namaSama(siti, "Bu Sit"));
});

test("orang sama bila nama dan nomornya sama, apa pun cara menulis nomornya", () => {
  for (const hp of ["081234567890", "+62 812 3456 7890", "62812-3456-7890", "(0812) 3456.7890"]) {
    assert.ok(orangSama(siti, "bu siti", hp), hp);
  }
  assert.ok(!orangSama(siti, "Bu Siti", "081234567891"));
  assert.ok(!orangSama(siti, "Bu Sita", "081234567890"));
});

test("nomor kosong tidak pernah dianggap orang sama", () => {
  assert.ok(!orangSama({ ...siti, phone: "" }, "Bu Siti", ""));
  assert.ok(!orangSama(siti, "Bu Siti", ""));
  assert.ok(!orangSama({ ...siti, phone: "" }, "Bu Siti", "081234567890"));
});

test("pencarian lewat nama dan nomor HP", () => {
  for (const cari of ["sit", "BU  si", "0812", "+62 812", "3456 7890", "567"]) {
    assert.ok(cocokDicari(siti, cari), cari);
  }
  for (const cari of ["rina", "0899", "siti 0812"]) assert.ok(!cocokDicari(siti, cari), cari);
  assert.ok(!cocokDicari({ ...siti, phone: "" }, "0"));
});
