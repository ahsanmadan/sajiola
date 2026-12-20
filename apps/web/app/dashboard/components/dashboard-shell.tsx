"use client";

import { Provider as SidebarProvider } from "@animate-ui/react/primitives/sidebar";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { DashboardSidebar } from "./dashboard-sidebar";
import { PengaturanSidebar } from "./pengaturan-sidebar";

export function DashboardShell({
  defaultOpen,
  children,
}: {
  defaultOpen: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const diPengaturan = pathname.startsWith("/dashboard/pengaturan");
  const [open, setOpen] = useState(() => (diPengaturan ? false : defaultOpen));
  const terbuka = open;
  const [panelPengaturan, setPanelPengaturan] = useState(diPengaturan);
  const [animasiMasuk, setAnimasiMasuk] = useState(false);
  const pathnameSebelumnya = useRef(pathname);

  useEffect(() => {
    const sebelumnya = pathnameSebelumnya.current;
    pathnameSebelumnya.current = pathname;

    if (diPengaturan) {
      const masukDariLuar =
        !sebelumnya.startsWith("/dashboard/pengaturan") &&
        sebelumnya !== pathname;
      setPanelPengaturan(true);
      setOpen(false);
      if (masukDariLuar) setAnimasiMasuk(true);
      return;
    }

    setAnimasiMasuk(false);
    const timer = window.setTimeout(() => setPanelPengaturan(false), 200);
    return () => window.clearTimeout(timer);
  }, [diPengaturan, pathname]);

  return (
    <SidebarProvider
      className="group isolate flex min-h-dvh flex-col bg-[#0a0a0a] md:h-dvh md:flex-row md:overflow-hidden"
      data-collapsible={terbuka ? "" : "icon"}
      onOpenChange={setOpen}
      open={terbuka}
    >
      {diPengaturan ? null : (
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
      )}
      <DashboardSidebar current={pathname} />
      {panelPengaturan ? (
        <PengaturanSidebar
          animasiMasuk={animasiMasuk}
          closing={!diPengaturan}
        />
      ) : null}
      <main className="relative min-w-0 flex-1 bg-white md:mb-1 md:ml-1 md:mr-1 md:mt-1 md:min-h-0 md:overflow-y-auto md:scroll-smooth md:rounded-2xl">
        {children}
      </main>
    </SidebarProvider>
  );
}
