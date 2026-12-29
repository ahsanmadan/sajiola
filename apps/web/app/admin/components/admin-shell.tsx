"use client";

import { Provider as SidebarProvider } from "@animate-ui/react/primitives/sidebar";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AdminSidebar } from "./admin-sidebar";

export function AdminShell({
  defaultOpen,
  children,
}: {
  defaultOpen: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(defaultOpen);

  return (
    <SidebarProvider
      className="sajiola-scroll-theme group isolate flex min-h-dvh flex-col bg-[#0a0a0a] md:h-dvh md:flex-row md:overflow-hidden"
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
      <AdminSidebar current={pathname} />
      <main className="relative min-w-0 flex-1 bg-white md:mb-1 md:ml-1 md:mr-1 md:mt-1 md:min-h-0 md:overflow-y-auto md:scroll-smooth md:rounded-2xl">
        {children}
      </main>
    </SidebarProvider>
  );
}
