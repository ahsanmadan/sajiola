// Jawaban model ditulis dengan sedikit Markdown. Hanya tebal, daftar, dan
// paragraf yang dikenali, sisanya tampil sebagai teks biasa. Tidak pernah HTML.

export interface Potong {
  teks: string;
  tebal: boolean;
}
export type Blok =
  | { jenis: "paragraf"; isi: Potong[] }
  | { jenis: "daftar"; bernomor: boolean; mulai: number; butir: Potong[][] };

function potong(baris: string): Potong[] {
  const bersih = baris
    .replace(/!?\[([^\]]+)\]\((?:[^()\s]+)\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1");
  return bersih
    .split(/(\*\*[^*]+\*\*)/)
    .filter(Boolean)
    .map((t) =>
      t.length > 4 && t.startsWith("**") && t.endsWith("**")
        ? { teks: t.slice(2, -2), tebal: true }
        : // Penutupnya belum sampai selama jawaban masih mengalir.
          { teks: t.replace(/\*\*/g, ""), tebal: false },
    )
    .filter((p) => p.teks);
}

export function uraikan(teks: string): Blok[] {
  const hasil: Blok[] = [];
  let sambung = false;
  for (const mentah of teks.replace(/\r/g, "").split("\n")) {
    const baris = mentah.trim();
    if (!baris || /^([-*_])\1{2,}$/.test(baris)) {
      sambung = false;
      continue;
    }
    const butir = /^(?:[-*•]|(\d{1,3})[.)])\s+(.+)$/.exec(baris);
    const akhir = hasil.at(-1);
    if (butir) {
      const bernomor = butir[1] !== undefined;
      if (akhir?.jenis === "daftar" && akhir.bernomor === bernomor) {
        akhir.butir.push(potong(butir[2]!));
      } else {
        hasil.push({
          jenis: "daftar",
          bernomor,
          mulai: Number(butir[1] ?? 1),
          butir: [potong(butir[2]!)],
        });
      }
      sambung = false;
      continue;
    }
    const judul = /^#{1,6}\s+(.+)$/.exec(baris);
    if (judul) {
      hasil.push({
        jenis: "paragraf",
        isi: [{ teks: judul[1]!.replace(/\*\*/g, ""), tebal: true }],
      });
      sambung = false;
      continue;
    }
    if (sambung && akhir?.jenis === "paragraf") {
      akhir.isi.push({ teks: "\n", tebal: false }, ...potong(baris));
    } else {
      hasil.push({ jenis: "paragraf", isi: potong(baris) });
    }
    sambung = true;
  }
  return hasil;
}

const aman = (teks: string) =>
  teks.replace(/[&<>"]/g, (h) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[h]!);
const isiHtml = (isi: Potong[]) =>
  isi
    .map((p) => (p.tebal ? `<strong>${aman(p.teks)}</strong>` : aman(p.teks)))
    .join("")
    .replace(/\n/g, "<br>");

/** Untuk dimasukkan ke editor. Semua tulisan model dibuat aman dulu. */
export const keHtml = (teks: string) =>
  uraikan(teks)
    .map((b) => {
      if (b.jenis === "paragraf") return `<p>${isiHtml(b.isi)}</p>`;
      const butir = b.butir.map((isi) => `<li>${isiHtml(isi)}</li>`).join("");
      return b.bernomor ? `<ol>${butir}</ol>` : `<ul>${butir}</ul>`;
    })
    .join("");
