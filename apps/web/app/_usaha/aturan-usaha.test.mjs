// Jalankan: node --test app/_usaha/aturan-usaha.test.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { beforeEach, test } from "node:test";

registerHooks({
  resolve: (alamat, konteks, lanjut) =>
    lanjut(/^\.\/[\w-]+$/.test(alamat) ? `${alamat}.ts` : alamat, konteks),
});
const { bacaAturan, kiniDiZona, kunciAturan, muatAturan, periksaDomain, rapikanAkun, rapikanAwalan, rapikanDomain, simpanAturan } =
  await import("./aturan-usaha.ts");
const { periksaDapur } = await import("./dapur.ts");
const { buatPesanan, hitungPajak, kodePesanan, muatPesanan, pajakPesanan, perluKeputusan, putuskanPesanan, totalPesanan } =
  await import("./pesanan.ts");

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

test("isian asing dan rusak kembali ke bawaan", () => {
  const awal = bacaAturan(null);
  assert.deepEqual(bacaAturan({ zona: "XX", kapasitas: -1, pajak: { tarif: 99, aktif: "ya" }, checkout: { kontak: "fax", isian: { dapur: "apa" } }, domain: ["bukan domain", 4], paket: "emas" }), awal);
  assert.equal(awal.pajak.aktif, false);
  assert.equal(awal.kapasitas, null);
  isi.set(kunciAturan("u"), "{rusak");
  assert.deepEqual(muatAturan("u"), awal);
});

test("menyimpan sebagian tidak menghapus aturan lain", () => {
  assert.equal(simpanAturan("u", { kapasitas: 80 }), true);
  assert.equal(simpanAturan("u", { domain: ["aisyahfood.com", "aisyahfood.com"] }), true);
  const a = muatAturan("u");
  assert.deepEqual([a.kapasitas, a.domain], [80, ["aisyahfood.com"]]);
  penuh = true;
  assert.equal(simpanAturan("u", { kapasitas: 10 }), false);
});

test("awalan, akun, dan domain dirapikan", () => {
  assert.equal(rapikanAwalan("afh_ 26-<b>"), "AFH26-B");
  assert.equal(rapikanAkun("https://www.instagram.com/dapur.aisyah/?hl=id"), "dapur.aisyah");
  assert.equal(rapikanAkun("@dapur aisyah"), "dapuraisyah");
  assert.equal(rapikanDomain(" https://AisyahFood.com/menu "), "aisyahfood.com");
  assert.equal(periksaDomain("aisyahfood.com", []), null);
  for (const salah of ["aisyahfood", "-a.com", "a b.com", "toko.sajiola.id", "x.localhost"]) {
    assert.ok(periksaDomain(salah, []), salah);
  }
  assert.match(periksaDomain("aisyahfood.com", ["aisyahfood.com"]), /sudah ada/);
});

test("jam usaha mengikuti zonanya, bukan perangkat", () => {
  const kini = new Date("2026-12-31T16:30:00Z");
  const jam = (z) => kiniDiZona(z, kini).getHours() * 60 + kiniDiZona(z, kini).getMinutes();
  assert.deepEqual([jam("WIB"), jam("WITA"), jam("WIT")], [23 * 60 + 30, 30, 90]);
  assert.equal(kiniDiZona("WITA", kini).getFullYear(), 2027);
});

const baru = (ekstra = {}) => ({
  pemesan: { nama: "Siti", noHp: "0812", email: "" },
  tujuan: { penerima: "Siti", noHp: "", alamatLengkap: "Jl. Uji", patokan: "", latitude: "", longitude: "" },
  tanggal: "2027-01-02",
  jam: "11:30",
  catatan: "",
  caraBayar: "dp",
  paket: [
    { menuId: "a", nama: "Nasi kotak", layanan: "Katering Acara", hargaPerPorsi: 11_000, jumlahPorsi: 10, catatan: "" },
    { menuId: "b", nama: "Buah", layanan: "Katering Acara", hargaPerPorsi: 5_000, jumlahPorsi: 2, catatan: "", bebasPajak: true },
  ],
  ...ekstra,
});

test("pajak di dalam harga tidak menambah total, pajak di atasnya menambah", () => {
  assert.equal(hitungPajak(110_000, { tarif: 10, termasuk: true }), 10_000);
  assert.equal(hitungPajak(110_000, { tarif: 10, termasuk: false }), 11_000);
  const p = { ...baru(), ongkir: 20_000 };
  const pajak = (isi) => ({ ...p, pajak: { tarif: 10, termasuk: false, ongkir: false, ...isi } });
  assert.equal(totalPesanan(p), 140_000);
  assert.equal(totalPesanan(pajak({ termasuk: true })), 140_000);
  assert.equal(pajakPesanan(pajak({ termasuk: true })), 10_000);
  assert.equal(totalPesanan(pajak()), 151_000);
  assert.equal(totalPesanan(pajak({ ongkir: true })), 153_000);
});

test("pesanan menyimpan awalan dan pajaknya, isian pajak rusak ditolak", () => {
  const pajak = { tarif: 10, termasuk: false, ongkir: false };
  buatPesanan("u", baru({ awalan: "AFH-", pajak, dapur: "Pedas dipisah" }));
  buatPesanan("u", baru({ pajak: { tarif: "10" } }));
  const [p, ...lain] = muatPesanan("u");
  assert.equal(lain.length, 0);
  assert.deepEqual([kodePesanan(p), p.pajak, p.dapur], ["AFH-1001", pajak, "Pedas dipisah"]);
  assert.equal(kodePesanan({ nomor: 1002 }), "#1002");
});

test("pesanan yang diterima otomatis masih bisa diisi ongkirnya satu kali", () => {
  const p = buatPesanan("u", baru(), true);
  assert.deepEqual([p.status, p.ongkir, perluKeputusan(p)], ["Diterima", null, true]);
  assert.match(putuskanPesanan("u", p.id, { status: "Diterima", ongkir: 10_000, dp: 130_000 }).galat, /DP/);
  assert.equal(putuskanPesanan("u", p.id, { status: "Diterima", ongkir: 10_000, dp: 50_000 }).galat, null);
  assert.equal(perluKeputusan(muatPesanan("u")[0]), false);
  assert.match(putuskanPesanan("u", p.id, { status: "Ditolak", alasan: "Penuh" }).galat, /sudah diputuskan/);
});

test("dapur menolak tanggal yang ditutup dan porsi di atas kapasitas", () => {
  const kosong = { batas: [{ berlaku: "0000-01-01", jam: "18:00" }], menu: [], langganan: [] };
  const paket = [{ layanan: "Katering Acara", jumlahPorsi: 30 }];
  const cek = (tanggal, kapasitas, pesanan = [], jam = "10:00", isi = paket) =>
    periksaDapur({ tanggal, paket: isi, kapasitas }, pesanan, kosong, new Date(`2026-12-31T${jam}`));
  assert.equal(cek("2027-01-01", null), null);
  assert.match(cek("2027-01-01", null, [], "18:00"), /sudah ditutup. Pilih 2 Januari/);
  assert.match(cek("2026-12-31", null), /sudah ditutup/);
  const terpakai = [{ ...baru(), status: "Diterima" }, { ...baru(), status: "Ditolak" }];
  assert.equal(cek("2027-01-02", 42, terpakai), null);
  assert.match(cek("2027-01-02", 41, terpakai), /hanya sanggup 29 porsi/);
  assert.match(cek("2027-01-02", 12, terpakai), /sudah penuh/);
  assert.equal(cek("2027-01-02", 12, terpakai, "10:00", [{ layanan: "Langganan", jumlahPorsi: 20 }]), null);
});
