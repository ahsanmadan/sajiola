// Jalankan: node --test app/toko/bagian/kontak-toko.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { nomorWa, tautanEmail, tautanTelepon } from "./kontak-toko.ts";

test("nomor WhatsApp dari berbagai cara menulis", () => {
  for (const teks of ["0812 3456 7890", "+62 812-3456-7890", "81234567890", "62 81234567890"]) {
    assert.equal(nomorWa(teks), "6281234567890", teks);
  }
  for (const salah of ["", "belum ada", "0812", "1".repeat(20)]) {
    assert.equal(nomorWa(salah), null, salah);
  }
});

test("telepon dan email hanya menjadi tautan bila bentuknya benar", () => {
  assert.equal(tautanTelepon("(021) 555-0100"), "tel:0215550100");
  assert.equal(tautanTelepon("hubungi kami"), null);
  assert.equal(tautanEmail("halo@contoh.id"), "mailto:halo@contoh.id");
  for (const salah of ["halo", "a@b", "a@b.id?bcc=x@y.id", "a b@c.id"]) {
    assert.equal(tautanEmail(salah), null, salah);
  }
});
