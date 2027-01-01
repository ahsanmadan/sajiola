// Membungkus beberapa berkas menjadi satu ZIP tanpa kompresi, karena gambarnya sudah padat.
// shortcut: tanpa ZIP64, jadi di bawah 4 GB dan 65.535 berkas.

const tabel = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let i = 0; i < 8; i += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

export function crc32(isi: Uint8Array) {
  let c = 0xffffffff;
  for (const b of isi) c = tabel[(c ^ b) & 255]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Nama yang aman di semua sistem. Nama yang sama diberi nomor. */
export function namaBerkas(nama: readonly string[], akhiran: readonly string[]) {
  const ada = new Set<string>();
  return nama.map((n, i) => {
    const dasar =
      n.replace(/[\\/:*?"<>|\u0000-\u001f]/g, " ").replace(/\s+/g, " ").replace(/^[. ]+|[. ]+$/g, "") ||
      "Gambar";
    let hasil = `${dasar}.${akhiran[i]}`;
    for (let k = 2; ada.has(hasil.toLowerCase()); k += 1) hasil = `${dasar} ${k}.${akhiran[i]}`;
    ada.add(hasil.toLowerCase());
    return hasil;
  });
}

function baris(ukuran: number, isi: [letak: number, lebar: 2 | 4, nilai: number][]) {
  const data = new Uint8Array(ukuran);
  const tulis = new DataView(data.buffer);
  for (const [letak, lebar, nilai] of isi) {
    if (lebar === 2) tulis.setUint16(letak, nilai, true);
    else tulis.setUint32(letak, nilai, true);
  }
  return data;
}

export function buatZip(
  berkas: readonly { nama: string; isi: Uint8Array<ArrayBuffer> }[],
  waktu = new Date(),
) {
  const jam = (waktu.getHours() << 11) | (waktu.getMinutes() << 5) | (waktu.getSeconds() >> 1);
  const hari = ((waktu.getFullYear() - 1980) << 9) | ((waktu.getMonth() + 1) << 5) | waktu.getDate();
  const badan: Uint8Array<ArrayBuffer>[] = [];
  const daftar: Uint8Array<ArrayBuffer>[] = [];
  let letak = 0;
  for (const { nama, isi } of berkas) {
    const teks = new TextEncoder().encode(nama);
    const crc = crc32(isi);
    // 0x0800: nama berkas memakai UTF-8.
    const kepala = baris(30, [
      [0, 4, 0x04034b50], [4, 2, 20], [6, 2, 0x0800], [10, 2, jam], [12, 2, hari],
      [14, 4, crc], [18, 4, isi.length], [22, 4, isi.length], [26, 2, teks.length],
    ]);
    daftar.push(
      baris(46, [
        [0, 4, 0x02014b50], [4, 2, 20], [6, 2, 20], [8, 2, 0x0800], [12, 2, jam], [14, 2, hari],
        [16, 4, crc], [20, 4, isi.length], [24, 4, isi.length], [28, 2, teks.length], [42, 4, letak],
      ]),
      teks,
    );
    badan.push(kepala, teks, isi);
    letak += kepala.length + teks.length + isi.length;
  }
  const panjang = daftar.reduce((n, d) => n + d.length, 0);
  const akhir = baris(22, [
    [0, 4, 0x06054b50], [8, 2, berkas.length], [10, 2, berkas.length], [12, 4, panjang], [16, 4, letak],
  ]);
  return new Blob([...badan, ...daftar, akhir], { type: "application/zip" });
}
