// Membaca isi berkas di browser, supaya yang dikirim ke AI hanya tulisannya.

/** Lebih dari ini dipotong, supaya percakapannya tetap muat. */
export const TEKS_MAKSIMAL = 24_000;
const ISI_ZIP_MAKSIMAL = 20_000_000;

const entitas: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const polos = (xml: string) =>
  xml
    .replace(/<[^>]*>/g, "")
    .replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (utuh, heks, angka, nama) =>
      heks || angka
        ? String.fromCodePoint(Math.min(parseInt(heks ?? angka, heks ? 16 : 10), 0x10ffff))
        : (entitas[nama] ?? utuh),
    );

/** Berkas Excel dan Word adalah zip berisi XML. */
async function bacaZip(data: ArrayBuffer, perlu: (nama: string) => boolean) {
  const d = new DataView(data);
  let akhir = data.byteLength - 22;
  while (akhir >= 0 && d.getUint32(akhir, true) !== 0x06054b50) akhir--;
  if (akhir < 0) throw new Error("bukan zip");
  const hasil = new Map<string, string>();
  let p = d.getUint32(akhir + 16, true);
  for (let sisa = d.getUint16(akhir + 10, true); sisa > 0; sisa--) {
    const panjangNama = d.getUint16(p + 28, true);
    const nama = new TextDecoder().decode(new Uint8Array(data, p + 46, panjangNama));
    if (perlu(nama)) {
      if (d.getUint32(p + 24, true) > ISI_ZIP_MAKSIMAL) throw new Error("terlalu besar");
      const lokal = d.getUint32(p + 42, true);
      const mulai = lokal + 30 + d.getUint16(lokal + 26, true) + d.getUint16(lokal + 28, true);
      const isi = new Blob([new Uint8Array(data, mulai, d.getUint32(p + 20, true))]);
      const aliran =
        d.getUint16(p + 10, true) === 0
          ? isi.stream()
          : isi.stream().pipeThrough(new DecompressionStream("deflate-raw"));
      hasil.set(nama, await new Response(aliran).text());
    }
    p += 46 + panjangNama + d.getUint16(p + 30, true) + d.getUint16(p + 32, true);
  }
  return hasil;
}

const semua = (xml: string, pola: RegExp) => [...xml.matchAll(pola)];

/** Excel menyimpan tanggal sebagai jumlah hari sejak 30 Desember 1899. */
function keWaktu(nilai: number, jenis: "tanggal" | "jam") {
  const iso = new Date(Math.round((nilai - 25_569) * 86_400_000)).toISOString();
  const jam = iso.slice(11, 16);
  if (jenis === "jam") return jam;
  return nilai % 1 ? `${iso.slice(0, 10)} ${jam}` : iso.slice(0, 10);
}

/** Gaya sel yang berarti tanggal atau jam, menurut urutannya di berkas. */
function gayaWaktu(xml: string) {
  const buatan = new Map(
    semua(xml, /<numFmt\b[^>]*>/g).map(([t]) => [
      Number(/numFmtId="(\d+)"/.exec(t)?.[1]),
      (/formatCode="([^"]*)"/.exec(t)?.[1] ?? "").replace(/\[[^\]]*\]|&quot;.*?&quot;|\\./g, ""),
    ]),
  );
  const daftar = /<cellXfs\b.*?<\/cellXfs>/s.exec(xml)?.[0] ?? "";
  return semua(daftar, /<xf\b[^>]*>/g).map(([t]) => {
    const id = Number(/numFmtId="(\d+)"/.exec(t)?.[1]);
    const kode = buatan.get(id) ?? "";
    if ((id >= 14 && id <= 17) || id === 22 || /[dy]/i.test(kode)) return "tanggal";
    return (id >= 18 && id <= 21) || (id >= 45 && id <= 47) || /h/i.test(kode) ? "jam" : null;
  });
}

async function bacaExcel(data: ArrayBuffer) {
  const isi = await bacaZip(data, (n) =>
    /^xl\/(sharedStrings|styles|worksheets\/sheet\d+)\.xml$/.test(n),
  );
  const kata = semua(isi.get("xl/sharedStrings.xml") ?? "", /<si>(.*?)<\/si>/gs).map(([, t]) =>
    // Cara baca huruf Jepang ditulis terpisah dan bukan bagian isinya.
    polos(t!.replace(/<rPh\b.*?<\/rPh>/gs, "")),
  );
  const gaya = gayaWaktu(isi.get("xl/styles.xml") ?? "");
  const nomor = (n: string) => Number(/\d+/.exec(n)?.[0]);
  return [...isi]
    .filter(([n]) => n.includes("worksheets"))
    .sort(([a], [b]) => nomor(a) - nomor(b))
    .flatMap(([n, xml]) => {
      const baris = semua(xml, /<row\b[^>]*?(?<!\/)>(.*?)<\/row>/gs).flatMap(([, r]) => {
        const sel: string[] = [];
        for (const [, ciri, dalam = ""] of semua(r!, /<c\b([^>]*?)(?:\/>|>(.*?)<\/c>)/gs)) {
          const huruf = /\br="([A-Z]+)/.exec(ciri!)?.[1];
          const kolom = huruf
            ? [...huruf].reduce((j, h) => j * 26 + h.charCodeAt(0) - 64, 0) - 1
            : sel.length;
          const jenis = /\bt="(\w+)"/.exec(ciri!)?.[1];
          const mentah = polos(/<v\b[^>]*>(.*?)<\/v>/s.exec(dalam)?.[1] ?? "");
          const waktu = gaya[Number(/\bs="(\d+)"/.exec(ciri!)?.[1])];
          sel[kolom] =
            jenis === "s"
              ? (kata[Number(mentah)] ?? "")
              : jenis === "inlineStr"
                ? polos(dalam)
                : waktu && (!jenis || jenis === "n") && mentah && Number.isFinite(Number(mentah))
                  ? keWaktu(Number(mentah), waktu)
                  : mentah;
        }
        const teks = Array.from(sel, (s) => (s ?? "").replace(/\s+/g, " ").trim());
        return teks.some(Boolean) ? [teks.join(" | ")] : [];
      });
      return baris.length > 0 ? [`Lembar ${nomor(n)}:\n${baris.join("\n")}`] : [];
    })
    .join("\n\n");
}

async function bacaWord(data: ArrayBuffer) {
  const isi = await bacaZip(data, (n) => n === "word/document.xml");
  const xml = isi.get("word/document.xml");
  if (!xml) throw new Error("bukan word");
  return polos(
    xml
      .replace(/<w:(instrText|delText)\b.*?<\/w:\1>/gs, "")
      .replace(/<w:tc>.*?<\/w:tc>/gs, (sel) => `${sel.replace(/<\/w:p>/g, " ")} | `)
      .replace(/<w:tab\/>/g, "\t")
      .replace(/<w:br\b[^>]*>|<\/w:p>|<\/w:tr>/g, "\n"),
  );
}

function bacaPolos(data: ArrayBuffer) {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(data);
  } catch {
    return new TextDecoder("windows-1252").decode(data);
  }
}

const pembaca: Record<string, (data: ArrayBuffer) => string | Promise<string>> = {
  txt: bacaPolos,
  csv: bacaPolos,
  tsv: bacaPolos,
  md: bacaPolos,
  xlsx: bacaExcel,
  docx: bacaWord,
};
export const jenisBerkas = Object.keys(pembaca).map((j) => `.${j}`);

export const akhiran = (nama: string) => /\.(\w+)$/.exec(nama)?.[1]?.toLowerCase() ?? "";

/** Kesalahannya sudah berupa kalimat untuk pemilik. */
export async function bacaBerkas(berkas: File): Promise<string> {
  const jenis = akhiran(berkas.name);
  if (jenis === "pdf") throw new Error("PDF belum bisa dibaca. Kirim tangkapan layarnya saja.");
  if (jenis === "xls" || jenis === "doc") {
    throw new Error(`Simpan dulu sebagai .${jenis}x, lalu unggah lagi.`);
  }
  if (!Object.hasOwn(pembaca, jenis)) {
    throw new Error("Pakai gambar, Excel, Word, CSV, atau TXT.");
  }
  let teks: string;
  try {
    teks = await pembaca[jenis]!(await berkas.arrayBuffer());
  } catch {
    throw new Error("Berkasnya rusak atau terkunci sandi.");
  }
  teks = teks
    .replace(/\r\n?/g, "\n")
    .replace(/[^\S\n]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (!teks || teks.includes("\0")) throw new Error("Tidak ada tulisan yang bisa dibaca di berkas itu.");
  return teks.length > TEKS_MAKSIMAL
    ? `${teks.slice(0, TEKS_MAKSIMAL)}\n[Dipotong. Berkas aslinya lebih panjang.]`
    : teks;
}
