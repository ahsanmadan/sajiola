"use client";

import { ArrowClockwise, ArrowUp, Check, Copy, Stop } from "@phosphor-icons/react";
import type { UIMessage } from "ai";
import Link from "next/link";
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { gayaTombolLain } from "../components/bagian-formulir";
import { alatSiapkanAda, type NamaBaca } from "./alat";
import type { Tautan } from "./baca-usaha";
import { KartuUsulan } from "./kartu-usulan";
import { panggilanDari, teksDari } from "./kiriman";
import { semuaLampiran } from "./lampiran";
import { LampiranTerkirim } from "./lampiran-ui";
import { Maskot, type Suasana } from "./maskot";
import { uraikan, type Potong } from "./uraian";
import type { Asisten } from "./use-asisten";

const fokus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const sedang: Record<NamaBaca, string> = {
  lihat_pesanan: "Membaca pesanan",
  lihat_porsi: "Menghitung porsi",
  lihat_penjualan: "Membaca penjualan",
  lihat_langganan: "Membaca langganan",
  lihat_menu: "Membaca menu",
  lihat_pengaturan: "Membaca pengaturan",
  buka_halaman: "Mencari halamannya",
};

/** Kata dipasang satu per satu, jadi hanya kata yang baru datang yang bergerak. */
function Kata({ isi, mengalir }: { isi: Potong[]; mengalir: boolean }) {
  return isi.map((p, i) => {
    const kata = mengalir
      ? p.teks.split(/(\s+)/).map((k, j) =>
          k.trim() ? (
            <span className="asisten-kata" key={j}>
              {k}
            </span>
          ) : (
            k
          ),
        )
      : p.teks;
    return p.tebal ? (
      <strong className="font-semibold" key={i}>
        {kata}
      </strong>
    ) : (
      <span key={i}>{kata}</span>
    );
  });
}

export function Jawaban({ teks, mengalir }: { teks: string; mengalir: boolean }) {
  return uraikan(teks).map((b, i) => {
    if (b.jenis === "paragraf") {
      return (
        <p className="break-words whitespace-pre-line" key={i}>
          <Kata isi={b.isi} mengalir={mengalir} />
        </p>
      );
    }
    const butir = b.butir.map((isi, j) => (
      <li className="pl-0.5 break-words" key={j}>
        <Kata isi={isi} mengalir={mengalir} />
      </li>
    ));
    return b.bernomor ? (
      <ol className="m-0 grid list-decimal gap-1 pl-5" key={i} start={b.mulai}>
        {butir}
      </ol>
    ) : (
      <ul className="m-0 grid list-disc gap-1 pl-5" key={i}>
        {butir}
      </ul>
    );
  });
}

function TombolSalin({ teks }: { teks: string }) {
  const [disalin, setDisalin] = useState(false);
  useEffect(() => {
    if (!disalin) return;
    const jeda = window.setTimeout(() => setDisalin(false), 1800);
    return () => window.clearTimeout(jeda);
  }, [disalin]);
  return (
    <button
      aria-label={disalin ? "Jawaban disalin" : "Salin jawaban"}
      className={`grid size-7 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-muted opacity-0 transition-opacity group-hover:opacity-100 hover:bg-[#f2f2f2] hover:text-ink focus-visible:opacity-100 max-md:size-10 [@media(hover:none)]:opacity-100 ${fokus}`}
      onClick={() =>
        navigator.clipboard.writeText(teks.replace(/\*\*/g, "")).then(
          () => setDisalin(true),
          () => {},
        )
      }
      type="button"
    >
      {disalin ? (
        <Check aria-hidden="true" size={15} />
      ) : (
        <Copy aria-hidden="true" size={15} />
      )}
    </button>
  );
}

/** Tautan hanya dari hasil alat di sini, tidak pernah dari tulisan model. */
function tautanDari(pesan: UIMessage): Tautan[] {
  const hasil = new Map<string, Tautan>();
  for (const b of pesan.parts) {
    const output = panggilanDari(b)?.output as { tautan?: unknown } | undefined;
    for (const t of Array.isArray(output?.tautan) ? (output.tautan as Tautan[]) : []) {
      if (typeof t?.label === "string" && typeof t.href === "string" && t.href.startsWith("/dashboard")) {
        hasil.set(t.href, t);
      }
    }
  }
  return [...hasil.values()].slice(0, 3);
}

function PesanAsisten({
  pesan,
  mengalir,
  asisten,
}: {
  pesan: UIMessage;
  mengalir: boolean;
  asisten: Asisten;
}) {
  const teks = teksDari(pesan);
  const tautan = mengalir ? [] : tautanDari(pesan);
  const isi = pesan.parts.map((b, i) => {
    if (b.type === "text") {
      return b.text.trim() ? (
        <div className="asisten-jawaban grid gap-2.5" key={i}>
          <Jawaban mengalir={mengalir} teks={b.text} />
        </div>
      ) : null;
    }
    const alat = panggilanDari(b);
    return alat && alat.state === "output-available" && alatSiapkanAda(alat.nama) ? (
      <KartuUsulan alat={alat} asisten={asisten} key={alat.id} />
    ) : null;
  });
  if (isi.every((b) => b === null) && tautan.length === 0) return null;
  return (
    <div className="group grid gap-2.5 text-[13.5px] leading-[1.55] text-ink">
      {isi}
      {tautan.length > 0 ? (
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {tautan.map((t) => (
            <li key={t.href}>
              <Link className={`${gayaTombolLain} no-underline`} href={t.href}>
                {t.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      {teks && !mengalir ? (
        <div className="-mt-1.5 -ml-1.5">
          <TombolSalin teks={teks} />
        </div>
      ) : null}
    </div>
  );
}

function keadaanKini(pesan: UIMessage | undefined): string | null {
  const akhir = pesan?.role === "assistant" ? pesan.parts.at(-1) : undefined;
  if (akhir?.type === "text" && akhir.text.trim()) return null;
  const alat = akhir && panggilanDari(akhir);
  if (!alat) return "Berpikir";
  return alatSiapkanAda(alat.nama)
    ? alat.state === "output-available"
      ? "Merapikan jawaban"
      : "Menyiapkan usulan"
    : (sedang[alat.nama as NamaBaca] ?? "Berpikir");
}

/** Raut maskot mengikuti keadaan obrolan, lalu senang sebentar sesudah usulan disimpan. */
export function useSuasana({ pesan, sibuk, keputusan }: Asisten): Suasana {
  const tersimpan = Object.values(keputusan).filter((k) => k.status === "disimpan").length;
  const sebelumnya = useRef(tersimpan);
  const [senang, setSenang] = useState(false);
  useEffect(() => {
    const bertambah = tersimpan === sebelumnya.current + 1;
    sebelumnya.current = tersimpan;
    if (!bertambah) return;
    setSenang(true);
    const jeda = window.setTimeout(() => setSenang(false), 1600);
    return () => window.clearTimeout(jeda);
  }, [tersimpan]);
  if (sibuk) return keadaanKini(pesan.at(-1)) ? "berpikir" : "bicara";
  return senang ? "senang" : "diam";
}

export function Percakapan({
  asisten,
  className = "",
  children,
}: {
  asisten: Asisten;
  className?: string;
  /** Tampil selama belum ada pesan. */
  children?: ReactNode;
}) {
  const { pesan, sibuk, galat } = asisten;
  const suasana = useSuasana(asisten);
  const wadah = useRef<HTMLDivElement>(null);
  const diBawah = useRef(true);
  const akhir = pesan.at(-1);
  const keadaan = sibuk ? keadaanKini(akhir) : null;
  const pertanyaan = pesan.filter((p) => p.role === "user").length;
  // Model kadang berhenti setelah membaca data tanpa menulis apa pun.
  const terputus =
    !sibuk &&
    !galat &&
    akhir?.role === "assistant" &&
    !teksDari(akhir) &&
    !akhir.parts.some((b) => alatSiapkanAda(panggilanDari(b)?.nama ?? ""));

  useLayoutEffect(() => {
    diBawah.current = true;
  }, [pertanyaan]);
  // Mengikuti jawaban, kecuali pemilik sedang menggulir ke atas.
  useLayoutEffect(() => {
    const w = wadah.current;
    if (w && pesan.length > 0 && diBawah.current) w.scrollTop = w.scrollHeight;
  });

  return (
    <div
      className={`overflow-y-auto overscroll-contain ${className}`}
      onScroll={({ currentTarget: w }) => {
        diBawah.current = w.scrollHeight - w.scrollTop - w.clientHeight < 60;
      }}
      ref={wadah}
    >
      {pesan.length === 0 && !galat ? (
        children
      ) : (
        <div aria-busy={sibuk} aria-live="polite" className="mx-auto grid max-w-[680px] gap-5" role="log">
          {pesan.map((p) =>
            p.role === "user" ? (
              <Fragment key={p.id}>
              <LampiranTerkirim daftar={semuaLampiran(p)} rapat={teksDari(p) !== ""} />
              {teksDari(p) ? <p
                className="asisten-pertanyaan beranda-saran-masuk ml-auto w-fit max-w-[85%] rounded-[18px] bg-[#f1f3ef] px-3.5 py-2 text-[13.5px] leading-[1.5] break-words whitespace-pre-wrap text-ink"
              >
                {teksDari(p)}
              </p> : null}
              </Fragment>
            ) : (
              <PesanAsisten
                asisten={asisten}
                key={p.id}
                mengalir={sibuk && p === akhir}
                pesan={p}
              />
            ),
          )}
          {/* Satu-satunya maskot di obrolan: berpikir, bicara, lalu diam di bawah jawaban terakhir. */}
          {galat || terputus ? null : (
            <div className="flex items-center gap-2 text-[13px] leading-5">
              <Maskot className="w-7 shrink-0" suasana={suasana} />
              <p role="status">
                {keadaan ? <span className="asisten-kilau">{keadaan}</span> : null}
              </p>
            </div>
          )}
          {galat || terputus ? (
            <div className="grid justify-items-start gap-2 text-[13px] leading-5">
              <p className={`asisten-kabar ${galat ? "text-[#a33535]" : "text-muted"}`} role={galat ? "alert" : undefined}>
                {galat ?? "Jawabannya terhenti di tengah."}
              </p>
              <button className={`${gayaTombolLain} gap-1.5`} onClick={asisten.ulangi} type="button">
                <ArrowClockwise aria-hidden="true" size={15} />
                Coba lagi
              </button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

/** Satu tombol: kirim saat menulis, hentikan selama menjawab. */
export function TombolKirim({
  sibuk,
  kosong,
  onKirim,
  onBerhenti,
}: {
  sibuk: boolean;
  kosong: boolean;
  onKirim: () => void;
  onBerhenti: () => void;
}) {
  return (
    <button
      aria-label={sibuk ? "Hentikan jawaban" : "Kirim"}
      className={`grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-[#101010] text-white transition-[background-color,scale] hover:bg-[#303030] active:scale-95 disabled:cursor-not-allowed disabled:bg-[#e5e5e5] disabled:text-[#777] max-md:size-10 motion-reduce:transition-none ${fokus}`}
      disabled={!sibuk && kosong}
      onClick={sibuk ? onBerhenti : onKirim}
      type="button"
    >
      {sibuk ? (
        <Stop aria-hidden="true" size={13} weight="fill" />
      ) : (
        <ArrowUp aria-hidden="true" size={16} weight="bold" />
      )}
    </button>
  );
}
