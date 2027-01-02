import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { DashboardShell } from "./components/dashboard-shell";
import { IsiHalaman } from "./components/isi-halaman";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const tersimpan = (await cookies()).get("sidebar_state")?.value;

  return (
    <DashboardShell defaultOpen={tersimpan !== "false"}>
      <Toaster position="top-center" />
      <IsiHalaman>{children}</IsiHalaman>
    </DashboardShell>
  );
}
