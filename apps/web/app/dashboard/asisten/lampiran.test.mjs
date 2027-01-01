// Jalankan: node --test app/dashboard/asisten/lampiran.test.mjs
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

registerHooks({ resolve: (s, k, lanjut) => { try { return lanjut(s, k); } catch (e) { if (s.startsWith(".")) return lanjut(`${s}.ts`, k); throw e; } } });
const { bacaBerkas, TEKS_MAKSIMAL } = await import("./berkas-teks.ts");
const { keBagian, lampiranDari } = await import("./lampiran.ts");
const { susunKiriman } = await import("./kiriman.ts");
const { judulObrolan } = await import("./riwayat.ts");

/** Zip tanpa pemadatan, cukup untuk menyerupai berkas Excel dan Word. */
function zip(isi) {
  const lokal = [], pusat = [];
  let letak = 0;
  for (const [nama, teks] of Object.entries(isi)) {
    const n = Buffer.from(nama), t = Buffer.from(teks);
    const a = Buffer.alloc(30), b = Buffer.alloc(46);
    a.writeUInt32LE(0x04034b50, 0); a.writeUInt32LE(t.length, 18); a.writeUInt32LE(t.length, 22); a.writeUInt16LE(n.length, 26);
    b.writeUInt32LE(0x02014b50, 0); b.writeUInt32LE(t.length, 20); b.writeUInt32LE(t.length, 24); b.writeUInt16LE(n.length, 28); b.writeUInt32LE(letak, 42);
    lokal.push(a, n, t); pusat.push(b, n); letak += 30 + n.length + t.length;
  }
  const p = Buffer.concat(pusat), z = Buffer.alloc(22);
  z.writeUInt32LE(0x06054b50, 0); z.writeUInt16LE(pusat.length / 2, 10); z.writeUInt32LE(p.length, 12); z.writeUInt32LE(letak, 16);
  return Buffer.concat([...lokal, p, z]);
}

test("Excel: teks, angka, kolom kosong, dan tanggal terbaca benar", async () => {
  const data = zip({
    "xl/sharedStrings.xml": "<sst><si><t>Beras &amp; ketan</t></si><si><r><t>Te</t></r><r><t>lur</t></r></si></sst>",
    "xl/styles.xml": '<styleSheet><numFmts><numFmt numFmtId="170" formatCode="[$-421]dd\\ mmmm\\ yyyy"/><numFmt numFmtId="171" formatCode="&quot;Rp&quot;#,##0"/></numFmts><cellXfs count="4"><xf numFmtId="0"/><xf numFmtId="170"/><xf numFmtId="20"/><xf numFmtId="171"/></cellXfs></styleSheet>',
    "xl/worksheets/sheet2.xml": '<worksheet><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Kedua</t></is></c></row></sheetData></worksheet>',
    "xl/worksheets/sheet1.xml": '<worksheet><sheetData><row r="1"/><row r="2"><c r="A2" t="s"><v>0</v></c><c r="B2" s="3"/><c r="C2" s="3"><v>25000</v></c></row><row r="3"><c r="A3" t="s"><v>1</v></c><c r="C3" s="1" t="n"><v>46388</v></c><c r="D3" s="2"><v>0.5</v></c></row></sheetData></worksheet>',
  });
  assert.equal(
    await bacaBerkas(new File([data], "Belanja.XLSX")),
    "Lembar 1:\nBeras & ketan |  | 25000\nTelur |  | 2027-01-01 | 12:00\n\nLembar 2:\nKedua",
  );
});

test("Word: paragraf dan tabel terbaca, tulisan yang dihapus tidak", async () => {
  const data = zip({
    "word/document.xml":
      '<w:document><w:p><w:pPr/><w:r><w:t xml:space="preserve">Menu </w:t></w:r><w:r><w:t>baru</w:t></w:r><w:del><w:r><w:delText>LAMA</w:delText></w:r></w:del></w:p><w:tbl><w:tr><w:tc><w:p><w:r><w:t>Nasi</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>Rp1</w:t></w:r></w:p></w:tc></w:tr></w:tbl></w:document>',
  });
  assert.equal(await bacaBerkas(new File([data], "a.docx")), "Menu baru\nNasi  | Rp1  |");
});

test("CSV dibaca apa adanya, yang panjang dipotong dan diberi tahu", async () => {
  assert.equal(await bacaBerkas(new File(["\ufeffnama;harga\r\nNasi;5000"], "a.csv")), "nama;harga\nNasi;5000");
  const teks = await bacaBerkas(new File(["a".repeat(TEKS_MAKSIMAL + 9)], "a.txt"));
  assert.match(teks, /\[Dipotong/);
});

test("berkas yang tidak bisa dibaca dijelaskan", async () => {
  await assert.rejects(bacaBerkas(new File(["x"], "a.pdf")), /tangkapan layar/);
  await assert.rejects(bacaBerkas(new File(["x"], "a.xls")), /\.xlsx/);
  await assert.rejects(bacaBerkas(new File(["x"], "a.exe")), /Pakai gambar/);
  await assert.rejects(bacaBerkas(new File(["bukan zip sama sekali, sungguh"], "a.xlsx")), /rusak/);
  await assert.rejects(bacaBerkas(new File(["  "], "a.txt")), /Tidak ada tulisan/);
});

const gambar = (n) => ({ jenis: "gambar", nama: `${n}.png`, alamat: `idb:${n}`, lebar: 10, tinggi: 10 });
const tanya = (id, ...l) => ({ id, role: "user", parts: [...l.map(keBagian), { type: "text", text: id }] });

test("gambar terbaru dikirim utuh, yang lama diganti keterangan", () => {
  const hasil = susunKiriman([tanya("a", gambar(1), gambar(2)), tanya("b", gambar(3), gambar(4), gambar(5))], {});
  assert.deepEqual(hasil[0].parts.map((b) => b.type), ["text", "data-lampiran", "text"]);
  assert.match(hasil[0].parts[0].text, /1\.png.*tidak ikut/);
  assert.equal(hasil[1].parts.filter((b) => b.type === "data-lampiran").length, 3);
});

test("isi berkas menjadi teks selama jatahnya cukup", () => {
  const berkas = (n) => ({ jenis: "berkas", nama: `${n}.csv`, isi: "x".repeat(20_000) });
  const [lama, baru] = susunKiriman([tanya("a", berkas(1)), tanya("b", berkas(2))], {});
  assert.match(lama.parts[0].text, /tidak ikut/);
  assert.match(baru.parts[0].text, /^Isi berkas "2\.csv":\nxxx/);
});

test("simpanan rusak diabaikan, judul memakai nama berkas bila tanpa tulisan", () => {
  for (const data of [null, {}, { jenis: "gambar", nama: "a", alamat: "https://luar", lebar: 1, tinggi: 1 }, { jenis: "berkas", nama: "a" }]) {
    assert.equal(lampiranDari({ type: "data-lampiran", data }), null);
  }
  assert.equal(judulObrolan([{ id: "1", role: "user", parts: [keBagian(gambar(7))] }]), "7.png");
});
