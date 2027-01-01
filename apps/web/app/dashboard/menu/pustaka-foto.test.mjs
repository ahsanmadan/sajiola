// Jalankan: node --test app/dashboard/menu/pustaka-foto.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { gabungFoto, saringFoto } from "./pustaka-foto.ts";

const menu = (name, src, lain = []) => ({ name, imageDataUrl: src, imageName: `foto ${src}`, extraImages: lain });

test("foto yang sama muncul sekali beserta semua menu pemakainya", () => {
  const hasil = gabungFoto(
    [{ src: "a", nama: "Ayam 2", dibuat: 5 }, { src: "b", nama: "Ayam 10", dibuat: 9 }],
    [menu("Nasi Box", "a", [{ src: "c", name: "Sambal", alt: "" }]), menu("Tumpeng", "a"), menu("Polos", undefined)],
    [{ src: "b", name: "x", alt: "" }, { src: "d", name: "Draf", alt: "" }],
  );
  assert.deepEqual(hasil.map((f) => [f.src, f.nama, f.menu]), [
    ["a", "Ayam 2", ["Nasi Box", "Tumpeng"]], ["b", "Ayam 10", []], ["c", "Sambal", ["Nasi Box"]], ["d", "Draf", []],
  ]);
});

test("cari lewat nama foto atau menu, urutan mengikuti pilihan", () => {
  const foto = [
    { src: "1", nama: "Ayam 10", dibuat: 1, menu: [] },
    { src: "2", nama: "Ayam 2", dibuat: 3, menu: ["Nasi Box"] },
    { src: "3", nama: "Es teh", dibuat: 2, menu: [] },
  ];
  const s = (cari, urutan) => saringFoto(foto, cari, urutan).map((f) => f.src).join("");
  assert.equal(s("", "baru"), "231");
  assert.equal(s("", "lama"), "132");
  assert.equal(s("ayam", "nama"), "21");
  assert.equal(s("BOX nasi", "baru"), "2");
  assert.equal(s("rendang", "baru"), "");
});
