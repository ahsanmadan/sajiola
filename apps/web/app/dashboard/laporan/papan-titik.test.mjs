// Jalankan: node --test app/dashboard/laporan/papan-titik.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";

const { kisi, papanTitik } = await import("./papan-titik.ts");
const jumlah = (jalur) => jalur.split("M").length - 1;
const papan = (isi) => papanTitik({ seri: [0, 1, 0], lalu: [0, 0, 1], lebar: 390, tinggi: 260, sorot: null, ...isi });

test("tiap hari tepat di satu kolom dan kisinya memenuhi lebar", () => {
  for (const hari of [1, 2, 7, 30, 31]) {
    for (const lebar of [300, 768, 1400]) {
      const { kolom, sela, petak } = kisi(lebar, hari);
      assert.equal(kolom, Math.max(1, hari - 1) * sela + 1);
      assert.ok(Math.abs(kolom * petak - lebar) < 0.001);
    }
  }
});

test("jumlah titik tetap, hanya warnanya yang berganti", () => {
  const total = (p) => Object.values(p).reduce((n, j) => n + jumlah(j), 0);
  assert.equal(total(papan()), total(papan({ nyala: 0 })));
  const mati = papan({ nyala: 0 });
  assert.equal(mati.kini + mati.lalu + mati.sorot, "");
});

test("sorot mengambil titik hari itu, nilai kecil tetap terlihat, nol tetap kosong", () => {
  assert.ok(jumlah(papan({ sorot: 1 }).sorot) > 0);
  assert.equal(papan({ sorot: 0 }).sorot, "");
  assert.equal(jumlah(papan({ seri: [0, 0.001, 0], lalu: [0, 0, 0] }).kini), 1);
  const nol = papan({ seri: [0, 0, 0], lalu: [0, 0, 0], sorot: 1 });
  assert.equal(nol.kini + nol.lalu + nol.sorot, "");
});

test("satu hari saja memenuhi papan", () => {
  const p = papan({ seri: [1], lalu: [0.5], sorot: 0 });
  assert.equal(p.kini, "");
  assert.equal(p.kosong, "");
});
