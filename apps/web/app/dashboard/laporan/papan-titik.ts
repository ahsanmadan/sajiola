/** Nilai di antara dua hari, yang tidak pernah melewati keduanya. */
function nilaiDi(seri: number[], t: number) {
  const i = Math.min(seri.length - 1, Math.floor(t));
  const u = t - i;
  return seri[i]! + ((seri[i + 1] ?? seri[i]!) - seri[i]!) * u * u * (3 - 2 * u);
}

/** Ukuran kisi. Tiap hari selalu jatuh tepat di satu kolom, supaya puncaknya tidak terlewat. */
export function kisi(lebar: number, hari: number) {
  const ruas = Math.max(1, hari - 1);
  const sela = Math.max(1, Math.round(lebar / (lebar < 560 ? 10 : 13) / ruas));
  const kolom = ruas * sela + 1;
  return { kolom, sela, petak: lebar / kolom };
}

/**
 * Titik-titiknya sebagai empat jalur SVG, satu per warna. `seri` dan `lalu`
 * bernilai 0 sampai 1, `nyala` 0 sampai 1 menyalakan kolom dari kiri.
 */
export function papanTitik({
  seri,
  lalu,
  lebar,
  tinggi,
  sorot,
  nyala = 1,
}: {
  seri: number[];
  lalu: number[];
  lebar: number;
  tinggi: number;
  sorot: number | null;
  nyala?: number;
}) {
  const { kolom, sela, petak } = kisi(lebar, seri.length);
  const baris = Math.floor(tinggi / petak);
  const jalur = { kosong: "", lalu: "", kini: "", sorot: "" };
  const tebal = Math.min(2, Math.floor(sela / 2));
  for (let k = 0; k < kolom; k += 1) {
    const hari = seri.length > 1 ? k / sela : 0;
    const buka = 1 - (1 - Math.min(1, Math.max(0, nyala * 2 - k / kolom))) ** 3;
    const isi = (s: number[]) => {
      const n = nilaiDi(s, hari) * baris * buka;
      // Hari yang ada isinya menyala paling sedikit satu titik.
      return n > 0 && Number.isInteger(hari) ? Math.max(1, Math.round(n)) : Math.round(n);
    };
    const [a, b] = [isi(seri), isi(lalu)];
    const disorot =
      sorot !== null &&
      seri[sorot]! > 0 &&
      (seri.length === 1 || Math.abs(k - sorot * sela) <= tebal);
    const x = ((k + 0.5) * petak).toFixed(1);
    for (let j = 0; j < baris; j += 1) {
      const warna = j < a ? (disorot ? "sorot" : "kini") : j < b ? "lalu" : "kosong";
      jalur[warna] += `M${x} ${(tinggi - (j + 0.5) * petak).toFixed(1)}h0`;
    }
  }
  return jalur;
}
