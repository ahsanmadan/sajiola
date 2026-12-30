// Jalankan: node --test app/_pelanggan/halaman-lain.test.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { beforeEach, test } from "node:test";

registerHooks({ resolve: (s, k, lanjut) => { try { return lanjut(s, k); } catch (e) { if (s.startsWith(".")) return lanjut(`${s}.ts`, k); throw e; } } });
const {
  alamatBebas,
  buatHalamanLain,
  duplikatHalamanLain,
  HALAMAN_MAKSIMAL,
  halamanTampil,
  hapusHalamanLain,
  kunciHalamanLain,
  muatHalamanLain,
  periksaAlamat,
  pulihkanHalamanLain,
  statusHalaman,
  susunHalaman,
  templatHalaman,
  ubahHalamanLain,
} = await import("./halaman-lain.ts");
const { bacaHalaman, bisaTambah, periksaHalaman } = await import("./halaman.ts");

const U = "usaha-uji";
let isi;
let penuh;
beforeEach(() => {
  isi = new Map();
  penuh = false;
  globalThis.window = {
    localStorage: {
      getItem: (k) => isi.get(k) ?? null,
      setItem: (k, v) => {
        if (penuh) throw new Error("penuh");
        isi.set(k, v);
      },
    },
  };
});

const beranda = bacaHalaman({ versi: 1, kepala: { id: "kepala", atur: { nama: "Toko" } } });

test("halaman tambahan tidak dipaksa berisi menu dan menolak bagian beranda", () => {
  const h = susunHalaman(beranda, []);
  assert.deepEqual(bacaHalaman(JSON.parse(JSON.stringify(h))), h);
  for (const jenis of ["menu", "layanan", "kategori"]) {
    assert.equal(bisaTambah(h, jenis), false, jenis);
    const dipaksa = bacaHalaman({ ...h, bagian: [{ id: "x", jenis }] });
    assert.deepEqual(dipaksa.bagian, [], jenis);
  }
  assert.equal(bisaTambah(h, "tulisan"), true);
});

test("setiap templat bertahan utuh lewat simpanan dan ditahan sebelum diisi", () => {
  for (const t of templatHalaman) {
    const baru = buatHalamanLain(U, t.id);
    assert.ok(baru, t.id);
    assert.deepEqual(muatHalamanLain(U).at(-1), baru, t.id);
    assert.equal(statusHalaman(baru), "Draf");
    const temuan = periksaHalaman(susunHalaman(beranda, baru.draf));
    assert.ok(temuan.length > 0, t.id);
  }
});

test("halaman baru tampil hanya setelah diterbitkan dan tidak disembunyikan", () => {
  const { id, draf } = buatHalamanLain(U, "kebijakan");
  assert.deepEqual(halamanTampil(muatHalamanLain(U)), []);
  assert.ok(ubahHalamanLain(U, [id], { draf: null, terbit: draf }));
  assert.equal(halamanTampil(muatHalamanLain(U)).length, 1);
  assert.ok(ubahHalamanLain(U, [id], { terlihat: false }));
  assert.equal(statusHalaman(muatHalamanLain(U)[0]), "Tersembunyi");
  assert.deepEqual(halamanTampil(muatHalamanLain(U)), []);
});

test("alamat selalu rapi dan tidak bentrok", () => {
  const a = buatHalamanLain(U, "kontak");
  const b = buatHalamanLain(U, "kontak");
  assert.deepEqual([a.slug, b.slug], ["kontak", "kontak-2"]);
  assert.equal(alamatBebas("!!!", []), "halaman");
  assert.equal(periksaAlamat(alamatBebas("x".repeat(90), []), []), null);
  for (const salah of ["", "Ada Spasi", "../masuk", "a/b", "x".repeat(61)]) {
    assert.ok(periksaAlamat(salah, []), salah);
  }
  assert.equal(ubahHalamanLain(U, [b.id], { slug: "kontak" }), false);
  assert.ok(ubahHalamanLain(U, [b.id], { slug: "alamat-kami" }));
  assert.equal(ubahHalamanLain(U, ["tidak-ada"], { judul: "x" }), false);
});

test("hapus bisa diurungkan, juga bila alamatnya sudah dipakai lagi", () => {
  const a = buatHalamanLain(U, "kontak");
  const dihapus = hapusHalamanLain(U, [a.id]);
  assert.deepEqual(dihapus, [a]);
  buatHalamanLain(U, "kontak");
  assert.ok(pulihkanHalamanLain(U, dihapus));
  assert.ok(pulihkanHalamanLain(U, dihapus));
  assert.deepEqual(muatHalamanLain(U).map((h) => h.slug), ["kontak", "kontak-2"]);
});

test("salinan berupa draf dari isi terakhir", () => {
  const a = buatHalamanLain(U, "kebijakan");
  ubahHalamanLain(U, [a.id], { draf: null, terbit: a.draf });
  const b = duplikatHalamanLain(U, a.id);
  assert.equal(statusHalaman(b), "Draf");
  assert.deepEqual(b.draf, a.draf);
  assert.notEqual(b.slug, a.slug);
});

test("simpanan rusak, penuh, dan batas jumlah", () => {
  const kunci = kunciHalamanLain(U);
  for (const rusak of ["{", "null", "{}", '[null,1,{"id":"a"},{"id":"b","slug":"../x"}]']) {
    isi.set(kunci, rusak);
    assert.deepEqual(muatHalamanLain(U), [], rusak);
  }
  isi.clear();
  const a = buatHalamanLain(U, "kosong");
  penuh = true;
  assert.equal(buatHalamanLain(U, "kosong"), null);
  assert.equal(hapusHalamanLain(U, [a.id]), null);
  assert.equal(ubahHalamanLain(U, [a.id], { judul: "x" }), false);
  penuh = false;
  for (let n = 1; n < HALAMAN_MAKSIMAL; n++) assert.ok(buatHalamanLain(U, "kosong"));
  assert.equal(buatHalamanLain(U, "kosong"), null);
  assert.equal(duplikatHalamanLain(U, a.id), null);
});
