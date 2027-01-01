"use client";

import { useEffect, useState } from "react";
import { PERISTIWA } from "../notifikasi/use-notifikasi";

export const factCategories = [
  { id: "usaha", label: "Tentang usaha", suggestions: ["Cerita usaha", "Jam operasional", "Kontak pemesanan"] },
  { id: "menu", label: "Menu dan bahan", suggestions: ["Bahan utama", "Pilihan diet", "Alergen"] },
  { id: "pengiriman", label: "Pengiriman", suggestions: ["Area antar", "Jam antar", "Ongkos kirim"] },
  { id: "acara", label: "Pesanan acara", suggestions: ["Minimum porsi", "Batas waktu pesan", "Cara penyajian"] },
  { id: "kebijakan", label: "Kebijakan", suggestions: ["Pembatalan", "Pengembalian dana", "Perubahan jadwal"] },
] as const;

export type FactCategoryId = (typeof factCategories)[number]["id"];

export type AgenticFact = {
  id: string;
  title: string;
  content: string;
  published: boolean;
  // Fakta lama tidak punya kategori; dibaca sebagai "usaha".
  category?: FactCategoryId;
};

export type FactDraft = Required<Omit<AgenticFact, "id">>;

export const maxFacts = 50;
const factsStorageKey = "sajiola-agentic-facts-v1";

export function categoryOf(fact: AgenticFact): FactCategoryId {
  return fact.category ?? "usaha";
}

function isAgenticFact(value: unknown): value is AgenticFact {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const fact = value as Record<string, unknown>;
  return (
    typeof fact.id === "string" &&
    fact.id.length > 0 &&
    typeof fact.title === "string" &&
    fact.title.length > 0 &&
    fact.title.length <= 120 &&
    typeof fact.content === "string" &&
    fact.content.length > 0 &&
    fact.content.length <= 2000 &&
    typeof fact.published === "boolean" &&
    (fact.category === undefined || factCategories.some((category) => category.id === fact.category))
  );
}

export function readFacts() {
  try {
    const raw = window.localStorage.getItem(factsStorageKey);
    if (!raw) return { facts: [] as AgenticFact[], writable: true, warning: "" };
    const parsed: unknown = JSON.parse(raw);
    if (
      !Array.isArray(parsed) ||
      parsed.length > maxFacts ||
      !parsed.every(isAgenticFact) ||
      new Set(parsed.map((fact) => fact.id)).size !== parsed.length
    ) {
      return {
        facts: [] as AgenticFact[],
        writable: false,
        warning: "Fakta lokal tidak dapat dibaca. Perubahan hanya berlaku selama halaman terbuka.",
      };
    }
    return { facts: parsed, writable: true, warning: "" };
  } catch {
    return {
      facts: [] as AgenticFact[],
      writable: false,
      warning: "Penyimpanan fakta lokal tidak tersedia. Perubahan hanya berlaku selama halaman terbuka.",
    };
  }
}

/** `false` bila simpanannya rusak, penuh, atau diblokir. */
export function writeFacts(facts: AgenticFact[]) {
  if (!readFacts().writable) return false;
  try {
    window.localStorage.setItem(factsStorageKey, JSON.stringify(facts));
    return true;
  } catch {
    return false;
  }
}

export function useAgenticFacts() {
  const [facts, setFacts] = useState<AgenticFact[]>([]);
  const [ready, setReady] = useState(false);
  const [writable, setWritable] = useState(false);
  const [warning, setWarning] = useState("");

  useEffect(() => {
    const result = readFacts();
    setFacts(result.facts);
    setWritable(result.writable);
    setWarning(result.warning);
    setReady(true);

    // Fakta juga bisa ditambah asisten atau tab lain.
    const refresh = () => {
      const latest = readFacts();
      if (latest.writable) setFacts(latest.facts);
    };
    window.addEventListener("storage", refresh);
    window.addEventListener(PERISTIWA, refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener(PERISTIWA, refresh);
    };
  }, []);

  function save(next: AgenticFact[]) {
    setFacts(next);
    if (!writable) return;
    try {
      window.localStorage.setItem(factsStorageKey, JSON.stringify(next));
      setWarning("");
    } catch {
      setWritable(false);
      setWarning("Penyimpanan penuh atau tidak tersedia. Perubahan fakta hanya berlaku selama halaman terbuka.");
    }
  }

  return { facts, ready, warning, save };
}
