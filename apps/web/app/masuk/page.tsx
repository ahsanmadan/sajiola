import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Button as AnimatedButton } from "@animate-ui/react/primitives/buttons/button";
import { Effect, Effects } from "@animate-ui/react/primitives/effects/effect";
import {
  AppleLogo,
  FacebookLogo,
  Fingerprint,
  WhatsappLogo,
} from "@phosphor-icons/react/ssr";

export const metadata: Metadata = {
  title: "Masuk | Sajiola",
  description: "Halaman demo masuk Sajiola.",
};

const ringFokus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-auth-focus";

export default function MasukPage() {
  return (
    <div
      className="grid min-h-dvh grid-rows-[auto_1fr_auto] bg-auth-page"
      style={{
        backgroundImage:
          "radial-gradient(ellipse at 50% 48%, rgba(38, 51, 43, 0.4) 0%, rgba(11, 12, 13, 0.06) 48%, rgba(11, 12, 13, 0) 72%)",
      }}
    >
      <header className="flex w-full px-6 pt-7 sm:px-11 sm:pt-9">
        <Effect
          className="inline-flex"
          slide={{ direction: "down", offset: 8 }}
        >
          <Link
            aria-label="Sajiola, beranda"
            className={`inline-flex rounded-md ${ringFokus}`}
            href="/"
          >
            <Image
              alt="Sajiola"
              className="h-auto w-[92px]"
              height={756}
              priority
              src="/assets/sajiola-wordmark-hijau-muda.png"
              width={1971}
            />
          </Link>
        </Effect>
      </header>

      <main className="grid place-items-center px-2 py-8">
        <Effect
          className="w-[95vw] max-w-[29.75rem]"
          delay={45}
          slide={{ direction: "up", offset: 8 }}
        >
          <section
            aria-labelledby="masuk-title"
            className="flex w-full flex-col rounded-[24px] bg-auth-surface px-7 py-8 text-auth-ink shadow-[0_10px_40px_rgba(0,0,0,0.16)] sm:px-10 sm:py-10"
          >
            <Effect className="w-full" delay={80} slide={{ offset: 6 }}>
              <div>
                <h1
                  className="text-2xl leading-[1.2] font-semibold tracking-[-0.035em]"
                  id="masuk-title"
                >
                  Masuk
                </h1>
                <p className="mt-1 text-base leading-5 text-auth-muted">
                  Lanjutkan ke Sajiola
                </p>
              </div>
            </Effect>

            <Effect
              className="mt-7 w-full"
              delay={125}
              slide={{ direction: "up", offset: 6 }}
            >
              <div>
                <label
                  className="block text-[15px] leading-5 text-auth-ink"
                  htmlFor="email-masuk"
                >
                  Email
                </label>
                <input
                  autoComplete="email"
                  className={`mt-1.5 h-12 w-full rounded-xl border-0 bg-[#fdfdfd] px-4 text-[15px] leading-[22px] text-auth-ink outline-none shadow-[0_0_0_1px_rgba(0,0,0,0.12),0_3px_4px_-1.5px_rgba(0,0,0,0.04),0_2px_3px_-1px_rgba(0,0,0,0.04)] transition-[background-color,box-shadow] duration-150 ease-out hover:bg-[#fafafa] focus-visible:ring-2 focus-visible:ring-auth-focus motion-reduce:transition-none ${ringFokus}`}
                  id="email-masuk"
                  inputMode="email"
                  type="email"
                />
              </div>
            </Effect>

            <Effect className="mt-3 w-full" delay={170} slide={{ offset: 6 }}>
              <AnimatedButton
                className="h-12 w-full cursor-not-allowed rounded-xl bg-auth-ink px-4 text-base font-[500] text-white opacity-90 transition-shadow duration-100 hover:shadow-[inset_0_-1px_0_0_#ccc,inset_1px_0_0_0_#ebebeb,inset_-1px_0_0_0_#ebebeb,inset_0_1px_0_0_#ebebeb] motion-reduce:transition-none"
                disabled
                hoverScale={1.012}
                tapScale={1}
                type="button"
              >
                Lanjutkan dengan email
              </AnimatedButton>
            </Effect>

            <Effect
              className="my-5 w-full"
              delay={215}
              slide={{ direction: "up", offset: 6 }}
            >
              <div aria-hidden="true" className="flex items-center gap-3">
                <span className="h-px flex-1 bg-auth-border" />
                <span className="text-[14px] leading-5 text-auth-muted">
                  atau
                </span>
                <span className="h-px flex-1 bg-auth-border" />
              </div>
            </Effect>

            <Effect className="w-full" delay={260} slide={{ offset: 6 }}>
              <AnimatedButton
                aria-label="Masuk dengan passkey, belum tersedia"
                className="flex h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border-0 bg-auth-field px-3 text-base font-[500] text-[#303030] transition-colors duration-100 hover:text-auth-ink motion-reduce:transition-none"
                disabled
                hoverScale={1.012}
                tapScale={1}
                type="button"
              >
                <Fingerprint aria-hidden="true" size={20} />
                Masuk dengan passkey
              </AnimatedButton>
            </Effect>

            <Effect
              className="mt-2.5 w-full"
              delay={305}
              slide={{ direction: "up", offset: 6 }}
            >
              <div
                aria-label="Metode masuk lain, belum tersedia"
                className="grid grid-cols-4 gap-3"
                role="group"
              >
                <AnimatedButton
                  aria-label="Masuk dengan Google, belum tersedia"
                  className="grid h-11 w-full cursor-not-allowed place-items-center rounded-xl border-0 bg-auth-field text-[#4285f4] transition-colors duration-100 motion-reduce:transition-none"
                  disabled
                  hoverScale={1.04}
                  tapScale={1}
                  type="button"
                >
                  <svg
                    aria-hidden="true"
                    focusable="false"
                    height={21}
                    style={{ height: 21, width: 21 }}
                    viewBox="0 0 366 372"
                    width={21}
                  >
                    <path
                      d="M125.9 10.2c40.2-13.9 85.3-13.6 125.3 1.1 22.2 8.2 42.5 21 59.9 37.1-5.8 6.3-12.1 12.2-18.1 18.3l-34.2 34.2c-11.3-10.8-25.1-19-40.1-23.6-17.6-5.3-36.6-6.1-54.6-2.2-21 4.5-40.5 15.5-55.6 30.9-12.2 12.3-21.4 27.5-27 43.9-20.3-15.8-40.6-31.5-61-47.3 21.5-43 60.1-76.9 105.4-92.4z"
                      fill="#ea4335"
                    />
                    <path
                      d="M20.6 102.4c20.3 15.8 40.6 31.5 61 47.3-8 23.3-8 49.2 0 72.4-20.3 15.8-40.6 31.6-60.9 47.3C1.9 232.7-3.8 189.6 4.4 149.2c3.3-16.2 8.7-32 16.2-46.8z"
                      fill="#fbbc05"
                    />
                    <path
                      d="M361.7 151.1c5.8 32.7 4.5 66.8-4.7 98.8-8.5 29.3-24.6 56.5-47.1 77.2l-59.1-45.9c19.5-13.1 33.3-34.3 37.2-57.5H186.6c.1-24.2.1-48.4.1-72.6h175z"
                      fill="#4285f4"
                    />
                    <path
                      d="M81.4 222.2c7.8 22.9 22.8 43.2 42.6 57.1 12.4 8.7 26.6 14.9 41.4 17.9 14.6 3 29.7 2.6 44.4.1 14.6-2.6 28.7-7.9 41-16.2l59.1 45.9c-21.3 19.7-48 33.1-76.2 39.6-31.2 7.1-64.2 7.3-95.2-1-24.6-6.5-47.7-18.2-67.6-34.1-20.9-16.6-38.3-38-50.4-62 20.3-15.7 40.6-31.5 60.9-47.3z"
                      fill="#34a853"
                    />
                  </svg>
                </AnimatedButton>
                <AnimatedButton
                  aria-label="Masuk dengan Apple, belum tersedia"
                  className="grid h-11 w-full cursor-not-allowed place-items-center rounded-xl border-0 bg-auth-field text-auth-ink transition-colors duration-100 motion-reduce:transition-none"
                  disabled
                  hoverScale={1.04}
                  tapScale={1}
                  type="button"
                >
                  <AppleLogo
                    aria-hidden="true"
                    size={21}
                    style={{ height: 21, width: 21 }}
                    weight="fill"
                  />
                </AnimatedButton>
                <AnimatedButton
                  aria-label="Masuk dengan Facebook, belum tersedia"
                  className="grid h-11 w-full cursor-not-allowed place-items-center rounded-xl border-0 bg-auth-field text-[#1877f2] transition-colors duration-100 motion-reduce:transition-none"
                  disabled
                  hoverScale={1.04}
                  tapScale={1}
                  type="button"
                >
                  <FacebookLogo
                    aria-hidden="true"
                    size={21}
                    style={{ height: 21, width: 21 }}
                    weight="fill"
                  />
                </AnimatedButton>
                <AnimatedButton
                  aria-label="Masuk dengan WhatsApp, belum tersedia"
                  className="grid h-11 w-full cursor-not-allowed place-items-center rounded-xl border-0 bg-auth-field text-[#25d366] transition-colors duration-100 motion-reduce:transition-none"
                  disabled
                  hoverScale={1.04}
                  tapScale={1}
                  type="button"
                >
                  <WhatsappLogo
                    aria-hidden="true"
                    size={21}
                    style={{ height: 21, width: 21 }}
                    weight="fill"
                  />
                </AnimatedButton>
              </div>
            </Effect>

            <Effect
              className="mt-auto w-full pt-7"
              delay={350}
              slide={{ direction: "up", offset: 6 }}
            >
              <p className="text-[14px] leading-5 text-auth-ink">
                Baru di Sajiola?{" "}
                <AnimatedButton
                  asChild
                  className="inline-flex items-center gap-1 border-0 bg-transparent p-0 text-[14px] leading-5 font-[500] text-[#2c6ecb]"
                  hoverScale={1.02}
                  tapScale={0.98}
                >
                  <Link
                    className={`rounded-sm no-underline ${ringFokus}`}
                    href="/onboarding"
                  >
                    Mulai →
                  </Link>
                </AnimatedButton>
              </p>
            </Effect>
          </section>
        </Effect>
      </main>

      <footer className="px-5 pb-5 text-center text-[12px] leading-[16px] font-[420] tracking-[-0.024rem] text-[#BFC7C8]">
        <Effects
          delay={300}
          holdDelay={50}
          slide={{ direction: "up", offset: 6 }}
        >
          <p>Butuh Bantuan?</p>
          <p className="mt-3">
            Dengan melanjutkan, teks Ketentuan dan Kebijakan Privasi Sajiola
            akan ditampilkan sebelum pendaftaran aktif. Persetujuan email
            pemasaran akan dijelaskan terpisah.
          </p>
        </Effects>
      </footer>
    </div>
  );
}
