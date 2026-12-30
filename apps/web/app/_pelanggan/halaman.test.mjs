// Jalankan: node --test app/_pelanggan/halaman.test.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";
import { paletWarna } from "./warna.ts";

registerHooks({ resolve: (s, k, lanjut) => { try { return lanjut(s, k); } catch (e) { if (s.startsWith(".")) return lanjut(`${s}.ts`, k); throw e; } } });
const { bacaHalaman, BAGIAN_MAKSIMAL, periksaHalaman } = await import("./halaman.ts");
const { dariTampilanLama, gantiTema, halamanDariTema, temaAwal } = await import("./tema-awal.ts");

const isi = {
  nama: "Toko Contoh",
  judul: "Masakan rumah",
  sambutan: "Selamat datang di dapur kami.",
  foto: "/assets/dapur.jpg",
};

const salin = (nilai) => JSON.parse(JSON.stringify(nilai));
const polos = (id, jenis, atur = {}) => ({ id, jenis, atur });
const mentah = (bagian, lain = {}) => ({
  versi: 1,
  tema: { warna: paletWarna[0].warna, huruf: "membulat" },
  kepala: polos("kepala", "kepala", { nama: "Toko Contoh" }),
  pengumuman: polos("pengumuman", "pengumuman"),
  bagian,
  ...lain,
});

for (const tema of temaAwal) {
  test(`tema ${tema.nama} bertahan utuh lewat simpanan JSON`, () => {
    const asli = halamanDariTema(tema.id, isi);
    assert.deepEqual(bacaHalaman(salin(asli)), asli);
  });
}

test("bukan data halaman menghasilkan null", () => {
  for (const nilai of [null, [], "x", {}, { ...salin(halamanDariTema("pintu", isi)), versi: 2 }]) {
    assert.equal(bacaHalaman(nilai), null, JSON.stringify(nilai));
  }
});

test("jenis bagian dan blok yang tidak dikenal dibuang, sisanya tetap urut", () => {
  const [, layanan, menu] = salin(halamanDariTema("pintu", isi)).bagian;
  const cara = {
    id: "cara-baru",
    jenis: "cara",
    atur: { judul: "Cara pesan" },
    blok: [
      { id: "b1", jenis: "langkah", atur: { judul: "Satu", teks: "Pertama" } },
      { id: "b2", jenis: "video", atur: {} },
      { id: "b3", jenis: "langkah", atur: { judul: "Tiga", teks: "Ketiga" } },
    ],
  };
  const hasil = bacaHalaman(
    mentah([polos("galeri-1", "galeri"), polos("pengumuman-2", "pengumuman"), layanan, cara, menu]),
  );
  assert.deepEqual(hasil.bagian.map((b) => b.id), ["layanan", "cara-baru", "menu"]);
  assert.deepEqual(hasil.bagian[1].blok.map((b) => [b.id, b.jenis]), [
    ["b1", "langkah"],
    ["b3", "langkah"],
  ]);
});

test("spanduk ganda dan foto berlebih dipotong sesuai maks", () => {
  const hasil = bacaHalaman(
    mentah([
      polos("sp-1", "spanduk"),
      polos("sp-2", "spanduk"),
      ...["f1", "f2", "f3", "f4", "f5", "f6"].map((id) => polos(id, "foto")),
    ]),
  );
  assert.deepEqual(hasil.bagian.filter((b) => b.jenis === "spanduk").map((b) => b.id), ["sp-1"]);
  assert.deepEqual(
    hasil.bagian.filter((b) => b.jenis === "foto").map((b) => b.id),
    ["f1", "f2", "f3", "f4", "f5"],
  );
});

test("jumlah bagian tidak melebihi BAGIAN_MAKSIMAL", () => {
  const jenis = ["spanduk", "layanan", "menu", "kategori", "keunggulan", "cara", "foto", "wilayah"];
  const banyak = Array.from({ length: 30 }, (_, n) => polos(`b-${n}`, jenis[n % jenis.length]));
  const hasil = bacaHalaman(mentah(banyak));
  assert.ok(hasil.bagian.length <= BAGIAN_MAKSIMAL, `${hasil.bagian.length} bagian`);
});

test("tanpa bagian menu, menu wajib ditambahkan", () => {
  const hasil = bacaHalaman(mentah([polos("layanan", "layanan")]));
  assert.deepEqual(hasil.bagian.find((b) => b.jenis === "menu"), {
    id: "menu-wajib",
    jenis: "menu",
    sembunyi: false,
    latar: "terang",
    atur: { judul: "Semua menu", gaya: "galeri" },
    blok: [],
  });
});

test("menu dan kepala tetap tampil meski sembunyi true, pengumuman boleh disembunyikan", () => {
  const hasil = bacaHalaman(
    mentah([{ ...polos("menu", "menu"), sembunyi: true }], {
      kepala: { ...polos("kepala", "kepala", { nama: "Toko Contoh" }), sembunyi: true },
      pengumuman: { ...polos("pengumuman", "pengumuman"), sembunyi: true },
    }),
  );
  assert.equal(hasil.kepala.sembunyi, false);
  assert.equal(hasil.bagian.find((b) => b.jenis === "menu").sembunyi, false);
  assert.equal(hasil.pengumuman.sembunyi, true);
});

test("id berbahaya, kosong, bukan teks, atau lebih dari 64 karakter dibuang", () => {
  const hasil = bacaHalaman(
    mentah([
      polos('a"]{}', "layanan"),
      polos("", "keunggulan"),
      polos(42, "wilayah"),
      polos("a".repeat(65), "kategori"),
      polos("a".repeat(64), "cara"),
      polos("ok", "kategori"),
    ]),
  );
  assert.deepEqual(hasil.bagian.map((b) => b.id), ["a".repeat(64), "ok", "menu-wajib"]);
});

test("id ganda dibuang, termasuk id blok yang sama dengan id bagian", () => {
  const hasil = bacaHalaman(
    mentah([
      polos("dup", "layanan"),
      polos("dup", "kategori"),
      {
        id: "cara",
        jenis: "cara",
        blok: [
          { id: 'x"', jenis: "langkah" },
          { id: "dup", jenis: "langkah" },
          { id: "l1", jenis: "langkah", atur: { judul: "A" } },
          { id: "l1", jenis: "langkah" },
        ],
      },
    ]),
  );
  assert.deepEqual(hasil.bagian.map((b) => b.id), ["dup", "cara", "menu-wajib"]);
  assert.deepEqual(hasil.bagian[1].blok.map((b) => b.id), ["l1"]);
});

test("menu wajib tidak memakai id yang sudah dipakai bagian lain", () => {
  const hasil = bacaHalaman(mentah([polos("menu-wajib", "layanan")]));
  const ids = hasil.bagian.map((b) => b.id);
  assert.equal(new Set(ids).size, ids.length, ids.join(","));
});

test("gambar yang tidak aman dikosongkan", () => {
  for (const logo of [
    "https://contoh.test/a.png",
    "data:image/svg+xml;base64,AAAA",
    "javascript:alert(1)",
  ]) {
    const hasil = bacaHalaman(
      mentah([], { kepala: polos("kepala", "kepala", { nama: "Toko", logo }) }),
    );
    assert.equal(hasil.kepala.atur.logo, "", logo);
  }
});

test("gambar yang sah diterima apa adanya", () => {
  for (const logo of [
    "/assets/a.png",
    "idb:abc-1",
    "data:image/png;base64,iVBORw0KGgo=",
  ]) {
    const hasil = bacaHalaman(
      mentah([], { kepala: polos("kepala", "kepala", { nama: "Toko", logo }) }),
    );
    assert.equal(hasil.kepala.atur.logo, logo);
  }
});

test("teks dipotong ke maks, pilihan asing kembali ke bawaan, kunci asing dibuang", () => {
  const hasil = bacaHalaman(
    mentah([polos("menu", "menu", { judul: "a".repeat(50), gaya: "lain", skrip: "x" })], {
      pengumuman: polos("pengumuman", "pengumuman", { teks: "a".repeat(200) }),
      kepala: polos("kepala", "kepala", { nama: "b".repeat(41), susunan: "lain" }),
    }),
  );
  assert.equal(hasil.pengumuman.atur.teks.length, 120);
  assert.equal(hasil.kepala.atur.nama.length, 40);
  assert.equal(hasil.kepala.atur.susunan, "kiri");
  assert.deepEqual(hasil.bagian.find((b) => b.jenis === "menu").atur, {
    judul: "a".repeat(40),
    gaya: "galeri",
  });
});

test("isian bukan teks dan tujuan tombol asing kembali ke bawaan", () => {
  const hasil = bacaHalaman(
    mentah(
      [
        {
          id: "sp",
          jenis: "spanduk",
          blok: [
            { id: "tb", jenis: "tombol", atur: { teks: "Pesan", tujuan: "https://luar.test", gaya: "x" } },
          ],
        },
      ],
      { kepala: polos("kepala", "kepala", { nama: 5 }) },
    ),
  );
  assert.equal(hasil.kepala.atur.nama, "Toko Anda");
  assert.deepEqual(hasil.bagian[0].blok[0].atur, { teks: "Pesan", tujuan: "menu", gaya: "penuh" });
});

test("warna yang memuat CSS sisipan kembali ke palet pertama", () => {
  const hasil = bacaHalaman(
    mentah([], {
      tema: {
        warna: { gelap: "red;}body{display:none", langganan: "#cfe3a6", acara: "#f7c948" },
        huruf: "membulat",
      },
    }),
  );
  assert.deepEqual(hasil.tema.warna, paletWarna[0].warna);
});

test("huruf asing kembali ke membulat, huruf yang dikenal tetap", () => {
  const asing = bacaHalaman(mentah([], { tema: { warna: paletWarna[2].warna, huruf: "lain" } }));
  const dikenal = bacaHalaman(mentah([], { tema: { warna: paletWarna[2].warna, huruf: "tegas" } }));
  assert.equal(asing.tema.huruf, "membulat");
  assert.equal(dikenal.tema.huruf, "tegas");
});

test("latar yang tidak diizinkan jenis bagian kembali ke latarAwal", () => {
  const hasil = bacaHalaman(
    mentah(
      [{ ...polos("menu", "menu"), latar: "gelap" }],
      {
        pengumuman: { ...polos("pengumuman", "pengumuman"), latar: "terang" },
        kepala: { ...polos("kepala", "kepala", { nama: "Toko" }), latar: "kedua" },
      },
    ),
  );
  assert.equal(hasil.pengumuman.latar, "gelap");
  assert.equal(hasil.kepala.latar, "terang");
  assert.equal(hasil.bagian.find((b) => b.jenis === "menu").latar, "terang");
});

test("tampilan lama terbawa: nama, logo, tagline, sambutan, warna, banner, dan tata letak daftar", () => {
  const hasil = bacaHalaman(
    dariTampilanLama(
      {
        nama: "Warung Lama",
        logo: "/assets/logo.png",
        tagline: "Masakan rumah",
        sambutan: "Selamat datang",
        warna: { gelap: "#5c1420", langganan: "#f6c4b0", acara: "#f4a340" },
        banner: "/assets/banner.jpg",
        tataLetak: "daftar",
      },
      isi,
    ),
  );
  assert.equal(hasil.kepala.atur.nama, "Warung Lama");
  assert.equal(hasil.kepala.atur.logo, "/assets/logo.png");
  assert.deepEqual(hasil.tema.warna, { gelap: "#5c1420", langganan: "#f6c4b0", acara: "#f4a340" });
  const spanduk = hasil.bagian.find((b) => b.jenis === "spanduk");
  assert.equal(spanduk.atur.foto, "/assets/banner.jpg");
  assert.equal(spanduk.atur.susunan, "belah");
  assert.deepEqual(spanduk.blok.slice(0, 2).map((b) => b.atur.teks), ["Masakan rumah", "Selamat datang"]);
  assert.equal(hasil.bagian.find((b) => b.jenis === "menu").atur.gaya, "baris");
});

test("tampilan lama yang rusak tidak melempar kesalahan", () => {
  for (const rusak of [null, "x", { warna: 1 }]) {
    assert.doesNotThrow(() => bacaHalaman(dariTampilanLama(rusak, isi)), JSON.stringify(rusak));
  }
  assert.equal(bacaHalaman(dariTampilanLama(null, isi)), null);
  assert.equal(bacaHalaman(dariTampilanLama("x", isi)), null);
  const dariWarnaRusak = bacaHalaman(dariTampilanLama({ warna: 1 }, isi));
  assert.deepEqual(dariWarnaRusak.tema.warna, paletWarna[0].warna);
});

test("nama toko kosong atau hanya spasi ditolak", () => {
  for (const nama of ["", "   "]) {
    assert.deepEqual(periksaHalaman(halamanDariTema("pintu", { ...isi, nama })), [
      { id: "kepala", kunci: "nama", pesan: "Isi nama toko." },
    ]);
  }
  assert.deepEqual(periksaHalaman(halamanDariTema("pintu", isi)), []);
});

test("tulisan contoh tidak boleh terbit, kecuali disembunyikan atau dikosongkan", () => {
  const halaman = (atur, lain = {}) =>
    bacaHalaman(
      mentah([
        { id: "alasan", jenis: "keunggulan", ...lain, blok: [{ id: "p1", jenis: "poin", atur }] },
      ]),
    );
  assert.deepEqual(
    periksaHalaman(halaman({})).map((t) => [t.id, t.kunci]),
    [["p1", "judul"], ["p1", "teks"]],
  );
  assert.deepEqual(periksaHalaman(halaman({}, { sembunyi: true })), []);
  assert.deepEqual(periksaHalaman(halaman({ judul: "Dimasak pagi", teks: "" })), []);
});

test("tema.gerak asing atau hilang kembali ke hidup, tenang tetap", () => {
  const asli = halamanDariTema("pintu", isi);
  const dengan = (gerak) => ({ ...salin(asli), tema: { ...salin(asli.tema), gerak } });
  assert.equal(bacaHalaman(dengan("lain")).tema.gerak, "hidup");
  assert.equal(bacaHalaman(dengan(undefined)).tema.gerak, "hidup");
  const hilang = salin(asli);
  delete hilang.tema.gerak;
  assert.equal(bacaHalaman(hilang).tema.gerak, "hidup");
  assert.equal(bacaHalaman(dengan("tenang")).tema.gerak, "tenang");
});

test("teks berjalan dipotong 80 huruf dan paling banyak dua bagian", () => {
  const hasil = bacaHalaman(
    mentah([
      polos("j1", "berjalan", { teks: "a".repeat(100) }),
      polos("j2", "berjalan", { teks: "Kedua" }),
      polos("j3", "berjalan", { teks: "Ketiga" }),
    ]),
  );
  const berjalan = hasil.bagian.filter((b) => b.jenis === "berjalan");
  assert.deepEqual(berjalan.map((b) => b.id), ["j1", "j2"]);
  assert.equal(berjalan[0].atur.teks, "a".repeat(80));
  assert.equal(berjalan[1].atur.teks, "Kedua");
});

test("menu.gaya galeri dan spanduk.susunan layar bertahan lewat simpanan", () => {
  const asli = halamanDariTema("etalase", isi);
  const hasil = bacaHalaman(salin(asli));
  assert.equal(hasil.bagian.find((b) => b.jenis === "menu").atur.gaya, "galeri");
  assert.equal(hasil.bagian.find((b) => b.jenis === "spanduk").atur.susunan, "layar");
});

test("kategori.gaya asing kembali ke kartu, baris tetap", () => {
  const hasil = (gaya) =>
    bacaHalaman(mentah([polos("kategori", "kategori", { gaya })])).bagian.find(
      (b) => b.jenis === "kategori",
    ).atur.gaya;
  assert.equal(hasil("lain"), "kartu");
  assert.equal(hasil("baris"), "baris");
});

test("semua tema awal lolos periksaHalaman tanpa temuan", () => {
  for (const tema of temaAwal) {
    assert.deepEqual(periksaHalaman(halamanDariTema(tema.id, isi)), [], tema.id);
  }
});

test("ganti tema membawa isi pemilik dan tidak mengubah halaman lama", () => {
  const fotoPemilik = "data:image/webp;base64,AAAA";
  const lama = halamanDariTema("etalase", { ...isi, sambutan: "Salam kami", foto: fotoPemilik });
  lama.pengumuman.atur.teks = "Libur Jumat";
  const sebelum = salin(lama);
  for (const tema of temaAwal) {
    const baru = gantiTema(lama, tema.id);
    const spanduk = baru.bagian.find((b) => b.jenis === "spanduk");
    const teks = (jenis) => spanduk.blok.find((b) => b.jenis === jenis).atur.teks;
    assert.equal(baru.pengumuman.atur.teks, "Libur Jumat");
    assert.deepEqual(baru.kepala, lama.kepala);
    assert.equal(teks("judul"), isi.judul);
    assert.equal(teks("teks"), "Salam kami");
    if (tema.id !== "pintu") assert.equal(spanduk.atur.foto, fotoPemilik);
    assert.equal(baru.tema.huruf, tema.huruf);
  }
  assert.deepEqual(lama, sebelum);
  // Foto bawaan tema lama diganti foto bawaan tema baru.
  const bawaan = gantiTema(halamanDariTema("etalase", { ...isi, foto: undefined }), "dapur");
  assert.equal(bawaan.bagian[0].atur.foto, "/assets/toko/dapur.webp");
});
