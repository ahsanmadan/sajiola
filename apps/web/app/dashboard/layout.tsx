import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { DashboardShell } from "./components/dashboard-shell";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const tersimpan = (await cookies()).get("sidebar_state")?.value;

  return (
    <DashboardShell defaultOpen={tersimpan !== "false"}>{children}</DashboardShell>
  );
}
