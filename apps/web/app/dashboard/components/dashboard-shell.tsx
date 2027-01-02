"use client";

import { Provider as SidebarProvider } from "@animate-ui/react/primitives/sidebar";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ID_TEMPAT_BILAH } from "./kapsul-simpan";
import { useHalaman } from "./perpindahan";
import { DashboardSidebar } from "./dashboard-sidebar";
import { PengaturanSidebar } from "./pengaturan-sidebar";
import { MenuCatalogProvider } from "../menu/menu-catalog";
import { CustomerCatalogProvider } from "../pelanggan/customer-catalog";

const posisiGulir = new Map<string, number>();

export function DashboardShell({
  defaultOpen,
  children,
}: {
  defaultOpen: boolean;
  children: ReactNode;
}) {
  const { halaman: pathname, memuat } = useHalaman();
  const diPengaturan = pathname.startsWith("/dashboard/pengaturan");
  // Pilihan pengguna di luar Pengaturan. Pengaturan selalu mulai menciut
  // tanpa menimpanya, jadi saat kembali posisinya sama seperti sebelumnya.
  const [open, setOpen] = useState(defaultOpen);
  const [bukaDiPengaturan, setBukaDiPengaturan] = useState(false);
  const terbuka = diPengaturan ? bukaDiPengaturan : open;
  const [panelPengaturan, setPanelPengaturan] = useState(diPengaturan);
  const [animasiMasuk, setAnimasiMasuk] = useState(false);
  const pathnameSebelumnya = useRef(pathname);
  const mainRef = useRef<HTMLElement>(null);
  const pathnameAktif = useRef(pathname);

  // Kepala halaman baru diberi bayangan setelah halamannya digulir.
  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    // Di HP yang bergulir jendelanya, dan di atas area ini masih ada bilah atau daftar menu.
    const tandai = () =>
      main.toggleAttribute(
        "data-tergulir",
        main.scrollTop > 0 || main.getBoundingClientRect().top < 0,
      );
    tandai();
    main.addEventListener("scroll", tandai, { passive: true });
    window.addEventListener("scroll", tandai, { passive: true });
    return () => {
      main.removeEventListener("scroll", tandai);
      window.removeEventListener("scroll", tandai);
    };
  }, []);

  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    const bacaPosisi = () =>
      getComputedStyle(main).overflowY === "auto"
        ? main.scrollTop
        : window.scrollY;
    const simpan = () =>
      posisiGulir.set(pathnameAktif.current, bacaPosisi());
    const klik = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }
      const a = (e.target as Element | null)?.closest("a[href]");
      if (!a || (a as HTMLAnchorElement).target === "_blank") return;
      const url = new URL((a as HTMLAnchorElement).href);
      if (url.origin === location.origin && url.pathname !== location.pathname) {
        simpan();
      }
    };
    document.addEventListener("click", klik, true);
    window.addEventListener("popstate", simpan, true);
    return () => {
      document.removeEventListener("click", klik, true);
      window.removeEventListener("popstate", simpan, true);
    };
  }, []);

  useLayoutEffect(() => {
    // Isian yang difokus lewat Tab tidak boleh bersembunyi di balik kepala atau navigasi ponsel.
    const gulirHp = document.documentElement.classList;
    document.body.dataset.dashboard = "";
    gulirHp.add("scroll-pt-16", "max-md:scroll-pb-24");
    return () => {
      delete document.body.dataset.dashboard;
      gulirHp.remove("scroll-pt-16", "max-md:scroll-pb-24");
    };
  }, []);

  useLayoutEffect(() => {
    pathnameAktif.current = pathname;
    const main = mainRef.current;
    if (!main) return;
    const ke = posisiGulir.get(pathname) ?? 0;
    const pulihkan = () => {
      if (getComputedStyle(main).overflowY === "auto") {
        main.scrollTo({ top: ke, behavior: "instant" });
      } else {
        window.scrollTo({ top: ke, behavior: "instant" });
      }
    };
    pulihkan();
    const raf = requestAnimationFrame(pulihkan);
    return () => cancelAnimationFrame(raf);
    // Kerangkanya pendek, jadi posisinya dipulihkan lagi saat isinya tiba.
  }, [pathname, memuat]);

  useEffect(() => {
    const sebelumnya = pathnameSebelumnya.current;
    pathnameSebelumnya.current = pathname;

    if (diPengaturan) {
      const masukDariLuar =
        !sebelumnya.startsWith("/dashboard/pengaturan") &&
        sebelumnya !== pathname;
      setPanelPengaturan(true);
      if (masukDariLuar) setAnimasiMasuk(true);
      return;
    }

    setAnimasiMasuk(false);
    setBukaDiPengaturan(false);
    const timer = window.setTimeout(() => setPanelPengaturan(false), 200);
    return () => window.clearTimeout(timer);
  }, [diPengaturan, pathname]);

  return (
    <SidebarProvider
      className="sajiola-scroll-theme group isolate flex min-h-dvh [--nav-ponsel:calc(5.5rem+env(safe-area-inset-bottom,0px))] md:[--nav-ponsel:0px] flex-col bg-[#0a0a0a] transition-[padding-top] duration-[460ms] ease-[cubic-bezier(0.22,1,0.36,1)] md:h-dvh md:flex-row md:overflow-hidden motion-reduce:transition-none [body:has([data-view-as])_&]:pt-13"
      data-collapsible={terbuka ? "" : "icon"}
      onOpenChange={diPengaturan ? setBukaDiPengaturan : setOpen}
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
      <main
        className="relative min-w-0 flex-1 scroll-pt-16 bg-white pb-(--nav-ponsel) md:mb-1 md:ml-1 md:mr-1 md:mt-1 md:min-h-0 md:overflow-y-auto md:scroll-smooth md:rounded-2xl"
        ref={mainRef}
      >
        {/* Tempat bilah simpan, supaya di tengah area kerja dan ikut bergeser dengan sidebar. */}
        <div className="pointer-events-none fixed inset-x-0 top-2 z-50 h-0 md:sticky" id={ID_TEMPAT_BILAH} />
        <MenuCatalogProvider>
          <CustomerCatalogProvider>{children}</CustomerCatalogProvider>
        </MenuCatalogProvider>
      </main>
    </SidebarProvider>
  );
}
