// Jalankan: node --test app/dashboard/asisten/maskot-gerak.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";

const { langkahPegas, pencatatElus, regangan } = await import("./maskot-gerak.ts");

test("pegas melewati tujuan dulu, lalu tenang tepat di tujuan", () => {
  const s = { p: 0, v: 0, t: 10, k: 330, c: 10 };
  let puncak = 0;
  for (let i = 0; i < 360; i++) {
    langkahPegas(s, 1 / 120);
    puncak = Math.max(puncak, s.p);
  }
  assert.ok(puncak > 11 && puncak < 20, String(puncak));
  assert.ok(Math.abs(s.p - 10) < 0.01);
});

test("tarikan meregang searah kursor dan nol saat tidak ditarik", () => {
  assert.deepEqual(regangan(50, 0, 0.3), { lurus: 0.3, miring: 0 });
  assert.equal(regangan(0, -50, 0.3).lurus, -0.3);
  assert.ok(regangan(40, 40, 0.3).miring > 0.29);
  assert.deepEqual(regangan(0, 0, 0), { lurus: 0, miring: 0 });
});

test("elusan butuh tiga kali bolak-balik yang cepat", () => {
  const lurus = pencatatElus(6);
  assert.ok(![0, 50, 100, 150].some((w) => lurus(10, w)));
  const bolak = pencatatElus(6);
  assert.deepEqual([10, -10, 10, -10].map((dx, i) => bolak(dx, i * 100)), [false, false, false, true]);
  const pelan = pencatatElus(6);
  assert.ok(![10, -10, 10, -10].some((dx, i) => pelan(dx, i * 600)));
});
