import type { Metadata } from "next";
import { OnboardingWizard } from "./onboarding-wizard";

export const metadata: Metadata = {
  title: "Siapkan usaha | Sajiola",
  description: "Onboarding visual untuk menyiapkan usaha katering di Sajiola.",
};

export default function OnboardingPage() {
  return <OnboardingWizard />;
}
