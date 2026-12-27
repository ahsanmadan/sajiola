import type { Metadata } from "next";
import { AgenticDashboard } from "./agentic-dashboard";

export const metadata: Metadata = {
  title: "Agentik | Sajiola",
  description: "Siapkan katalog dan fakta publik untuk asisten AI Sajiola.",
};

export default function AgentikPage() {
  return <AgenticDashboard developmentMode={process.env.NODE_ENV === "development"} />;
}
