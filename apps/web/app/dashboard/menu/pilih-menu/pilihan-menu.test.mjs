import assert from "node:assert/strict";
import test from "node:test";
import { cariUbin, gabungkanPilihan, rapikanPilihan, susunUbin, ubinPilih } from "./pilihan-menu.ts";

const menu = (id, isi = {}) => ({
  id, name: `Menu ${id}`, categoryId: "k1", service: "Langganan", price: 35000, portionLabel: "1 porsi",
  status: "Aktif", taxable: true, inventoryTracked: true, continueSellingWhenOutOfStock: false, sku: "",
  barcodes: [], physical: true, weight: 0, weightUnit: "g", deliveryAreas: [], originLocationId: "",
  variants: [], stockByLocation: { d1: 5 }, ...isi,
});
const susun = (menus, isi = {}) =>
  susunUbin({
    menus, categories: [{ id: "k1", name: "Harian" }],
    locations: [{ id: "d1", name: "Dapur utama" }, { id: "d2", name: "Dapur dua" }],
    locationId: "d1", deliveryArea: "", items: [], ...isi,
  });
const item = (id, quantity) => ({ id, brand: "Harian", title: id, price: 1000, quantity });

test("batas dihitung dari stok dikurangi yang sudah di pesanan", () => {
  const [ubin] = susun([menu("a")], { items: [item("a", 2)] });
  assert.equal(ubin.batas, 3);
  assert.equal(ubin.diPesanan, 2);
  assert.equal(ubin.alasan, "");
  assert.deepEqual(rapikanPilihan({ a: 50 }, [ubin]), { a: 3 });
});

test("stok yang tidak dilacak atau boleh minus tidak membatasi", () => {
  const ubin = susun([
    menu("a", { inventoryTracked: false, stockByLocation: {} }),
    menu("b", { continueSellingWhenOutOfStock: true, stockByLocation: { d1: 0 } }),
  ]);
  assert.deepEqual(ubin.map(({ batas, alasan }) => [batas, alasan]), [[Infinity, ""], [Infinity, ""]]);
  assert.deepEqual(rapikanPilihan({ a: 50, b: 500000 }, ubin), { a: 50, b: 99999 });
});

test("alasan tidak tersedia: area, dapur asal, stok", () => {
  const menus = [
    menu("area", { deliveryAreas: ["Lowokwaru"] }),
    menu("dapur", { originLocationId: "d2" }),
    menu("habis", { stockByLocation: { d1: 0, d2: 9 } }),
    menu("penuh"),
    menu("jasa", { physical: false, deliveryAreas: ["Lowokwaru"] }),
  ];
  const items = [item("penuh", 5)];
  assert.deepEqual(susun(menus, { items }).map(({ alasan }) => alasan), [
    "Pilih area pengantaran", "Dapur asal: Dapur dua", "Stok habis", "Semua stok sudah di pesanan", "",
  ]);
  assert.equal(susun(menus, { deliveryArea: "Klojen" })[0].alasan, "Tidak tersedia di area ini");
  assert.equal(susun(menus, { deliveryArea: "lowokwaru" })[0].alasan, "");
});

test("draf disembunyikan, varian menjadi ubin sendiri dengan harga dan stoknya", () => {
  const ubin = susun([
    menu("draf", { status: "Draf" }),
    menu("a", { variants: [
      { id: "s", label: "Sedang", price: 20000, stockByLocation: { d1: 1 } },
      { id: "b", label: "Besar", price: 30000, stockByLocation: { d1: 4 } },
    ] }),
  ]);
  assert.deepEqual(ubin.map(({ id, harga, batas }) => [id, harga, batas]), [["a::s", 20000, 1], ["a::b", 30000, 4]]);
  assert.deepEqual(cariUbin(ubin, " BESAR ", "").map(({ id }) => id), ["a::b"]);
});

test("pencarian mencakup nama, SKU, barcode, dan kategori", () => {
  const ubin = susun([
    menu("a", { name: "Nasi Box", sku: "NB-01" }),
    menu("b", { categoryId: "hilang", barcodes: [{ id: "1", value: "899", type: "Kustom" }] }),
  ]);
  const cari = (kata, kategori = "") => cariUbin(ubin, kata, kategori).map(({ id }) => id);
  assert.deepEqual(cari("nasi"), ["a"]);
  assert.deepEqual(cari("nb-01"), ["a"]);
  assert.deepEqual(cari("899"), ["b"]);
  assert.deepEqual(cari("", "Langganan"), ["b"]);
  assert.deepEqual(cari("nasi", "Langganan"), []);
});

test("menggabungkan menambah baris lama, bukan membuat baris kedua", () => {
  const lama = [item("custom-1", 1), item("a", 2)];
  const ubin = susun([menu("a"), menu("b"), menu("c")], { items: lama });
  const { items, idBaru } = gabungkanPilihan(lama, { a: 50, b: 4 }, ubin);
  assert.deepEqual(items.map(({ id, quantity }) => [id, quantity]), [["custom-1", 1], ["a", 5], ["b", 4]]);
  assert.deepEqual(idBaru, ["b"]);
  assert.equal(items[0], lama[0]);
  assert.equal(items[1].stockLimit, 5);
  assert.equal(items[2].price, 35000);
  assert.equal(lama[1].quantity, 2);
});

test("pilihan yang tidak lagi tersedia dibuang", () => {
  const ubin = susun([menu("a", { originLocationId: "d2" }), menu("b")]);
  assert.deepEqual(rapikanPilihan({ a: 2, b: 1, hilang: 3 }, ubin), { b: 1 });
  assert.deepEqual(gabungkanPilihan([], { a: 2 }, ubin), { items: [], idBaru: [] });
});

test("mode pilih: satu ubin per menu, draf ikut dengan statusnya, tanpa batas stok", () => {
  const varian = [{ id: "b", label: "Besar", price: 1, stockByLocation: {} }];
  const ubin = ubinPilih(
    [menu("a", { status: "Draf", stockByLocation: {} }), menu("b", { variants: varian })],
    [{ id: "k1", name: "Harian" }],
  );
  assert.deepEqual(ubin.map(({ id, alasan, keterangan }) => [id, alasan, keterangan]), [["a", "", "Draf"], ["b", "", undefined]]);
  assert.deepEqual(rapikanPilihan({ a: 1, b: 9 }, ubin), { a: 1, b: 1 });
  assert.deepEqual(cariUbin(ubin, "besar", "Harian").map(({ id }) => id), ["b"]);
});
