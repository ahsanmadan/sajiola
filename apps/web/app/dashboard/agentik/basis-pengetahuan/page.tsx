import type { Metadata } from "next";
import { KnowledgeBase } from "./knowledge-base";

export const metadata: Metadata = {
  title: "Basis pengetahuan | Sajiola",
  description: "Kelola fakta publik yang boleh dipakai asisten Sajiola.",
};

export default function KnowledgeBasePage() {
  return <KnowledgeBase />;
}
