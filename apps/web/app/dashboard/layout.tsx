import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { PageTransition } from "@/components/animate-ui/components/page-transition";
import { DashboardShell } from "./components/dashboard-shell";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const tersimpan = (await cookies()).get("sidebar_state")?.value;

  return (
    <DashboardShell defaultOpen={tersimpan !== "false"}>
      <PageTransition className="w-full" effect="slide">
        {children}
      </PageTransition>
    </DashboardShell>
  );
}
