// Jalankan: node --test app/_usaha/langganan.test.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { beforeEach, test } from "node:test";

// Berkas _usaha saling mengimpor tanpa akhiran, seperti yang diminta Next.
registerHooks({
  resolve: (alamat, konteks, lanjut) =>
    lanjut(/^\.\/[\w-]+$/.test(alamat) ? `${alamat}.ts` : alamat, konteks),
});
const {
  akhiriLangganan,
  aturBatas,
  aturJadwal,
  aturTanggal,
  batalkanTanda,
  buatLangganan,
  gantiMenu,
  jadwalLangganan,
  jedaLangganan,
  kunciLangganan,
  lanjutkanLangganan,
  muatLangganan,
  perkiraanHabis,
  perluDicek,
  ringkasBeberapaHari,
  ringkasHari,
  sisaJatah,
  statusLangganan,
  tambahPorsi,
  tandaiKirim,
  tanggalTerbuka,
  tarikDariPesanan,
} = await import("./langganan.ts");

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

// 4 Januari 2027 adalah hari Senin. Batas awal pukul 18.00 sehari sebelumnya.
const jam = (tanggal, pukul = "09:00") => new Date(`${tanggal}T${pukul}`);
const SEBELUM = jam("2027-01-02");
const kerja = [1, 2, 3, 4, 5];

function buat(ubah = {}, jadwal = {}) {
  const { id, galat } = buatLangganan(
    U,
    {
      pelanggan: { nama: "Siti", noHp: "0812" },
      tujuan: { penerima: "Siti", noHp: "0812", alamatLengkap: "Jl. Uji", patokan: "" },
      catatan: "",
      paket: { menuId: "a", nama: "Ayam panggang" },
      jatah: 20,
      jadwal: { mulai: "2027-01-04", hari: kerja, porsi: 1, jam: "11:30", ...jadwal },
      ...ubah,
    },
    SEBELUM,
  );
  assert.equal(galat, null);
  return id;
}
const ambil = (id) => muatLangganan(U).langganan.find((l) => l.id === id);
const jadwal = (id, sampai, kini = SEBELUM) =>
  jadwalLangganan(ambil(id), muatLangganan(U).batas, sampai, kini);
const kirim = (id, sampai, kini) =>
  jadwal(id, sampai, kini)
    .filter((j) => j.keadaan === "kirim")
    .map((j) => `${j.tanggal.slice(5)}:${j.porsi}`);
const berhasil = (hasil) => assert.equal(hasil.galat, null);

test("20 jatah, 7 porsi terkirim, sisanya 13", () => {
  const id = buat({}, { porsi: 7 });
  berhasil(tandaiKirim(U, [id], "2027-01-04", { status: "Terkirim" }, jam("2027-01-04")));
  assert.equal(sisaJatah(ambil(id)), 13);
});

test("jadwal mengikuti hari kirim dan berhenti saat jatah habis", () => {
  const id = buat({ jatah: 12 }, { porsi: 5 });
  assert.deepEqual(kirim(id, "2027-02-01"), ["01-04:5", "01-05:5", "01-06:2"]);
  assert.equal(perkiraanHabis(ambil(id), [], SEBELUM), "2027-01-06");
  const biasa = buat({ jatah: 6 });
  assert.equal(kirim(biasa, "2027-02-01").at(-1), "01-11:1");
});

test("jeda menghentikan yang belum terkunci, yang terkunci tetap dikirim", () => {
  const id = buat();
  // Senin malam: Selasa sudah terkunci pukul 18.00, Rabu belum.
  berhasil(jedaLangganan(U, id, jam("2027-01-04", "19:00")));
  assert.equal(statusLangganan(ambil(id)), "Dijeda");
  assert.deepEqual(kirim(id, "2027-01-15"), ["01-04:1", "01-05:1"]);
  berhasil(lanjutkanLangganan(U, id, jam("2027-01-07", "19:00")));
  // Rabu sampai Jumat tetap tidak dikirim walau sudah dilanjutkan.
  assert.deepEqual(kirim(id, "2027-01-12"), ["01-04:1", "01-05:1", "01-11:1", "01-12:1"]);
  assert.equal(sisaJatah(ambil(id)), 20);
});

test("tepat pada jam batas jadwal sudah terkunci", () => {
  const id = buat();
  berhasil(jedaLangganan(U, id, jam("2027-01-04", "18:00")));
  assert.deepEqual(kirim(id, "2027-01-08"), ["01-04:1", "01-05:1"]);
  assert.match(aturTanggal(U, id, "2027-01-05", 0, jam("2027-01-04", "18:00")).galat, /terkunci/);
  berhasil(aturTanggal(U, id, "2027-01-05", 0, jam("2027-01-04", "17:59")));
});

test("melewati, menambah, dan mengembalikan satu tanggal", () => {
  const id = buat({ jatah: 6 });
  berhasil(aturTanggal(U, id, "2027-01-05", 0, SEBELUM));
  berhasil(aturTanggal(U, id, "2027-01-09", 4, SEBELUM));
  assert.deepEqual(kirim(id, "2027-01-20"), ["01-04:1", "01-06:1", "01-07:1", "01-08:1", "01-09:2"]);
  assert.equal(jadwal(id, "2027-01-05").at(-1).keadaan, "dilewati");
  berhasil(aturTanggal(U, id, "2027-01-05", null, SEBELUM));
  assert.equal(jadwal(id, "2027-01-05").at(-1).keadaan, "kirim");
});

test("ganti hari dan porsi tidak mengubah jadwal yang terkunci", () => {
  const id = buat();
  const isiBaru = { mulai: "", hari: [2, 4], porsi: 3, jam: "17:00" };
  berhasil(aturJadwal(U, id, isiBaru, jam("2027-01-05", "20:00")));
  assert.deepEqual(kirim(id, "2027-01-12"), ["01-04:1", "01-05:1", "01-06:1", "01-07:3", "01-12:3"]);
  assert.equal(jadwal(id, "2027-01-06").at(-1).jam, "11:30");
});

test("gagal karena usaha mengembalikan jatah tanpa mengisi tanggal yang lewat", () => {
  const id = buat({ jatah: 2 });
  berhasil(tandaiKirim(U, [id], "2027-01-05", { status: "Terkirim" }, jam("2027-01-05")));
  const telat = jam("2027-01-11");
  berhasil(tandaiKirim(U, [id], "2027-01-04", { status: "Gagal", alasan: "Kurir sakit", hangus: false }, telat));
  assert.equal(sisaJatah(ambil(id)), 1);
  assert.equal(statusLangganan(ambil(id)), "Aktif");
  assert.deepEqual(kirim(id, "2027-01-20", telat), ["01-04:1", "01-05:1", "01-12:1"]);
});

test("gagal karena pelanggan menghanguskan jatah hanya bila diputuskan", () => {
  const id = buat({ jatah: 2 });
  assert.match(tandaiKirim(U, [id], "2027-01-04", { status: "Gagal", alasan: " ", hangus: true }, jam("2027-01-04")).galat, /alasan/);
  berhasil(tandaiKirim(U, [id], "2027-01-04", { status: "Gagal", alasan: "Tidak di rumah", hangus: true }, jam("2027-01-04")));
  assert.equal(sisaJatah(ambil(id)), 1);
  assert.deepEqual(kirim(id, "2027-01-20"), ["01-04:1", "01-05:1"]);
});

test("satu kiriman hanya memakai jatah sekali dan tidak bisa ditandai lebih awal", () => {
  const id = buat();
  assert.match(tandaiKirim(U, [id], "2027-01-05", { status: "Terkirim" }, jam("2027-01-04")).galat, /hari kirim/);
  berhasil(tandaiKirim(U, [id], "2027-01-04", { status: "Terkirim" }, jam("2027-01-04")));
  assert.match(tandaiKirim(U, [id], "2027-01-04", { status: "Terkirim" }, jam("2027-01-04")).galat, /sudah ditandai/);
  assert.equal(sisaJatah(ambil(id)), 19);
  berhasil(batalkanTanda(U, [id], "2027-01-04"));
  assert.equal(sisaJatah(ambil(id)), 20);
});

test("menandai banyak kiriman: satu salah, semua batal", () => {
  const a = buat();
  const b = buat({}, { hari: [2] });
  assert.match(tandaiKirim(U, [a, b], "2027-01-04", { status: "Terkirim" }, jam("2027-01-04")).galat, /Tidak ada kiriman/);
  assert.equal(sisaJatah(ambil(a)), 20);
});

test("tambah porsi setelah habis tidak membuka tanggal yang sudah lewat", () => {
  const id = buat({ jatah: 1 });
  berhasil(tandaiKirim(U, [id], "2027-01-04", { status: "Terkirim" }, jam("2027-01-04")));
  assert.equal(statusLangganan(ambil(id)), "Selesai");
  berhasil(tambahPorsi(U, id, 2, jam("2027-01-13")));
  assert.equal(statusLangganan(ambil(id)), "Aktif");
  assert.deepEqual(kirim(id, "2027-02-01", jam("2027-01-13")), ["01-04:1", "01-14:1", "01-15:1"]);
});

test("berhenti menyisakan kiriman yang terkunci dan riwayatnya", () => {
  const id = buat();
  berhasil(akhiriLangganan(U, id, "Pindah kota", jam("2027-01-04", "19:00")));
  assert.equal(statusLangganan(ambil(id)), "Berhenti");
  assert.deepEqual(kirim(id, "2027-01-20"), ["01-04:1", "01-05:1"]);
  assert.match(tambahPorsi(U, id, 5).galat, /berhenti/);
  assert.match(lanjutkanLangganan(U, id).galat, /tidak sedang/);
});

test("ganti jam batas tidak mengubah jadwal yang sudah terkunci", () => {
  const id = buat();
  berhasil(jedaLangganan(U, id, jam("2027-01-04", "15:00")));
  const sebelum = kirim(id, "2027-01-12");
  assert.deepEqual(sebelum, ["01-04:1"]);
  berhasil(aturBatas(U, "12:00", jam("2027-01-04", "20:00")));
  assert.deepEqual(kirim(id, "2027-01-12"), sebelum);
  const { batas } = muatLangganan(U);
  assert.deepEqual(batas, [{ berlaku: "2027-01-06", jam: "12:00" }]);
  assert.equal(tanggalTerbuka(batas, jam("2027-01-05", "13:00")), "2027-01-07");
});

test("ringkasan dapur menghitung porsi, pantangan, dan menu pengganti", () => {
  buat({ catatan: "Tanpa kacang" }, { porsi: 2 });
  buat({ catatan: "tanpa kacang " });
  const lewat = buat();
  const jeda = buat();
  buat({ paket: { menuId: "b", nama: "Ikan" } }, { porsi: 9 });
  berhasil(aturTanggal(U, lewat, "2027-01-04", 0, SEBELUM));
  berhasil(jedaLangganan(U, jeda, SEBELUM));
  berhasil(gantiMenu(U, "2027-01-04", "a", "Empal", SEBELUM));
  const hari = ringkasHari(muatLangganan(U), "2027-01-04", SEBELUM);
  assert.deepEqual([hari.porsi, hari.kiriman.length, hari.dilewati, hari.dijeda], [12, 3, 1, 1]);
  assert.deepEqual(hari.dapur.map((d) => [d.menu, d.porsi]), [["Ikan", 9], ["Empal", 3]]);
  assert.equal(hari.dapur[1].catatan[0].porsi, 3);
  assert.equal(ringkasHari(muatLangganan(U), "2027-01-05", SEBELUM).dapur[1].menu, "Ayam panggang");
  assert.match(gantiMenu(U, "2027-01-04", "a", null, jam("2027-01-03", "18:00")).galat, /terkunci/);
});

const pesanan = (ubah = {}) => ({
  id: "psn-1",
  nomor: 1001,
  dibuat: "2027-01-01T00:00:00.000Z",
  status: "Diterima",
  pemesan: { nama: "Siti", noHp: "0812", email: "" },
  tujuan: { penerima: "Siti", noHp: "0812", alamatLengkap: "Jl. Uji", patokan: "", latitude: "", longitude: "" },
  tanggal: "2027-01-04",
  jam: "11:30",
  catatan: "Tanpa kacang",
  caraBayar: null,
  paket: [
    { menuId: "a", nama: "Harian", layanan: "Langganan", hargaPerPorsi: 28000, jumlahPorsi: 20, catatan: "" },
    { menuId: "c", nama: "Prasmanan", layanan: "Katering Acara", hargaPerPorsi: 75000, jumlahPorsi: 50, catatan: "" },
  ],
  ongkir: 0,
  dp: null,
  alasan: "",
  ...ubah,
});

test("ringkasan beberapa hari sama dengan jadwal tiap harinya", () => {
  const a = buat();
  buat({ jatah: 3 }, { mulai: "2027-01-06", hari: [3, 4, 5, 6], porsi: 2 });
  buat({ paket: { menuId: "b", nama: "Ikan" } }, { jam: "08:00" });
  const kini = jam("2027-01-06", "20:00");
  berhasil(tandaiKirim(U, [a], "2027-01-06", { status: "Terkirim" }, kini));
  berhasil(aturTanggal(U, a, "2027-01-08", 3, kini));
  const data = muatLangganan(U);
  // Termasuk hari sebelum mulai, akhir pekan, dan urutan yang tidak berurutan.
  const tanggal = ["2027-01-08", "2027-01-03", "2027-01-06", "2027-01-07", "2027-01-09", "2027-01-20"];
  const hasil = ringkasBeberapaHari(data, tanggal, kini);
  for (const [i, t] of tanggal.entries()) {
    const harusnya = data.langganan.flatMap((l) =>
      jadwalLangganan(l, data.batas, t, kini).filter(
        (j) => j.tanggal === t && j.keadaan === "kirim",
      ),
    );
    assert.equal(hasil[i].kiriman.length, harusnya.length, t);
    assert.equal(hasil[i].porsi, harusnya.reduce((n, j) => n + j.porsi, 0), t);
    assert.deepEqual(hasil[i], ringkasHari(data, t, kini));
  }
  assert.ok(hasil[0].porsi > 3 && hasil[1].porsi === 0);
  assert.deepEqual(ringkasBeberapaHari(data, [], kini), []);
});

test("pesanan langganan yang diterima ditarik sekali dan menunggu jadwal", () => {
  berhasil(tarikDariPesanan(U, [pesanan(), pesanan({ id: "psn-2", status: "Menunggu konfirmasi" })], SEBELUM));
  berhasil(tarikDariPesanan(U, [pesanan()], SEBELUM));
  const { langganan } = muatLangganan(U);
  assert.equal(langganan.length, 1);
  const [l] = langganan;
  assert.deepEqual([l.nomorPesanan, l.jatahAwal, l.catatan, statusLangganan(l)], [1001, 20, "Tanpa kacang", "Perlu jadwal"]);
  assert.deepEqual(perluDicek(muatLangganan(U), SEBELUM).map((p) => p.jenis), ["jadwal"]);
  assert.match(aturJadwal(U, l.id, { mulai: "2027-01-01", hari: [1], porsi: 1, jam: "11:30" }, SEBELUM).galat, /tanggal mulai/);
  berhasil(aturJadwal(U, l.id, { mulai: "2027-01-04", hari: [1], porsi: 1, jam: "11:30" }, SEBELUM));
  assert.equal(statusLangganan(muatLangganan(U).langganan[0]), "Aktif");
});

test("yang perlu dicek: kiriman lewat dan jatah hampir habis", () => {
  const id = buat({ jatah: 3 });
  const kini = jam("2027-01-06");
  buat();
  berhasil(tandaiKirim(U, [id], "2027-01-04", { status: "Terkirim" }, kini));
  assert.deepEqual(
    perluDicek(muatLangganan(U), kini).map((p) => [p.jenis, p.tanggal ?? p.sisa, p.jumlah]),
    [
      ["belum ditandai", "2027-01-04", 1],
      ["belum ditandai", "2027-01-05", 2],
      ["hampir habis", 2, undefined],
    ],
  );
});

test("isian salah ditolak", () => {
  const dasar = {
    pelanggan: { nama: "Siti", noHp: "" },
    tujuan: { penerima: "", noHp: "", alamatLengkap: "Jl. Uji", patokan: "" },
    catatan: "",
    paket: { menuId: "a", nama: "Ayam" },
    jatah: 5,
    jadwal: { mulai: "2027-01-04", hari: [1], porsi: 1, jam: "11:30" },
  };
  const galat = (ubah) => buatLangganan(U, { ...dasar, ...ubah }, SEBELUM).galat;
  assert.match(galat({ pelanggan: { nama: " ", noHp: "" } }), /nama/);
  const tanpaAlamat = { tujuan: { ...dasar.tujuan, alamatLengkap: " " } };
  assert.match(galat(tanpaAlamat), /alamat/);
  assert.match(galat({ ...tanpaAlamat, paket: { menuId: "", nama: "" } }), /paket/);
  assert.match(galat({ jatah: Number.NaN }), /jatah/);
  assert.match(galat({ jatah: 1.5 }), /jatah/);
  assert.match(galat({ jadwal: { ...dasar.jadwal, hari: [] } }), /hari/);
  assert.match(galat({ jadwal: { ...dasar.jadwal, mulai: "2027-02-31" } }), /mulai/);
  assert.match(galat({ jadwal: { ...dasar.jadwal, jam: "25:00" } }), /jam/);
  assert.equal(muatLangganan(U).langganan.length, 0);
});

test("data rusak dilewati tanpa dihapus, penyimpanan penuh tidak mengaku berhasil", () => {
  const id = buat();
  const data = JSON.parse(isi.get(kunciLangganan(U)));
  data.langganan.push({ id: "rusak" });
  data.batas = [{ berlaku: "x", jam: "18:00" }];
  isi.set(kunciLangganan(U), JSON.stringify(data));
  assert.equal(muatLangganan(U).langganan.length, 1);
  assert.deepEqual(muatLangganan(U).batas, []);
  berhasil(jedaLangganan(U, id, SEBELUM));
  assert.equal(JSON.parse(isi.get(kunciLangganan(U))).langganan.length, 2);
  penuh = true;
  assert.match(lanjutkanLangganan(U, id, SEBELUM).galat, /Belum tersimpan/);
  isi.set(kunciLangganan(U), "{rusak");
  assert.deepEqual(muatLangganan(U), { batas: [], menu: [], langganan: [] });
});
