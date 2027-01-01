"use client";

import { Microphone } from "@phosphor-icons/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { galatDikte, sambungDikte } from "./dikte-teks";

/** Belum ada di tipe bawaan TypeScript. */
type Pengenal = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
};
type JendelaSuara = { SpeechRecognition?: new () => Pengenal; webkitSpeechRecognition?: new () => Pengenal };

const KUNCI_PAHAM = "sajiola_dikte_paham_v1";

function pembuatPengenal() {
  const w = window as unknown as JendelaSuara;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

function sudahPaham() {
  try {
    return window.localStorage.getItem(KUNCI_PAHAM) === "1";
  } catch {
    return false;
  }
}

/** Suara jadi tulisan lewat pengenal bawaan browser. Tidak memakai kuota AI. */
export function useDikte(onTeks: (teks: string) => void) {
  const pengenal = useRef<Pengenal | null>(null);
  const [mendengar, setMendengar] = useState(false);
  const [kabar, setKabar] = useState<{ teks: string; tanya: boolean } | null>(null);
  const [awal, setAwal] = useState("");
  const didukung = useSyncExternalStore(
    () => () => {},
    () => Boolean(pembuatPengenal()),
    () => false,
  );

  useEffect(() => () => pengenal.current?.abort(), []);

  function dengarkan(tulisan: string) {
    const Pembuat = pembuatPengenal();
    if (!Pembuat) return;
    const p = new Pembuat();
    pengenal.current = p;
    const selesai = () => {
      if (pengenal.current !== p) return;
      pengenal.current = null;
      setMendengar(false);
    };
    p.lang = "id-ID";
    // Di Android mode terus-menerus mengulang kalimat yang sama, jadi berhenti tiap jeda.
    p.continuous = !/Android/i.test(window.navigator.userAgent);
    p.interimResults = true;
    p.onresult = ({ results }) => {
      if (pengenal.current !== p) return;
      onTeks(sambungDikte(tulisan, Array.from(results, (r) => r[0]?.transcript ?? "").join(" ")));
    };
    p.onerror = ({ error }) => {
      const teks = pengenal.current === p ? galatDikte(error) : null;
      if (teks) setKabar({ teks, tanya: false });
    };
    p.onend = selesai;
    setKabar(null);
    setMendengar(true);
    try {
      p.start();
    } catch {
      selesai();
      setKabar({ teks: galatDikte("") ?? "", tanya: false });
    }
  }

  return {
    didukung,
    mendengar,
    kabar,
    /** Menekan mikrofon: mulai, atau berhenti sambil menunggu kata terakhir. */
    tekan(tulisan: string) {
      if (pengenal.current) return pengenal.current.stop();
      if (sudahPaham()) return dengarkan(tulisan);
      setAwal(tulisan);
      setKabar({
        teks: "Suaramu diubah jadi tulisan oleh layanan browser, bukan Sajiola. Jangan sebut nama, nomor, atau alamat pelanggan.",
        tanya: true,
      });
    },
    setuju() {
      try {
        window.localStorage.setItem(KUNCI_PAHAM, "1");
      } catch {
        // Penyimpanan diblokir: keterangannya muncul lagi lain kali.
      }
      dengarkan(awal);
    },
    tutupKabar: () => setKabar(null),
    /** Berhenti seketika. Ucapan yang belum selesai diolah dibuang. */
    batal() {
      const p = pengenal.current;
      pengenal.current = null;
      setMendengar(false);
      setKabar(null);
      p?.abort();
    },
  };
}

export type Dikte = ReturnType<typeof useDikte>;

const fokus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/** Tidak tampil di browser yang belum punya pengenal suara. */
export function TombolDikte({
  dikte,
  tulisan,
  className = "",
}: {
  dikte: Dikte;
  tulisan: string;
  className?: string;
}) {
  if (!dikte.didukung) return null;
  return (
    <button
      aria-label={dikte.mendengar ? "Berhenti mendikte" : "Dikte"}
      className={`grid size-8 shrink-0 cursor-pointer place-items-center border-0 p-0 text-ink transition-[background-color,border-radius] duration-200 motion-reduce:transition-none ${
        dikte.mendengar
          ? "rounded-full bg-[#cdee7f] hover:bg-[#bfe36c]"
          : "rounded-lg bg-transparent hover:bg-black/5 active:bg-black/10"
      } ${fokus} ${className}`}
      onClick={() => dikte.tekan(tulisan)}
      title={dikte.mendengar ? "Berhenti" : "Dikte"}
      type="button"
    >
      {dikte.mendengar ? (
        <span aria-hidden="true" className="asisten-dengar">
          <i />
          <i />
          <i />
          <i />
        </span>
      ) : (
        <Microphone aria-hidden="true" size={18} />
      )}
    </button>
  );
}

/** Keterangan di tempat: privasi sebelum dikte pertama, atau sebab dikte gagal. */
export function KabarDikte({ dikte, className = "" }: { dikte: Dikte; className?: string }) {
  return (
    <div aria-live="polite" className={dikte.kabar ? className : ""}>
      <span className="sr-only">{dikte.mendengar ? "Mendengarkan" : ""}</span>
      {dikte.kabar ? (
        <div className="beranda-saran-masuk flex flex-wrap items-center gap-x-3 gap-y-2 px-2 text-xs leading-[17px] text-muted">
          <p className="min-w-[200px] flex-1">{dikte.kabar.teks}</p>
          <div className="ml-auto flex gap-1.5">
            <button
              className={`h-8 cursor-pointer rounded-full border-0 bg-transparent px-2.5 font-medium text-ink hover:bg-black/5 max-md:h-10 ${fokus}`}
              onClick={dikte.tutupKabar}
              type="button"
            >
              {dikte.kabar.tanya ? "Batal" : "Tutup"}
            </button>
            {dikte.kabar.tanya ? (
              <button
                className={`h-8 cursor-pointer rounded-full border-0 bg-[#101010] px-3 font-medium text-white hover:bg-[#303030] max-md:h-10 ${fokus}`}
                onClick={dikte.setuju}
                type="button"
              >
                Mulai dikte
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
