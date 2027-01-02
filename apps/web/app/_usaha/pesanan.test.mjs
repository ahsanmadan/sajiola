// Jalankan: node --test app/_usaha/pesanan.test.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { beforeEach, test } from "node:test";

// Berkas _usaha saling mengimpor tanpa akhiran, seperti yang diminta Next.
registerHooks({
  resolve: (alamat, konteks, lanjut) =>
    lanjut(/^\.\/[\w-]+$/.test(alamat) ? `${alamat}.ts` : alamat, konteks),
});
const {
  buatPesanan,
  kunciPesanan,
  muatPesanan,
  putuskanPesanan,
  kelompokDari,
  subtotalPesanan,
  sudahKeluar,
  tahapBerikut,
  tahapKini,
  tandaiTahap,
  totalPesanan,
  urungkanTahap,
} = await import("./pesanan.ts");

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

const baru = (extra = {}) => ({
  pemesan: { nama: "Siti", noHp: "0812", email: "siti@contoh.id" },
  tujuan: {
    penerima: "Siti",
    noHp: "0812",
    alamatLengkap: "Jl. Uji",
    patokan: "",
    latitude: "",
    longitude: "",
  },
  tanggal: "2027-01-02",
  jam: "11:30",
  catatan: "",
  caraBayar: "dp",
  paket: [
    { menuId: "a", nama: "Prasmanan", layanan: "Katering Acara", hargaPerPorsi: 75000, jumlahPorsi: 50, catatan: "" },
    { menuId: "b", nama: "Harian", layanan: "Langganan", hargaPerPorsi: 28000, jumlahPorsi: 5, catatan: "" },
  ],
  ...extra,
});

test("pesanan baru bernomor urut, menunggu konfirmasi, dan terbaru lebih dulu", () => {
  const satu = buatPesanan(U, baru());
  const dua = buatPesanan(U, baru());
  assert.deepEqual([satu.nomor, dua.nomor], [1001, 1002]);
  assert.equal(satu.status, "Menunggu konfirmasi");
  assert.deepEqual(muatPesanan(U).map((p) => p.nomor), [1002, 1001]);
  assert.deepEqual(muatPesanan("usaha-lain"), []);
});

test("penyimpanan penuh tidak mengaku berhasil", () => {
  const p = buatPesanan(U, baru());
  penuh = true;
  assert.equal(buatPesanan(U, baru()), null);
  assert.match(putuskanPesanan(U, p.id, { status: "Ditolak", alasan: "Penuh" }).galat, /tidak tersimpan/);
});

test("diterima dengan ongkir dan DP, totalnya ikut dihitung", () => {
  const p = buatPesanan(U, baru());
  assert.equal(subtotalPesanan(p), 3890000);
  assert.equal(putuskanPesanan(U, p.id, { status: "Diterima", ongkir: 30000, dp: 1000000 }).galat, null);
  const [hasil] = muatPesanan(U);
  assert.deepEqual([hasil.status, hasil.dp, totalPesanan(hasil)], ["Diterima", 1000000, 3920000]);
});

test("keputusan yang tidak sah ditolak dan pesanan tidak berubah", () => {
  const p = buatPesanan(U, baru());
  for (const k of [
    { status: "Diterima", ongkir: -1, dp: 1000 },
    { status: "Diterima", ongkir: Number.NaN, dp: 1000 },
    { status: "Diterima", ongkir: 0, dp: null },
    { status: "Diterima", ongkir: 0, dp: 0 },
    { status: "Diterima", ongkir: 0, dp: 3890000 },
    { status: "Ditolak", alasan: "  " },
  ]) {
    assert.ok(putuskanPesanan(U, p.id, k).galat, JSON.stringify(k));
  }
  assert.equal(muatPesanan(U)[0].status, "Menunggu konfirmasi");
  assert.ok(putuskanPesanan(U, "tidak-ada", { status: "Ditolak", alasan: "x" }).galat);
});

test("pesanan lunas tidak menerima DP", () => {
  const p = buatPesanan(U, baru({ caraBayar: "lunas" }));
  assert.ok(putuskanPesanan(U, p.id, { status: "Diterima", ongkir: 0, dp: 1000 }).galat);
  assert.equal(putuskanPesanan(U, p.id, { status: "Diterima", ongkir: 0, dp: null }).galat, null);
});

test("pesanan yang sudah diputuskan tidak bisa diputuskan lagi", () => {
  const p = buatPesanan(U, baru());
  putuskanPesanan(U, p.id, { status: "Ditolak", alasan: " Dapur penuh " });
  assert.equal(muatPesanan(U)[0].alasan, "Dapur penuh");
  assert.match(putuskanPesanan(U, p.id, { status: "Diterima", ongkir: 0, dp: 1000 }).galat, /sudah diputuskan/);
});

test("jadwal yang bukan tanggal atau jam dianggap rusak", () => {
  for (const jadwal of [{ tanggal: "besok" }, { tanggal: "2027-13-40" }, { jam: "siang" }, { jam: "25:00" }]) {
    buatPesanan(U, baru(jadwal));
  }
  assert.deepEqual(muatPesanan(U), []);
});

test("entri rusak dilewati saat dibaca dan tidak hilang saat menulis", () => {
  isi.set(kunciPesanan(U), JSON.stringify([{ nomor: 1500 }, "x"]));
  assert.deepEqual(muatPesanan(U), []);
  buatPesanan(U, baru());
  assert.equal(JSON.parse(isi.get(kunciPesanan(U))).length, 3);
  isi.set(kunciPesanan(U), "{bukan json");
  assert.deepEqual(muatPesanan(U), []);
  assert.equal(buatPesanan(U, baru()).nomor, 1001);
});

test("tahap maju berurutan sampai terkirim dan bisa diurungkan", () => {
  const { id } = buatPesanan(U, baru());
  const kini = () => muatPesanan(U)[0];
  assert.equal(tahapBerikut(kini()), null, "belum diterima");
  assert.ok(tandaiTahap(U, id, "Dimasak").galat);
  putuskanPesanan(U, id, { status: "Diterima", ongkir: 0, dp: 1000 });
  assert.ok(tandaiTahap(U, id, "Dalam pengiriman").galat, "tidak boleh melompat");
  assert.equal(kelompokDari(kini()), "Diterima");
  assert.equal(tandaiTahap(U, id, "Dimasak").galat, null);
  assert.ok(tandaiTahap(U, id, "Dimasak").galat, "tab lain sudah menandai");
  assert.deepEqual([kelompokDari(kini()), sudahKeluar(kini())], ["Diproses", false]);
  tandaiTahap(U, id, "Siap dikirim");
  tandaiTahap(U, id, "Dalam pengiriman");
  assert.equal(sudahKeluar(kini()), true);
  tandaiTahap(U, id, "Terkirim");
  assert.deepEqual([kelompokDari(kini()), tahapBerikut(kini())], ["Selesai", null]);
  assert.ok(urungkanTahap(U, id, "Dimasak").galat, "hanya tahap terakhir");
  assert.equal(urungkanTahap(U, id, "Terkirim").galat, null);
  assert.equal(tahapKini(kini()), "Dalam pengiriman");
});

test("ambil sendiri punya tahap sendiri, langganan saja tidak punya tahap", () => {
  const ambil = buatPesanan(U, baru({ ambil: "Dapur utama", ongkir: 0, caraBayar: "lunas" }), true);
  for (const t of ["Dimasak", "Siap diambil", "Diambil"]) {
    assert.equal(tandaiTahap(U, ambil.id, t).galat, null, t);
  }
  assert.equal(kelompokDari(muatPesanan(U)[0]), "Selesai");
  const harian = buatPesanan(
    U,
    baru({ caraBayar: null, ongkir: 0, paket: baru().paket.slice(1) }),
    true,
  );
  assert.equal(tahapBerikut(harian), null);
});

test("pesanan dengan tahap yang rusak dilewati", () => {
  const p = buatPesanan(U, baru({ ongkir: 0, caraBayar: "lunas" }), true);
  for (const tahap of [["bukan tanggal"], Array(5).fill(p.dibuat), "Dimasak"]) {
    isi.set(kunciPesanan(U), JSON.stringify([{ ...p, tahap }]));
    assert.deepEqual(muatPesanan(U), []);
  }
});

test("simpanan yang sama dipakai ulang, perubahan langsung terbaca", () => {
  buatPesanan(U, baru());
  const [awal] = muatPesanan(U);
  assert.equal(muatPesanan(U)[0], awal);
  assert.notEqual(muatPesanan(U), muatPesanan(U));
  // Tab lain menulis langsung ke simpanan.
  const ubahan = JSON.parse(isi.get(kunciPesanan(U)));
  ubahan[0].catatan = "dari tab lain";
  isi.set(kunciPesanan(U), JSON.stringify([...ubahan, { rusak: true }]));
  assert.deepEqual(muatPesanan(U).map((p) => p.catatan), ["dari tab lain"]);
  isi.set(kunciPesanan(U), "{rusak");
  assert.deepEqual(muatPesanan(U), []);
  isi.delete(kunciPesanan(U));
  assert.deepEqual(muatPesanan(U), []);
});
