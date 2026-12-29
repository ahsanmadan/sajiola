import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { PageTransition } from "@/components/animate-ui/components/page-transition";
import { Toaster } from "@/components/ui/sonner";
import { AdminShell } from "./components/admin-shell";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const tersimpan = (await cookies()).get("sidebar_state")?.value;

  return (
    <AdminShell defaultOpen={tersimpan !== "false"}>
      <Toaster position="top-center" />
      <PageTransition className="w-full" effect="slide">
        {children}
      </PageTransition>
    </AdminShell>
  );
}
