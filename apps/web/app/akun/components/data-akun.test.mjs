// Jalankan: node --test app/akun/components/data-akun.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { pasangAlamat } from "./data-akun.ts";

const alamat = (extra = {}) => ({
  id: "",
  label: "Rumah",
  penerima: "Siti Rahma",
  noHp: "0812-3456-7890",
  alamatLengkap: "Jl. Kemang Raya No. 42",
  patokan: "",
  latitude: "",
  longitude: "",
  utama: false,
  ...extra,
});

test("alamat pertama otomatis utama", () => {
  const hasil = pasangAlamat([], alamat({ label: "Rumah" }), "alm-1");
  assert.deepEqual(hasil, [alamat({ id: "alm-1", label: "Rumah", utama: true })]);
});

test("menambah alamat utama melepas utama yang lama", () => {
  const daftar = [alamat({ id: "a", label: "Rumah", utama: true })];
  const hasil = pasangAlamat(daftar, alamat({ label: "Kantor", utama: true }), "b");
  assert.deepEqual(hasil.map((a) => [a.id, a.label, a.utama]), [
    ["a", "Rumah", false],
    ["b", "Kantor", true],
  ]);
  assert.equal(daftar[0].utama, true, "daftar asal tidak diubah");
});

test("mengubah alamat menjaga posisi dan status utamanya", () => {
  const daftar = [
    alamat({ id: "a", label: "Rumah", utama: true }),
    alamat({ id: "b", label: "Kantor", utama: false }),
    alamat({ id: "c", label: "Kos", utama: false }),
  ];
  const hasil = pasangAlamat(daftar, alamat({ id: "b", label: "Kantor Baru", utama: false }), "x");
  assert.deepEqual(hasil.map((a) => [a.id, a.label, a.utama]), [
    ["a", "Rumah", true],
    ["b", "Kantor Baru", false],
    ["c", "Kos", false],
  ]);

  const ubahUtama = pasangAlamat(daftar, alamat({ id: "a", label: "Rumah Ibu", utama: false }), "x");
  assert.deepEqual(ubahUtama.map((a) => [a.id, a.label, a.utama]), [
    ["a", "Rumah Ibu", true],
    ["b", "Kantor", false],
    ["c", "Kos", false],
  ]);
});

test("id kosong diisi idBaru, id yang sudah ada tetap dipakai", () => {
  const tambah = pasangAlamat([alamat({ id: "a", utama: true })], alamat({ id: "" }), "alm-9");
  assert.equal(tambah[1].id, "alm-9");
  assert.equal(tambah[1].utama, false);

  const ubah = pasangAlamat([alamat({ id: "a", utama: true })], alamat({ id: "a" }), "alm-9");
  assert.deepEqual(ubah.map((a) => a.id), ["a"]);
});
