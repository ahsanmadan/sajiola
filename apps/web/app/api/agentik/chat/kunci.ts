/** Beberapa kunci dipisah koma. Yang pertama dipakai lebih dulu. */
export const bacaKunci = (isi: string | undefined) => [
  ...new Set((isi ?? "").split(",").map((k) => k.trim()).filter(Boolean)),
];

const ALAMAT_KUOTA = "https://tokenharbor.ai/api/cli/free-tier";
const ISTIRAHAT = 60 * 60_000;
// Batas per menit ditunggu, bukan dihindari dengan pindah kunci.
const SIBUK_SEBENTAR = 5 * 60_000;
const istirahatSampai = new Map<string, number>();

/** Kapan kuota akun pemilik kunci kembali, atau `null` bila belum habis. */
async function kuotaKembali(kunci: string, ambil: typeof fetch) {
  try {
    const jawaban = await ambil(ALAMAT_KUOTA, {
      headers: new Headers({ Authorization: `Bearer ${kunci}` }),
      signal: AbortSignal.timeout(5000),
    });
    const kuota = (await jawaban.json()) as { exhausted?: unknown; reset_at?: unknown };
    const kembali = Date.parse(String(kuota.reset_at));
    return kuota.exhausted === true && kembali > 0 ? kembali : null;
  } catch {
    return null;
  }
}

/** Lama kunci tidak dipakai, atau `null` bila kegagalannya bukan karena kuncinya. */
async function lamaHabis(jawaban: Response, kunci: string, ambil: typeof fetch, kini: number) {
  if ([401, 402, 403].includes(jawaban.status)) return ISTIRAHAT;
  if (jawaban.status !== 429) return null;
  const tunggu = jawaban.headers.get("retry-after") ?? "";
  const lama = /^\d+$/.test(tunggu) ? Number(tunggu) * 1000 : Date.parse(tunggu) - kini;
  if (lama > SIBUK_SEBENTAR) return lama;
  const kembali = await kuotaKembali(kunci, ambil);
  return kembali && kembali > kini ? kembali - kini : null;
}

/** `fetch` yang pindah ke kunci berikutnya saat satu kunci habis atau ditolak. */
export function ambilBergantian(kunci: string[], ambil: typeof fetch = fetch): typeof fetch {
  return async (alamat, isi) => {
    const kini = Date.now();
    const segar = kunci.filter((k) => (istirahatSampai.get(k) ?? 0) <= kini);
    // Semua sedang istirahat: tetap dicoba, siapa tahu kuotanya sudah kembali.
    const antrean = segar.length ? segar : kunci;
    for (const [i, k] of antrean.entries()) {
      const headers = new Headers(isi?.headers);
      headers.set("Authorization", `Bearer ${k}`);
      const jawaban = await ambil(alamat, { ...isi, headers });
      const lama = await lamaHabis(jawaban, k, ambil, kini);
      if (lama === null) {
        istirahatSampai.delete(k);
        return jawaban;
      }
      istirahatSampai.set(k, kini + lama);
      if (i === antrean.length - 1) return jawaban;
      await jawaban.body?.cancel();
    }
    throw new Error("Kunci asisten belum dipasang.");
  };
}
