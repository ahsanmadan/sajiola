"use client";

import { Provider as SidebarProvider } from "@animate-ui/react/primitives/sidebar";
import { useState, type ReactNode } from "react";
import { DashboardSidebar } from "./dashboard-sidebar";

export function DashboardShell({
  defaultOpen,
  children,
}: {
  defaultOpen: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <SidebarProvider
      className="group isolate flex min-h-dvh flex-col bg-[#0a0a0a] md:flex-row"
      data-collapsible={open ? "" : "icon"}
      onOpenChange={setOpen}
      open={open}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 -z-10 h-[25rem] bg-no-repeat"
        style={{
          backgroundImage:
            "linear-gradient(rgba(70,131,17,0) 81.93%, rgba(70,131,17,0.4) 96.87%, rgba(176,202,16,0.4) 100%)",
          backgroundPosition: "0 100%",
          backgroundSize: "100% 100vh",
        }}
      />
      <DashboardSidebar current="/dashboard" />
      <main className="min-w-0 flex-1 bg-white md:mb-1 md:mr-1 md:mt-1 md:rounded-2xl">
        {children}
      </main>
    </SidebarProvider>
  );
}
