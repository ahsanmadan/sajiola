// Jalankan: node --test app/_pelanggan/warna.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { kontras, paletWarna, turunkanWarna } from "./warna.ts";

function pastikanTerbaca(warna) {
  const t = turunkanWarna(warna);
  const pesan = JSON.stringify(warna);
  for (const latar of [
    "langganan",
    "langganan-muda",
    "acara",
    "acara-muda",
    "samar",
  ]) {
    assert.ok(kontras(t.tinta, t[latar]) >= 4.5, `${latar} ${pesan}`);
  }
  assert.ok(kontras(t.tinta, "#ffffff") >= 7, pesan);
  assert.ok(kontras(t["tinta-muda"], "#ffffff") >= 4.5, pesan);
  assert.ok(kontras(t.sekunder, "#ffffff") >= 4.5, pesan);
  assert.ok(kontras(t.sekunder, t.samar) >= 4.5, pesan);
  assert.ok(kontras(t.garis, "#ffffff") >= 3, pesan);
}

test("tulisan terbaca untuk pilihan warna apa pun", () => {
  const nada = ["00", "55", "aa", "ff"];
  const semua = nada.flatMap((r) =>
    nada.flatMap((g) => nada.map((b) => `#${r}${g}${b}`)),
  );
  for (const gelap of semua) {
    for (const lain of semua) {
      pastikanTerbaca({ gelap, langganan: lain, acara: lain });
    }
  }
});

test("palet siap pakai tampil persis seperti yang dipilih", () => {
  for (const { nama, warna } of paletWarna) {
    const t = turunkanWarna(warna);
    assert.deepEqual(
      [t.tinta, t.langganan, t.acara],
      [warna.gelap, warna.langganan, warna.acara],
      nama,
    );
  }
});
