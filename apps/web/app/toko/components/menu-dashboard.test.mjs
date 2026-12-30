// Jalankan: node --test app/toko/components/menu-dashboard.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { bacaMenuDashboard, terapkanLayanan } from "./menu-dashboard.ts";

const s = (teks) => teks;

const menu = (extra = {}) => ({
  id: "m1",
  name: "Ayam Bakar",
  service: "Langganan",
  status: "Aktif",
  price: 25000,
  categoryId: "k1",
  portionLabel: "per porsi",
  description: "Ayam kampung bakar.",
  imageDataUrl: "",
  imageAlt: "Ayam bakar",
  variants: [],
  ...extra,
});

const data = (menus, categories = [{ id: "k1", name: "Nasi" }]) => ({ menus, categories });

test("hanya menu berstatus Aktif yang ikut", () => {
  const hasil = bacaMenuDashboard(
    data([
      menu({ id: "a", status: "Aktif" }),
      menu({ id: "d", status: "Draf" }),
      menu({ id: "t", status: "Tidak terdaftar" }),
    ]),
    s,
  );
  assert.deepEqual(hasil.map((m) => m.id), ["a"]);
});

test("data modal, stok, SKU, dan pengiriman tidak ikut", () => {
  const hasil = bacaMenuDashboard(
    data([
      menu({
        costPerItem: 987654,
        compareAtPrice: 876543,
        sku: "SKU-RAHASIA",
        barcode: "BARCODE-RAHASIA",
        barcodes: ["BARCODE-RAHASIA"],
        stockByLocation: { "loc-1": 765432 },
        hsCode: "HS-RAHASIA",
        originLocationId: "gudang-rahasia",
        deliveryAreas: ["area-rahasia"],
        tags: ["tag-rahasia"],
        variants: [{ id: "v1", label: "Kecil", price: 15000, stock: 654321 }],
      }),
    ]),
    s,
  );
  const kunciTerlarang = [
    "costPerItem",
    "compareAtPrice",
    "sku",
    "barcode",
    "barcodes",
    "stockByLocation",
    "hsCode",
    "originLocationId",
    "deliveryAreas",
    "tags",
  ];
  for (const m of hasil) {
    for (const kunci of kunciTerlarang) assert.ok(!(kunci in m), kunci);
  }
  const json = JSON.stringify(hasil);
  for (const rahasia of ["987654", "876543", "765432", "654321", "RAHASIA"]) {
    assert.ok(!json.includes(rahasia), rahasia);
  }
});

test("layanan dan kategori dipetakan, kategori tak dikenal menjadi kosong", () => {
  const hasil = bacaMenuDashboard(
    data([
      menu({ id: "a", service: "Acara", categoryId: "k1" }),
      menu({ id: "b", service: "Keduanya", categoryId: "k9" }),
      menu({ id: "c", service: "Langganan", categoryId: "k1" }),
    ]),
    s,
  );
  assert.deepEqual(hasil.map((m) => [m.id, m.layanan, m.kategori]), [
    ["a", "Katering Acara", "Nasi"],
    ["b", "Keduanya", ""],
    ["c", "Langganan", "Nasi"],
  ]);
});

test("varian menjadi menu terpisah dengan id, nama, dan harga sendiri", () => {
  const hasil = bacaMenuDashboard(
    data([
      menu({
        id: "m1",
        variants: [
          { id: "v1", label: "Porsi kecil", price: 15000 },
          { id: "v2", label: "Porsi besar", price: 30000 },
        ],
      }),
    ]),
    s,
  );
  assert.deepEqual(hasil.map((m) => [m.id, m.nama, m.hargaPerPorsi]), [
    ["m1:v1", "Ayam Bakar, Porsi kecil", 15000],
    ["m1:v2", "Ayam Bakar, Porsi besar", 30000],
  ]);
});

test("varian tanpa label atau harga valid dilewati, menu dasar dipakai bila tak ada varian sah", () => {
  const hasil = bacaMenuDashboard(
    data([menu({ variants: [{ id: "v1", label: "", price: 1 }, { id: "v2", label: "Besar", price: 0 }] })]),
    s,
  );
  assert.deepEqual(hasil.map((m) => [m.id, m.nama, m.hargaPerPorsi]), [["m1", "Ayam Bakar", 25000]]);
});

test("data utuh yang rusak atau kosong menghasilkan null", () => {
  assert.equal(bacaMenuDashboard(null, s), null);
  assert.equal(bacaMenuDashboard({}, s), null);
  assert.equal(bacaMenuDashboard({ menus: "x" }, s), null);
  assert.equal(bacaMenuDashboard({ menus: [] }, s), null);
});

test("menus yang berisi tetapi semuanya Draf menghasilkan []", () => {
  assert.deepEqual(bacaMenuDashboard(data([menu({ status: "Draf" })]), s), []);
});

test("entri rusak dilewati dan menu sah tetap ada", () => {
  const hasil = bacaMenuDashboard(
    data([
      null,
      menu({ id: "tanpa-nama", name: "" }),
      menu({ id: "harga-nol", price: 0 }),
      menu({ id: "harga-pecahan", price: 1500.5 }),
      menu({ id: "layanan-asing", service: "Lain" }),
      menu({ id: "layanan-prototipe", service: "constructor" }),
      menu({ id: "layanan-prototipe-2", service: "toString" }),
      menu({ id: "harga-teks", price: "25000" }),
      menu({ id: "ok" }),
    ]),
    s,
  );
  assert.deepEqual(hasil.map((m) => m.id), ["ok"]);
});

test("gambar svg atau https menjadi null, data URL raster tetap ada", () => {
  const gambar = (imageDataUrl) =>
    bacaMenuDashboard(data([menu({ imageDataUrl })]), s)[0].gambar;
  assert.equal(gambar("data:image/svg+xml;base64,PHN2Zz4="), null);
  assert.equal(gambar("https://contoh.test/a.png"), null);
  assert.equal(gambar("data:image/png;base64,iVBORw0KGgo="), "data:image/png;base64,iVBORw0KGgo=");
});

test("terapkanLayanan mengikuti status layanan toko", () => {
  const katalog = bacaMenuDashboard(
    data([
      menu({ id: "a", service: "Langganan" }),
      menu({ id: "b", service: "Acara" }),
      menu({ id: "c", service: "Keduanya" }),
    ]),
    s,
  );
  const ids = (daftar) => daftar.map((m) => [m.id, m.layanan]);

  assert.deepEqual(terapkanLayanan(katalog, null), { katalog, menerima: true });
  assert.deepEqual(
    terapkanLayanan(katalog, { statusLangganan: "Aktif", statusAcara: "Aktif" }),
    { katalog, menerima: true },
  );

  const langganan = terapkanLayanan(katalog, { statusLangganan: "Aktif", statusAcara: "Nonaktif" });
  assert.deepEqual(ids(langganan.katalog), [["a", "Langganan"], ["c", "Langganan"]]);
  assert.equal(langganan.menerima, true);

  const acara = terapkanLayanan(katalog, { statusLangganan: "Belum Siap", statusAcara: "Aktif" });
  assert.deepEqual(ids(acara.katalog), [["b", "Katering Acara"], ["c", "Katering Acara"]]);
  assert.equal(acara.menerima, true);

  assert.deepEqual(
    terapkanLayanan(katalog, { statusLangganan: "Nonaktif", statusAcara: "Belum Siap" }),
    { katalog, menerima: false },
  );
});

const png = (nomor) => `data:image/png;base64,${nomor}=`;
const berkas = (src, name = `${src.slice(-4)}.png`) => ({ src, name, alt: `Foto ${name}` });

test("foto tambahan sah ikut berurutan setelah foto utama", () => {
  const hasil = bacaMenuDashboard(
    data([
      menu({
        imageDataUrl: png("UTAMA"),
        extraImages: [berkas(png("DUA")), berkas("data:image/jpeg;base64,TIGA="), berkas("data:image/webp;base64,EMPAT=")],
      }),
    ]),
    s,
  );
  assert.equal(hasil[0].gambar, png("UTAMA"));
  assert.deepEqual(hasil[0].fotoLain, [png("DUA"), "data:image/jpeg;base64,TIGA=", "data:image/webp;base64,EMPAT="]);
});

test("foto tambahan dipotong hingga paling banyak 4", () => {
  const hasil = bacaMenuDashboard(
    data([
      menu({
        imageDataUrl: png("UTAMA"),
        extraImages: ["SATU", "DUA", "TIGA", "EMPAT", "LIMA", "ENAM"].map((n) => berkas(png(n))),
      }),
    ]),
    s,
  );
  assert.deepEqual(hasil[0].fotoLain, ["SATU", "DUA", "TIGA", "EMPAT"].map((n) => png(n)));
});

test("svg, alamat http, nilai bukan teks, dan entri null dibuang", () => {
  const hasil = bacaMenuDashboard(
    data([
      menu({
        imageDataUrl: png("UTAMA"),
        extraImages: [
          berkas("data:image/svg+xml;base64,PHN2Zz4="),
          berkas("https://contoh.test/a.png"),
          { src: 42, name: "a.png", alt: "a" },
          { src: null, name: "b.png", alt: "b" },
          null,
          "bukan-objek",
          berkas(png("SAH")),
        ],
      }),
    ]),
    s,
  );
  assert.deepEqual(hasil[0].fotoLain, [png("SAH")]);
});

test("extraImages yang bukan array tidak membuat galat dan tidak menambah fotoLain", () => {
  for (const extraImages of ["x", 7, { src: png("A") }, null, undefined]) {
    const hasil = bacaMenuDashboard(data([menu({ imageDataUrl: png("UTAMA"), extraImages })]), s);
    assert.equal(hasil[0].gambar, png("UTAMA"), String(extraImages));
    assert.ok(!("fotoLain" in hasil[0]), String(extraImages));
  }
});

test("foto utama kosong digantikan foto lain pertama, sisanya tetap fotoLain", () => {
  const hasil = bacaMenuDashboard(
    data([
      menu({
        imageDataUrl: "",
        extraImages: [berkas("https://contoh.test/x.png"), berkas(png("A")), berkas(png("B"))],
      }),
    ]),
    s,
  );
  assert.equal(hasil[0].gambar, png("A"));
  assert.equal(hasil[0].foto, true);
  assert.deepEqual(hasil[0].fotoLain, [png("B")]);
});

test("tanpa foto lain yang sah, kolom fotoLain tidak ada", () => {
  const kosong = bacaMenuDashboard(data([menu({ imageDataUrl: png("UTAMA"), extraImages: [] })]), s);
  assert.ok(!("fotoLain" in kosong[0]));
  const semuaRusak = bacaMenuDashboard(
    data([menu({ imageDataUrl: png("UTAMA"), extraImages: [berkas("https://contoh.test/a.png")] })]),
    s,
  );
  assert.ok(!("fotoLain" in semuaRusak[0]));
  const utamaSajaHilang = bacaMenuDashboard(
    data([menu({ imageDataUrl: "", extraImages: [berkas(png("SATU"))] })]),
    s,
  );
  assert.equal(utamaSajaHilang[0].gambar, png("SATU"));
  assert.ok(!("fotoLain" in utamaSajaHilang[0]));
});

test("nama berkas tidak ikut ke hasil", () => {
  const hasil = bacaMenuDashboard(
    data([
      menu({
        imageDataUrl: png("UTAMA"),
        extraImages: [{ src: png("A"), name: "RAHASIA-berkas.png", alt: "Foto" }],
      }),
    ]),
    s,
  );
  assert.deepEqual(hasil[0].fotoLain, [png("A")]);
  assert.ok(!JSON.stringify(hasil).includes("RAHASIA-berkas"));
});

test("varian mewarisi fotoLain dari menu dasar", () => {
  const hasil = bacaMenuDashboard(
    data([
      menu({
        imageDataUrl: png("UTAMA"),
        extraImages: [berkas(png("A"))],
        variants: [
          { id: "v1", label: "Kecil", price: 15000 },
          { id: "v2", label: "Besar", price: 30000 },
        ],
      }),
    ]),
    s,
  );
  assert.deepEqual(hasil.map((m) => [m.id, m.fotoLain]), [
    ["m1:v1", [png("A")]],
    ["m1:v2", [png("A")]],
  ]);
});
