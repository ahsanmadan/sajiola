/** Beberapa kunci dipisah koma. */
export const bacaKunci = (isi: string | undefined) => [
  ...new Set((isi ?? "").split(",").map((k) => k.trim()).filter(Boolean)),
];

const ALAMAT_KUOTA = "https://tokenharbor.ai/api/cli/free-tier";
const ISTIRAHAT = 60 * 60_000;
// Batas per menit ditunggu, bukan dihindari dengan pindah kunci.
const SIBUK_SEBENTAR = 5 * 60_000;
const istirahatSampai = new Map<string, number>();

/** Jadwal reset tiap kunci yang sudah diketahui, ditanyakan lagi setelah `sampai`. */
const jadwal = new Map<string, { reset: number; sampai: number }>();

/** Kuota gratis akun pemilik kunci. Tanpa waktu reset, `reset` tak hingga. */
async function bacaKuota(kunci: string, ambil: typeof fetch) {
  try {
    const jawaban = await ambil(ALAMAT_KUOTA, {
      headers: new Headers({ Authorization: `Bearer ${kunci}` }),
      signal: AbortSignal.timeout(5000),
    });
    const kuota = (await jawaban.json()) as { exhausted?: unknown; reset_at?: unknown };
    return { habis: kuota.exhausted === true, reset: Date.parse(String(kuota.reset_at)) || Infinity };
  } catch {
    return { habis: false, reset: Infinity };
  }
}

/** Yang paling cepat reset dipakai dulu, supaya sisa kuotanya tidak hangus. */
async function urutkan(kunci: string[], ambil: typeof fetch, kini: number) {
  if (kunci.length < 2) return kunci;
  await Promise.all(
    kunci.map(async (k) => {
      if ((jadwal.get(k)?.sampai ?? 0) > kini) return;
      const { reset } = await bacaKuota(k, ambil);
      // Jadwal yang tidak diketahui atau sudah lewat ditanyakan lagi sejam kemudian.
      jadwal.set(
        k,
        reset > kini && reset < Infinity
          ? { reset, sampai: reset }
          : { reset: Infinity, sampai: kini + ISTIRAHAT },
      );
    }),
  );
  const reset = (k: string) => jadwal.get(k)?.reset ?? Infinity;
  return kunci.toSorted((a, b) => (reset(a) === reset(b) ? 0 : reset(a) - reset(b)));
}

/** Lama kunci tidak dipakai, atau `null` bila kegagalannya bukan karena kuncinya. */
async function lamaHabis(jawaban: Response, kunci: string, ambil: typeof fetch, kini: number) {
  if ([401, 402, 403].includes(jawaban.status)) return ISTIRAHAT;
  if (jawaban.status !== 429) return null;
  const tunggu = jawaban.headers.get("retry-after") ?? "";
  const lama = /^\d+$/.test(tunggu) ? Number(tunggu) * 1000 : Date.parse(tunggu) - kini;
  if (lama > SIBUK_SEBENTAR) return lama;
  const { habis, reset } = await bacaKuota(kunci, ambil);
  return habis && reset > kini && reset < Infinity ? reset - kini : null;
}

/** `fetch` yang mendahulukan kunci paling cepat reset, dan pindah saat kuncinya habis atau ditolak. */
export function ambilBergantian(kunci: string[], ambil: typeof fetch = fetch): typeof fetch {
  return async (alamat, isi) => {
    const kini = Date.now();
    const segar = kunci.filter((k) => (istirahatSampai.get(k) ?? 0) <= kini);
    // Semua sedang istirahat: tetap dicoba, siapa tahu kuotanya sudah kembali.
    const antrean = await urutkan(segar.length ? segar : kunci, ambil, kini);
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
