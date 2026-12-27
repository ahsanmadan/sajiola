"use client";

import Image from "next/image";
import Link from "next/link";
import { Button as AnimatedButton } from "@animate-ui/react/primitives/buttons/button";
import { useEffect, useRef, useState, type FormEvent } from "react";

type ProfilUsaha = {
  namaUsaha: string;
  namaPemilik: string;
  whatsapp: string;
};

type KesalahanProfil = Partial<Record<keyof ProfilUsaha, string>>;

const inputClassName =
  "mt-1.5 h-12 w-full rounded-xl border border-line bg-white px-4 text-[15px] text-ink outline-none transition-[border-color,box-shadow] duration-150 focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent-soft motion-reduce:transition-none";

const buttonPrimaryClassName =
  "inline-flex min-h-11 items-center justify-center rounded-xl bg-accent px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none";

const buttonSecondaryClassName =
  "inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-white px-5 py-3 text-sm font-medium text-ink transition-colors hover:bg-[#f5f7f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none";

export function OnboardingWizard() {
  const [langkah, setLangkah] = useState<1 | 2>(1);
  const [selesai, setSelesai] = useState(false);
  const [profil, setProfil] = useState<ProfilUsaha>({
    namaUsaha: "",
    namaPemilik: "",
    whatsapp: "",
  });
  const [kesalahan, setKesalahan] = useState<KesalahanProfil>({});
  const [layanan, setLayanan] = useState({ langganan: false, acara: false });
  const [kesalahanLayanan, setKesalahanLayanan] = useState(false);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const namaUsahaRef = useRef<HTMLInputElement>(null);
  const namaPemilikRef = useRef<HTMLInputElement>(null);
  const whatsappRef = useRef<HTMLInputElement>(null);
  const langgananRef = useRef<HTMLInputElement>(null);
  const langkahSebelumnya = useRef({ langkah, selesai });

  useEffect(() => {
    if (
      langkahSebelumnya.current.langkah !== langkah ||
      langkahSebelumnya.current.selesai !== selesai
    ) {
      headingRef.current?.focus();
      langkahSebelumnya.current = { langkah, selesai };
    }
  }, [langkah, selesai]);

  function lanjutkanProfil(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const kesalahanBerikutnya: KesalahanProfil = {};
    if (!profil.namaUsaha.trim()) {
      kesalahanBerikutnya.namaUsaha = "Masukkan nama usaha.";
    }
    if (!profil.namaPemilik.trim()) {
      kesalahanBerikutnya.namaPemilik = "Masukkan nama pemilik.";
    }
    if (!profil.whatsapp.trim()) {
      kesalahanBerikutnya.whatsapp = "Masukkan nomor WhatsApp.";
    }

    setKesalahan(kesalahanBerikutnya);

    if (kesalahanBerikutnya.namaUsaha) {
      namaUsahaRef.current?.focus();
      return;
    }
    if (kesalahanBerikutnya.namaPemilik) {
      namaPemilikRef.current?.focus();
      return;
    }
    if (kesalahanBerikutnya.whatsapp) {
      whatsappRef.current?.focus();
      return;
    }

    setLangkah(2);
  }

  function lanjutkanLayanan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!layanan.langganan && !layanan.acara) {
      setKesalahanLayanan(true);
      langgananRef.current?.focus();
      return;
    }

    setKesalahanLayanan(false);
    setSelesai(true);
  }

  function perbaruiProfil(kunci: keyof ProfilUsaha, nilai: string) {
    setProfil((sebelumnya) => ({ ...sebelumnya, [kunci]: nilai }));
    setKesalahan((sebelumnya) => ({ ...sebelumnya, [kunci]: undefined }));
  }

  return (
    <div className="min-h-dvh bg-page text-ink">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex min-h-16 w-[calc(100%_-_2rem)] max-w-6xl items-center justify-between sm:min-h-[4.5rem] sm:w-[calc(100%_-_3rem)]">
          <Image
            alt="Sajiola"
            className="block h-auto w-[7.5rem]"
            height={756}
            priority
            src="/assets/sajiola-wordmark-hijau-tua.png"
            width={1971}
          />
        </div>
      </header>

      <main className="mx-auto w-[calc(100%_-_2rem)] max-w-3xl py-8 sm:w-[calc(100%_-_3rem)] sm:py-14">
        <div className="mx-auto max-w-2xl">
          <ol
            aria-label="Langkah onboarding"
            className="mb-7 grid grid-cols-2 gap-3 sm:mb-9"
          >
            <li
              aria-current={selesai || langkah === 2 ? undefined : "step"}
              className={`flex items-center gap-3 rounded-xl border px-3 py-3 sm:px-4 ${
                selesai || langkah === 2
                  ? "border-accent bg-accent-soft"
                  : "border-line bg-white"
              }`}
            >
              <span
                aria-hidden="true"
                className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold ${
                  selesai || langkah === 2
                    ? "bg-accent text-white"
                    : "bg-accent text-white"
                }`}
              >
                {selesai || langkah === 2 ? "✓" : "1"}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium">Profil usaha</span>
                <span className="block text-xs text-muted">Data dasar</span>
              </span>
            </li>
            <li
              aria-current={selesai ? undefined : langkah === 2 ? "step" : undefined}
              className={`flex items-center gap-3 rounded-xl border px-3 py-3 sm:px-4 ${
                langkah === 2 || selesai
                  ? "border-accent bg-accent-soft"
                  : "border-line bg-white"
              }`}
            >
              <span
                aria-hidden="true"
                className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold ${
                  selesai
                    ? "bg-accent text-white"
                    : langkah === 2
                      ? "bg-accent text-white"
                      : "bg-[#edf0ed] text-muted"
                }`}
              >
                {selesai ? "✓" : "2"}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium">Layanan</span>
                <span className="block text-xs text-muted">Yang kamu kelola</span>
              </span>
            </li>
          </ol>

          <section
            aria-labelledby="onboarding-title"
            className="rounded-[24px] border border-line bg-white p-5 shadow-[0_4px_24px_rgba(23,35,27,0.05)] sm:p-9"
          >
            <p className="mb-2 text-sm font-medium text-accent">
              {selesai ? "Onboarding selesai" : `Langkah ${langkah} dari 2`}
            </p>
            <h1
              className="text-[1.75rem] leading-[1.15] font-semibold tracking-[-0.03em] sm:text-[2rem]"
              id="onboarding-title"
              ref={headingRef}
              tabIndex={-1}
            >
              {selesai
                ? "Kamu siap melihat dashboard"
                : langkah === 1
                  ? "Mulai dengan profil usaha"
                  : "Pilih layanan yang kamu kelola"}
            </h1>
            <p className="mt-2 max-w-prose text-sm leading-6 text-muted sm:text-base">
              {selesai
                ? "Ini masih tampilan demo. Informasi yang kamu isi belum disimpan."
                : langkah === 1
                  ? "Isi detail dasar usaha kateringmu. Kamu bisa melengkapi informasi lain nanti."
                  : "Pilih satu atau kedua layanan yang ingin kamu siapkan di Sajiola."}
            </p>

            {selesai ? (
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link className={buttonPrimaryClassName} href="/dashboard">
                  Buka dashboard demo
                </Link>
                <Link className={buttonSecondaryClassName} href="/masuk">
                  Kembali ke masuk
                </Link>
              </div>
            ) : langkah === 1 ? (
              <form
                className="mt-7"
                noValidate
                onSubmit={lanjutkanProfil}
              >
                <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
                  <div>
                    <label
                      className="block text-sm font-medium"
                      htmlFor="nama-usaha"
                    >
                      Nama usaha <span className="text-accent">*</span>
                    </label>
                    <input
                      aria-describedby={
                        kesalahan.namaUsaha ? "nama-usaha-error" : undefined
                      }
                      aria-invalid={Boolean(kesalahan.namaUsaha)}
                      autoComplete="organization"
                      className={`${inputClassName} ${
                        kesalahan.namaUsaha
                          ? "border-red-600 focus-visible:ring-red-100"
                          : ""
                      }`}
                      id="nama-usaha"
                      name="namaUsaha"
                      onChange={(event) =>
                        perbaruiProfil("namaUsaha", event.target.value)
                      }
                      ref={namaUsahaRef}
                      required
                      type="text"
                      value={profil.namaUsaha}
                    />
                    {kesalahan.namaUsaha ? (
                      <p
                        className="mt-1 text-sm text-red-700"
                        id="nama-usaha-error"
                        role="alert"
                      >
                        {kesalahan.namaUsaha}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      className="block text-sm font-medium"
                      htmlFor="nama-pemilik"
                    >
                      Nama pemilik <span className="text-accent">*</span>
                    </label>
                    <input
                      aria-describedby={
                        kesalahan.namaPemilik
                          ? "nama-pemilik-error"
                          : undefined
                      }
                      aria-invalid={Boolean(kesalahan.namaPemilik)}
                      autoComplete="name"
                      className={`${inputClassName} ${
                        kesalahan.namaPemilik
                          ? "border-red-600 focus-visible:ring-red-100"
                          : ""
                      }`}
                      id="nama-pemilik"
                      name="namaPemilik"
                      onChange={(event) =>
                        perbaruiProfil("namaPemilik", event.target.value)
                      }
                      ref={namaPemilikRef}
                      required
                      type="text"
                      value={profil.namaPemilik}
                    />
                    {kesalahan.namaPemilik ? (
                      <p
                        className="mt-1 text-sm text-red-700"
                        id="nama-pemilik-error"
                        role="alert"
                      >
                        {kesalahan.namaPemilik}
                      </p>
                    ) : null}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      className="block text-sm font-medium"
                      htmlFor="nomor-whatsapp"
                    >
                      Nomor WhatsApp <span className="text-accent">*</span>
                    </label>
                    <input
                      aria-describedby={
                        kesalahan.whatsapp ? "whatsapp-error" : undefined
                      }
                      aria-invalid={Boolean(kesalahan.whatsapp)}
                      autoComplete="tel"
                      className={`${inputClassName} ${
                        kesalahan.whatsapp
                          ? "border-red-600 focus-visible:ring-red-100"
                          : ""
                      }`}
                      id="nomor-whatsapp"
                      inputMode="tel"
                      name="whatsapp"
                      onChange={(event) =>
                        perbaruiProfil("whatsapp", event.target.value)
                      }
                      ref={whatsappRef}
                      required
                      type="tel"
                      value={profil.whatsapp}
                    />
                    {kesalahan.whatsapp ? (
                      <p
                        className="mt-1 text-sm text-red-700"
                        id="whatsapp-error"
                        role="alert"
                      >
                        {kesalahan.whatsapp}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="mt-8 flex justify-end border-t border-line pt-5">
                  <AnimatedButton
                    className={buttonPrimaryClassName}
                    hoverScale={1.015}
                    tapScale={0.98}
                    type="submit"
                  >
                    Lanjutkan
                  </AnimatedButton>
                </div>
              </form>
            ) : (
              <form
                className="mt-7"
                noValidate
                onSubmit={lanjutkanLayanan}
              >
                <fieldset
                  aria-describedby={
                    kesalahanLayanan ? "layanan-error" : "layanan-help"
                  }
                  aria-invalid={kesalahanLayanan}
                >
                  <legend className="text-sm font-medium">
                    Layanan yang ingin kamu kelola{" "}
                    <span className="text-accent">*</span>
                  </legend>
                  <p className="mt-1 text-sm leading-5 text-muted" id="layanan-help">
                    Kamu bisa memilih keduanya.
                  </p>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <label
                      className={`flex min-h-28 cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent motion-reduce:transition-none ${
                        layanan.langganan
                          ? "border-accent bg-accent-soft"
                          : "border-line bg-white hover:bg-[#f7f8f7]"
                      }`}
                    >
                      <input
                        checked={layanan.langganan}
                        className="mt-0.5 size-5 shrink-0 accent-accent"
                        onChange={(event) => {
                          const checked = event.target.checked;
                          setLayanan((sebelumnya) => ({
                            ...sebelumnya,
                            langganan: checked,
                          }));
                          if (checked || layanan.acara) {
                            setKesalahanLayanan(false);
                          }
                        }}
                        ref={langgananRef}
                        type="checkbox"
                      />
                      <span>
                        <span className="block text-sm font-semibold">
                          Langganan
                        </span>
                        <span className="mt-1 block text-sm leading-5 text-muted">
                          Porsi dan jadwal pengantaran rutin.
                        </span>
                      </span>
                    </label>

                    <label
                      className={`flex min-h-28 cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent motion-reduce:transition-none ${
                        layanan.acara
                          ? "border-accent bg-accent-soft"
                          : "border-line bg-white hover:bg-[#f7f8f7]"
                      }`}
                    >
                      <input
                        checked={layanan.acara}
                        className="mt-0.5 size-5 shrink-0 accent-accent"
                        onChange={(event) => {
                          const checked = event.target.checked;
                          setLayanan((sebelumnya) => ({
                            ...sebelumnya,
                            acara: checked,
                          }));
                          if (checked || layanan.langganan) {
                            setKesalahanLayanan(false);
                          }
                        }}
                        type="checkbox"
                      />
                      <span>
                        <span className="block text-sm font-semibold">
                          Katering Acara
                        </span>
                        <span className="mt-1 block text-sm leading-5 text-muted">
                          Pesanan untuk acara berdasarkan tanggal dan porsi.
                        </span>
                      </span>
                    </label>
                  </div>
                  {kesalahanLayanan ? (
                    <p
                      className="mt-2 text-sm text-red-700"
                      id="layanan-error"
                      role="alert"
                    >
                      Pilih setidaknya satu layanan untuk melanjutkan.
                    </p>
                  ) : null}
                </fieldset>

                <div className="mt-8 flex flex-col-reverse justify-between gap-3 border-t border-line pt-5 sm:flex-row">
                  <AnimatedButton
                    className={buttonSecondaryClassName}
                    hoverScale={1.01}
                    onClick={() => setLangkah(1)}
                    tapScale={0.98}
                    type="button"
                  >
                    Kembali
                  </AnimatedButton>
                  <AnimatedButton
                    className={buttonPrimaryClassName}
                    hoverScale={1.015}
                    tapScale={0.98}
                    type="submit"
                  >
                    Selesai
                  </AnimatedButton>
                </div>
              </form>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
