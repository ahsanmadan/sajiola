// Pemeriksaan bersama semua alamat AI.
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { ambilBergantian, bacaKunci } from "./chat/kunci";

const rateLimitWindow = 60_000;
// Satu pertanyaan bisa memakai beberapa giliran karena membaca data dulu.
const rateLimitMaximum = 40;
let rateLimitStartedAt = 0;
let rateLimitCount = 0;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isText(value: unknown, maximum: number): value is string {
  return typeof value === "string" && value.length <= maximum;
}

export const plainResponse = (message: string, status: number) =>
  new Response(message, { status, headers: { "Cache-Control": "no-store" } });

function isLocalDevelopmentRequest(request: Request) {
  if (process.env.NODE_ENV !== "development") return false;
  try {
    const url = new URL(request.url);
    if (!["localhost", "127.0.0.1", "::1", "[::1]"].includes(url.hostname)) return false;
    const origin = request.headers.get("origin");
    return !origin || new URL(origin).origin === url.origin;
  } catch {
    return false;
  }
}

function hitRateLimit() {
  const now = Date.now();
  if (now - rateLimitStartedAt >= rateLimitWindow) {
    rateLimitStartedAt = now;
    rateLimitCount = 0;
  }
  rateLimitCount += 1;
  return rateLimitCount > rateLimitMaximum;
}

/** Jawaban penolakan, atau `null` bila permintaannya boleh diteruskan. */
export function tolak(request: Request) {
  if (!isLocalDevelopmentRequest(request)) {
    return plainResponse("Asisten baru tersedia di komputer pengembangan.", 404);
  }
  return hitRateLimit()
    ? plainResponse("Terlalu banyak pertanyaan. Coba lagi satu menit lagi.", 429)
    : null;
}

/** `null` bila kuncinya belum dipasang. */
export function siapkanModel() {
  const kunci = bacaKunci(process.env.TOKENHARBOR_API_KEY);
  if (!kunci.length) return null;
  return createOpenAICompatible({
    name: "token-harbor",
    fetch: ambilBergantian(kunci),
    baseURL: "https://tokenharbor.ai/v1",
  })(process.env.TOKENHARBOR_MODEL?.trim() || "deepseek-v4.1-flash:free");
}
