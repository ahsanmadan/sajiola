import assert from "node:assert/strict";
import { test } from "node:test";
import { CADANGAN, jedaNapas, rentangTampak } from "./jendela.ts";

test("hanya baris di sekitar layar yang hidup, berapa pun panjang daftarnya", () => {
  assert.deepEqual(rentangTampak(100, 800, 100, 5000), [0, 7 + CADANGAN]);
  assert.deepEqual(rentangTampak(-10_050, 800, 100, 5000), [100 - CADANGAN, 109 + CADANGAN]);
  // Akhir daftar, daftar di bawah layar, dan daftar yang sudah jauh terlewati.
  assert.deepEqual(rentangTampak(-900, 800, 100, 10), [9 - CADANGAN, 10]);
  assert.deepEqual(rentangTampak(5000, 800, 100, 10), [0, 0]);
  assert.deepEqual(rentangTampak(-9000, 800, 100, 10), [0, 0]);
});

test("hanya perangkat yang kewalahan yang diberi jeda", () => {
  assert.equal(jedaNapas(16), 0);
  assert.equal(jedaNapas(100), 50);
  assert.equal(jedaNapas(3000), 300);
});

test("baris yang terlihat selalu hidup selama digulir", () => {
  const baris = 110;
  for (const jumlah of [1, 7, 40]) {
    for (let atas = 900; atas > -6000; atas -= 130) {
      const [dari, sampai] = rentangTampak(atas, 800, baris, jumlah);
      for (let b = 0; b < jumlah; b += 1) {
        const tepi = atas + b * baris;
        if (tepi < 800 && tepi + baris > 0) assert.ok(b >= dari && b < sampai);
      }
    }
  }
});
