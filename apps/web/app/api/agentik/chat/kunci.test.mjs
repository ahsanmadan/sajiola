// Jalankan: node --test app/api/agentik/chat/kunci.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
const { ambilBergantian, bacaKunci } = await import("./kunci.ts");

/** Server tiruan: jawaban tiap kunci, dan catatan kunci yang dipakai. */
function tiruan(jawaban, habis = []) {
  const dipakai = [];
  const ambil = async (alamat, isi) => {
    const k = isi.headers.get("authorization").slice(7);
    if (alamat.endsWith("/free-tier")) {
      return Response.json({ exhausted: habis.includes(k), reset_at: new Date(Date.now() + 864e5).toISOString() });
    }
    dipakai.push(k);
    assert.equal(isi.body, "isi");
    const [status, headers] = jawaban[k] ?? [200];
    return new Response("x", { status, headers });
  };
  return { ambil, dipakai };
}
const kirim = (kunci, ambil) => ambilBergantian(kunci, ambil)("https://contoh.test", { method: "POST", body: "isi" });

test("daftar kunci dirapikan", () => {
  assert.deepEqual(bacaKunci(" a, b ,,a"), ["a", "b"]);
  assert.deepEqual(bacaKunci(undefined), []);
});

test("kunci habis dilewati dan diingat", async () => {
  const { ambil, dipakai } = tiruan({ a1: [402], a2: [429, { "retry-after": "86400" }] });
  assert.equal((await kirim(["a1", "a2", "a3"], ambil)).status, 200);
  await kirim(["a1", "a2", "a3"], ambil);
  assert.deepEqual(dipakai, ["a1", "a2", "a3", "a3"]);
});

test("batas per menit dan gangguan server tidak memindah kunci", async () => {
  const { ambil, dipakai } = tiruan({ b1: [429, { "retry-after": "30" }], c1: [500], d1: [429] });
  assert.equal((await kirim(["b1", "b2"], ambil)).status, 429);
  assert.equal((await kirim(["c1", "c2"], ambil)).status, 500);
  assert.equal((await kirim(["d1", "d2"], ambil)).status, 429);
  assert.deepEqual(dipakai, ["b1", "c1", "d1"]);
});

test("429 tanpa keterangan: kuota resmi yang menentukan", async () => {
  const { ambil, dipakai } = tiruan({ f1: [429] }, ["f1"]);
  assert.equal((await kirim(["f1", "f2"], ambil)).status, 200);
  await kirim(["f1", "f2"], ambil);
  assert.deepEqual(dipakai, ["f1", "f2", "f2"]);
});

test("semua habis: kegagalan terakhir diteruskan, lalu tetap dicoba lagi", async () => {
  const { ambil, dipakai } = tiruan({ e1: [401], e2: [402] });
  assert.equal((await kirim(["e1", "e2"], ambil)).status, 402);
  await kirim(["e1", "e2"], ambil);
  assert.deepEqual(dipakai, ["e1", "e2", "e1", "e2"]);
});
