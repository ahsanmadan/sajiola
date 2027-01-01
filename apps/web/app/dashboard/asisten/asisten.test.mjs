// Jalankan: node --test app/dashboard/asisten/asisten.test.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { beforeEach, test } from "node:test";

registerHooks({ resolve: (s, k, lanjut) => { try { return lanjut(s, k); } catch (e) { if (s.startsWith(".")) return lanjut(`${s}.ts`, k); throw e; } } });
const { bacaUsaha } = await import("./baca-usaha.ts");
const { alatBaca, semuaAlat } = await import("./alat.ts");
const { bidangTampil, periksaUsulan, rapikanUsulan, usulan } = await import("./usulan.ts");
const { jumlahLangkah, susunKiriman } = await import("./kiriman.ts");
const { hapusObrolan, judulObrolan, kembalikanObrolan, muatObrolan, simpanObrolan } = await import("./riwayat.ts");
const { susunSaran } = await import("./saran.ts");
const { keHtml, uraikan } = await import("./uraian.ts");
const { bacaAturan } = await import("../../_usaha/aturan-usaha.ts");
const { pengaturanAwal } = await import("../../_usaha/pengaturan-usaha.ts");

const simpanan = new Map();
let batas = Infinity;
globalThis.window = {
  localStorage: {
    getItem: (k) => simpanan.get(k) ?? null,
    setItem: (k, v) => { if (v.length > batas) throw new Error("penuh"); simpanan.set(k, v); },
  },
};
beforeEach(() => { simpanan.clear(); batas = Infinity; });

const kini = new Date(2027, 0, 1, 9);
const pesanan = (ubah = {}) => ({
  id: "p1", nomor: 1001, awalan: "AFH-", dibuat: new Date(2026, 11, 30).toISOString(),
  status: "Menunggu konfirmasi",
  pemesan: { nama: "RAHASIA Nama", noHp: "081200001111", email: "rahasia@contoh.com" },
  tujuan: { penerima: "RAHASIA Penerima", noHp: "081200002222", alamatLengkap: "Jalan RAHASIA 7", patokan: "RAHASIA Patokan", latitude: "-6.9", longitude: "107.6" },
  tanggal: "2027-01-02", jam: "11:30", catatan: "RAHASIA alergi", dapur: "RAHASIA dapur", perusahaan: "RAHASIA PT", area: "RAHASIA area",
  caraBayar: "dp",
  paket: [{ menuId: "m1", nama: "Nasi Box", layanan: "Katering Acara", hargaPerPorsi: 25000, jumlahPorsi: 40, catatan: "RAHASIA catatan" }],
  ongkir: null, dp: null, alasan: "RAHASIA alasan", ...ubah,
});
const langganan = {
  id: "l1", nomor: 1, dibuat: new Date(2026, 11, 20).toISOString(), nomorPesanan: null,
  pelanggan: { nama: "RAHASIA Langganan", noHp: "081200003333" },
  tujuan: { penerima: "RAHASIA", noHp: "081200003333", alamatLengkap: "RAHASIA", patokan: "RAHASIA" },
  catatan: "RAHASIA pantangan", paket: { menuId: "m2", nama: "Paket Hemat" },
  mulai: "2027-01-01", jam: "11:30", jatahAwal: 20, tambahan: [],
  pola: [{ berlaku: "2027-01-01", hari: [0, 1, 2, 3, 4, 5, 6], jam: "11:30", porsi: 2 }],
  khusus: {}, jeda: [], berhenti: null,
  kirim: { "2026-12-31": { waktu: kini.toISOString(), status: "Gagal", porsi: 2, terpakai: 0, alasan: "RAHASIA gagal" } },
};
const sumber = (ubah = {}) => ({
  nama: "Katering Uji", pesanan: [pesanan(), pesanan({ id: "p2", nomor: 1002, status: "Diterima", ongkir: 0, dp: 100000 })],
  langganan: { batas: [], menu: [], langganan: [langganan] },
  aturan: bacaAturan({
    kapasitas: 100, libur: [{ tanggal: "2027-01-03", nama: "Libur dapur" }],
    kontak: { email: "usaha@contoh.com", telepon: "0812999999", alamat: "Jalan Usaha 1" },
  }),
  layanan: pengaturanAwal, langkah: ["menu"],
  menu: [{ id: "m1", nama: "Nasi Box", harga: 25000, porsi: "1 kotak", layanan: "Keduanya", status: "Aktif", deskripsi: "" }],
  kini, ...ubah,
});

test("tidak ada data pelanggan di hasil alat mana pun", () => {
  for (const nama of Object.keys(alatBaca)) {
    for (const masukan of [{}, { kelompok: "semua" }, { kelompok: "akan_dikirim" }, { hari: 14 }]) {
      const hasil = JSON.stringify(bacaUsaha(nama, { halaman: "pesanan", ...masukan }, sumber()));
      assert.doesNotMatch(hasil, /RAHASIA|rahasia|08120000|-6\.9|107\.6/, `${nama} ${JSON.stringify(masukan)}`);
    }
  }
  const atur = JSON.stringify(bacaUsaha("lihat_pengaturan", {}, sumber()));
  assert.doesNotMatch(atur, /usaha@contoh|0812999999|Jalan Usaha/);
});

test("pesanan yang belum dijawab ditunjukkan dengan tombolnya", () => {
  const h = bacaUsaha("lihat_pesanan", {}, sumber());
  assert.equal(h.perluDitinjau, 1);
  assert.equal(h.daftar[0].kode, "AFH-1001");
  assert.deepEqual(h.tautan, [{ label: "Buka AFH-1001", href: "/dashboard/pesanan?buka=p1" }]);
  assert.equal(bacaUsaha("lihat_pesanan", { kelompok: "akan_dikirim" }, sumber()).daftar[0].kode, "AFH-1002");
});

test("porsi besok menjumlahkan langganan dan acara yang diterima", () => {
  const h = bacaUsaha("lihat_porsi", { mulai: "2027-01-02" }, sumber());
  assert.equal(h.hari.length, 1);
  assert.deepEqual(
    [h.hari[0].porsi, h.hari[0].dariLangganan, h.hari[0].dariAcara, h.hari[0].sisaKapasitas, h.hari[0].hari],
    [42, 2, 40, 58, "Sabtu"],
  );
  assert.equal(bacaUsaha("lihat_porsi", { mulai: "2027-01-03" }, sumber()).hari[0].libur, "Libur dapur");
});

test("masukan porsi yang aneh tetap aman", () => {
  for (const m of [{ mulai: "2020-01-01" }, { mulai: "2027-02-31" }, { mulai: 5, hari: -3 }, { hari: "banyak" }, null]) {
    const h = bacaUsaha("lihat_porsi", m, sumber());
    assert.equal(h.hari[0].tanggal, "2027-01-01");
    assert.equal(h.hari.length, 1);
  }
  assert.equal(bacaUsaha("lihat_porsi", { hari: 900 }, sumber()).hari.length, 14);
  assert.equal(bacaUsaha("lihat_porsi", { mulai: "2099-01-01" }, sumber()).hari.length, 1);
});

test("menu terlaris diurutkan dari porsi, rentang asing kembali ke 30 hari", () => {
  const mahal = pesanan({ id: "p3", nomor: 1003, status: "Diterima", ongkir: 0, paket: [{ menuId: "m3", nama: "Tumpeng", layanan: "Katering Acara", hargaPerPorsi: 900000, jumlahPorsi: 2, catatan: "" }] });
  const s = sumber();
  const h = bacaUsaha("lihat_penjualan", { rentang: "selamanya" }, { ...s, pesanan: [...s.pesanan, mahal] });
  assert.equal(h.rentang, "30 hari terakhir");
  assert.deepEqual(h.menuTerlaris.map((m) => m.menu), ["Nasi Box", "Tumpeng"]);
});

test("halaman yang tidak ada ditolak", () => {
  assert.throws(() => bacaUsaha("buka_halaman", { halaman: "constructor" }, sumber()));
  assert.equal(bacaUsaha("buka_halaman", { halaman: "pembayaran" }, sumber()).tautan[0].href, "/dashboard/pengaturan/pembayaran");
});

const konteks = { menu: [{ id: "m1", nama: "Nasi Box" }], judulFakta: ["Jam operasional"], aturan: bacaAturan({ pengiriman: { area: [{ id: "a", nama: "Cimahi" }] }, libur: [{ tanggal: "2027-01-03", nama: "" }] }), kini };
const periksa = (jenis, masukan) => { const isi = rapikanUsulan(jenis, masukan); return Object.keys(periksaUsulan(jenis, isi, konteks)); };

test("usulan dirapikan lalu diperiksa", () => {
  const isi = rapikanUsulan("siapkan_menu", { nama: " Ayam Bakar ", harga: 25000, layanan: "Ngawur", status: "Aktif", jahat: "x" });
  assert.deepEqual(isi, { nama: "Ayam Bakar", harga: "25000", porsi: "1 porsi", layanan: "Keduanya", status: "Aktif", deskripsi: "" });
  assert.deepEqual(periksaUsulan("siapkan_menu", isi, konteks), {});
  assert.equal(rapikanUsulan("siapkan_menu", { harga: "Rp25.000" }).harga, "25000");
  assert.deepEqual(periksa("siapkan_menu", { nama: "nasi box", harga: 1 }), ["nama"]);
  assert.deepEqual(periksa("siapkan_menu", { nama: "Baru", harga: 0 }), ["harga"]);
  assert.deepEqual(periksa("siapkan_menu", null), ["nama", "harga"]);
  assert.deepEqual(periksa("siapkan_deskripsi", { menuId: "tidak ada", deskripsi: "x" }), ["deskripsi"]);
  assert.deepEqual(periksa("siapkan_fakta", { kategori: "usaha", judul: "jam operasional", isi: "x" }), ["judul"]);
  assert.deepEqual(periksa("siapkan_area", { nama: "cimahi" }), ["nama"]);
  for (const t of ["2026-12-31", "2027-01-03", "2027-02-30", "besok", ""]) assert.deepEqual(periksa("siapkan_libur", { tanggal: t }), ["tanggal"], t);
  assert.deepEqual(periksa("siapkan_libur", { tanggal: "2027-03-20", nama: "Lebaran" }), []);
  assert.deepEqual(periksa("siapkan_kebijakan", { kebijakan: "lain", isi: "x" }), ["kebijakan"]);
  assert.deepEqual(periksa("siapkan_profil", {}), ["email"]);
  assert.deepEqual(periksa("siapkan_profil", { email: "salah", telepon: "12", kapasitas: 99999 }), ["email", "telepon", "kapasitas"]);
});

test("isian usaha hanya menampilkan yang diusulkan", () => {
  const isi = rapikanUsulan("siapkan_profil", { kapasitas: 80 });
  assert.deepEqual(bidangTampil("siapkan_profil", isi).map((b) => b.kunci), ["kapasitas"]);
  assert.ok(Object.keys(usulan).every((n) => n in semuaAlat));
});

const tanya = (id, text) => ({ id, role: "user", parts: [{ type: "text", text }] });
const jawab = (id, ...parts) => ({ id, role: "assistant", parts: [{ type: "step-start" }, ...parts] });

test("yang dikirim hanya teks dan hasil alat yang selesai", () => {
  const k = susunKiriman([
    tanya("1", "halo"),
    jawab("2", { type: "reasoning", text: "diam" }, { type: "tool-lihat_menu", toolCallId: "a", state: "output-available", input: {}, output: { menu: ["lama"] } }),
    tanya("3", "buat menu"),
    jawab("4", { type: "tool-siapkan_menu", toolCallId: "b", state: "output-available", input: { nama: "X" }, output: { status: "menunggu" } }, { type: "tool-lihat_porsi", toolCallId: "c", state: "input-available", input: {} }),
    jawab("5"),
    tanya("6", "lalu?"),
  ], { b: { status: "disimpan", isi: { nama: "RAHASIA" }, urung: { id: "z" } } });
  const teks = JSON.stringify(k);
  assert.doesNotMatch(teks, /diam|lama"|RAHASIA|"c"|"z"/);
  assert.match(teks, /Sudah disimpan oleh pemilik/);
  assert.deepEqual(k.map((p) => p.id), ["1", "2", "3", "4", "6"]);
  assert.equal(jumlahLangkah(jawab("x")), 1);
});

test("percakapan panjang dipotong mulai dari pertanyaan", () => {
  const panjang = Array.from({ length: 41 }, (_, i) => (i % 2 ? jawab(`${i}`, { type: "text", text: "j" }) : tanya(`${i}`, "t")));
  const k = susunKiriman(panjang, {});
  assert.ok(k.length <= 16);
  assert.equal(k[0].role, "user");
});

test("riwayat menyimpan, memperbarui, menghapus, dan mengembalikan", () => {
  assert.ok(simpanObrolan("u", [tanya("1", "pertama")], {}, new Date(1000)));
  assert.ok(simpanObrolan("u", [tanya("2", "kedua")], {}, new Date(2000)));
  assert.ok(simpanObrolan("u", [tanya("1", "pertama"), jawab("x", { type: "text", text: "ya" })], { a: { status: "disimpan", isi: { n: "1" } }, b: { status: "ngawur" } }, new Date(3000)));
  const d = muatObrolan("u");
  assert.deepEqual(d.map((o) => o.judul), ["pertama", "kedua"]);
  assert.deepEqual(Object.keys(d[0].keputusan), ["a"]);
  hapusObrolan("u", "1");
  assert.equal(muatObrolan("u").length, 1);
  kembalikanObrolan("u", d[0]);
  assert.deepEqual(muatObrolan("u").map((o) => o.id), ["1", "2"]);
  for (let i = 0; i < 25; i++) simpanObrolan("u", [tanya(`n${i}`, "x")], {});
  assert.equal(muatObrolan("u").length, 20);
  assert.ok(judulObrolan([tanya("1", "a".repeat(200))]).length <= 60);
});

test("riwayat rusak diabaikan, penyimpanan penuh membuang yang lama", () => {
  simpanan.set("sajiola_asisten_v1:u", "{rusak");
  assert.deepEqual(muatObrolan("u"), []);
  simpanan.set("sajiola_asisten_v1:u", JSON.stringify([{ id: "1", judul: "x", waktu: "bukan", pesan: [] }, 5, null]));
  assert.deepEqual(muatObrolan("u"), []);
  for (let i = 0; i < 5; i++) simpanObrolan("u", [tanya(`n${i}`, "x".repeat(50))], {});
  batas = 500;
  assert.ok(simpanObrolan("u", [tanya("baru", "y".repeat(50))], {}));
  assert.equal(muatObrolan("u")[0].id, "baru");
  assert.ok(muatObrolan("u").length < 5);
  batas = 10;
  assert.equal(simpanObrolan("u", [tanya("z", "y")], {}), false);
});

test("saran mengikuti keadaan usaha", () => {
  const baru = susunSaran({ langkah: { tersisa: ["menu", "pengiriman"], ditutup: [], selesai: 0, semua: 9 }, tugas: [], menu: [] });
  assert.deepEqual(baru.slice(0, 2), ["Bantu saya memulai", "Bantu buat menu pertama saya"]);
  const jalan = susunSaran({ langkah: { tersisa: ["laporan"], ditutup: [], selesai: 9, semua: 9 }, tugas: [{ id: "pesanan" }], menu: [{ nama: "Nasi Box", deskripsi: "" }] });
  assert.deepEqual(jalan.slice(0, 2), ["Pesanan mana yang belum dijawab?", "Apa yang harus dimasak besok?"]);
  assert.ok(jalan.includes("Tulis deskripsi untuk Nasi Box"));
  assert.equal(baru.length, 5);
  assert.equal(new Set(jalan).size, 5);
});

test("jawaban diuraikan tanpa HTML dan tanpa tanda bintang sisa", () => {
  const b = uraikan("# Judul\nBesok **42 porsi**.\nSiapkan <b>dua</b>\n\n1. Nasi\n2. Lauk\n\n- [Menu](https://x.y)\n**belum tut");
  assert.deepEqual(b.map((x) => x.jenis), ["paragraf", "paragraf", "daftar", "daftar", "paragraf"]);
  assert.deepEqual(b[1].isi[1], { teks: "42 porsi", tebal: true });
  assert.equal(b[2].butir.length, 2);
  assert.equal(b[3].butir[0][0].teks, "Menu");
  assert.equal(b[4].isi[0].teks, "belum tut");
  assert.ok(JSON.stringify(b).includes("<b>dua</b>"));
  assert.deepEqual(uraikan(""), []);
});

test("tulisan AI menjadi HTML yang aman untuk editor", () => {
  assert.equal(
    keHtml('Nasi **hangat** & <img src=x onerror="a()">\n\n- Ayam\n- Sambal <b>\n\n1. Satu'),
    "<p>Nasi <strong>hangat</strong> &amp; &lt;img src=x onerror=&quot;a()&quot;&gt;</p><ul><li>Ayam</li><li>Sambal &lt;b&gt;</li></ul><ol><li>Satu</li></ol>",
  );
});
