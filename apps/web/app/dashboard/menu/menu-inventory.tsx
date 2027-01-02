"use client";

import {
  Location01Icon,
  Package01Icon,
  RiceBowl01Icon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ID_USAHA } from "../../_usaha/pengaturan-usaha";
import { kebutuhanPorsi } from "../../_usaha/analitik";
import { muatPesanan } from "../../_usaha/pesanan";
import { PengaturJumlah } from "../components/bagian-formulir";
import { MuatLagi, useBertahap } from "../components/bertahap";
import { DaftarKosong } from "../components/daftar-kosong";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import { DashboardSelect } from "../components/dashboard-select";
import { KapsulSimpan } from "../components/kapsul-simpan";
import { Segmen } from "../components/segmen";
import { formatHariTanggal, formatSingkat, formatTanggal, useLangganan } from "../langganan/bagian";
import {
  useMenuCatalog,
  type MenuRecord,
  type MenuVariant,
} from "./menu-catalog";
import { MenuNavigation } from "./menu-navigation";
import { RangkaDaftar } from "../components/rangka";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const gerak =
  "duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

type Row = { menu: MenuRecord; variant?: MenuVariant };
type Saringan = "semua" | "kurang" | "habis";

const rowId = ({ menu, variant }: Row) => (variant ? `${menu.id}:${variant.id}` : menu.id);
const rowName = ({ menu, variant }: Row) =>
  variant ? `${menu.name}, ${variant.label}` : menu.name;

/** Hijau tua untuk yang dipesan, hijau muda sisanya, bergaris merah bila kurang. */
function BatangPorsi({ perlu, siap }: { perlu: number; siap: number }) {
  const skala = 100 / (Math.max(perlu, siap, 1) * 1.08);
  return (
    <span aria-hidden="true" className="relative block h-3 overflow-hidden rounded-full bg-[#f0f2f0]">
      <span
        className={`absolute inset-y-0 left-0 bg-[#bfdcc7] transition-[width] ${gerak}`}
        style={{ width: `${siap * skala}%` }}
      />
      <span
        className={`absolute inset-y-0 left-0 bg-accent transition-[width] ${gerak}`}
        style={{ width: `${Math.min(perlu, siap) * skala}%` }}
      />
      <span
        className={`absolute inset-y-0 bg-[repeating-linear-gradient(115deg,#e5605c_0_4px,#f3a5a2_4px_7px)] transition-[width,left] ${gerak}`}
        style={{ left: `${siap * skala}%`, width: `${Math.max(0, perlu - siap) * skala}%` }}
      />
    </span>
  );
}

function LabelSisa({ sisa, habis }: { sisa: number; habis: boolean }) {
  return (
    <span
      className={`inline-flex w-max rounded-lg px-2 py-0.5 text-xs leading-5 font-medium whitespace-nowrap ${
        habis
          ? "bg-[#f0f1f0] text-[#4d574f]"
          : sisa < 0
          ? "bg-[#fbe1df] text-[#8c2320]"
          : sisa === 0
            ? "bg-[#fdecc4] text-[#6b4a00]"
            : "bg-[#d9efdf] text-[#1b5230]"
      }`}
    >
      {habis ? "Habis" : sisa < 0 ? `Kurang ${-sisa}` : sisa === 0 ? "Pas" : `Sisa ${sisa}`}
    </span>
  );
}

export function MenuInventory() {
  const { locations, menus, ready, storageWarning, updateStocks } = useMenuCatalog();
  const { isi } = useLangganan();
  const [locationId, setLocationId] = useState("");
  const [query, setQuery] = useState("");
  const [saringan, setSaringan] = useState<Saringan>("semua");
  const [hari, setHari] = useState(0);
  // Jumlah yang diubah disimpan per lokasi, jadi tidak hilang saat lokasi diganti.
  const [drafts, setDrafts] = useState<Record<string, number>>({});
  const [shake, setShake] = useState(0);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (locations.length === 0) return;
    if (!locations.some((location) => location.id === locationId)) {
      setLocationId(
        locations.find((location) => location.isPrimary)?.id ?? locations[0].id,
      );
    }
  }, [locationId, locations]);

  const location = locations.find((item) => item.id === locationId);
  const kebutuhan = useMemo(
    () => (isi ? kebutuhanPorsi(muatPesanan(ID_USAHA), isi.data, isi.kini) : []),
    [isi],
  );
  const rows = menus.flatMap<Row>((menu) =>
    menu.variants.length
      ? menu.variants.map((variant) => ({ menu, variant }))
      : [{ menu }],
  );
  const keyOf = (place: string, { menu, variant }: Row) =>
    `${place}|${menu.id}|${variant?.id ?? ""}`;
  const storedAt = ({ menu, variant }: Row, place: string) =>
    (variant ?? menu).stockByLocation[place] ?? 0;
  const changes = Object.entries(drafts).map(([key, quantity]) => {
    const [place, menuId, variantId] = key.split("|");
    return { locationId: place, menuId, variantId: variantId || undefined, quantity };
  });
  const dirty = changes.length > 0;

  // Sama seperti form menu: selama ada yang belum disimpan, jangan pindah halaman.
  useEffect(() => {
    if (!dirty) return;
    const beforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    const click = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank" || link.pathname === window.location.pathname) return;
      event.preventDefault();
      setShake((current) => current + 1);
    };
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", click, true);
    };
  }, [dirty]);

  function setDraft(key: string, value: number, stored: number) {
    setSaved(false);
    setDrafts((current) => {
      const next = { ...current };
      if (value === stored) delete next[key];
      else next[key] = value;
      return next;
    });
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dirty) return;
    updateStocks(changes);
    setDrafts({});
    setSaved(true);
  }

  // Porsi siap dipakai berurutan, jadi kebutuhan dijumlahkan dari hari ini
  // sampai tiap hari. Menu yang tidak ada di daftar dicatat terpisah.
  const byId = new Map(rows.map((row) => [rowId(row), rowId(row)]));
  const byName = new Map(rows.map((row) => [rowName(row).toLocaleLowerCase("id-ID"), rowId(row)]));
  const perluSampai: Map<string, number>[] = [];
  const lainSampai: Map<string, number>[] = [];
  for (const { menu } of kebutuhan) {
    const perlu = new Map(perluSampai.at(-1));
    const lain = new Map(lainSampai.at(-1));
    for (const { menuId, nama, porsi } of menu) {
      const id = byId.get(menuId) ?? byName.get(nama.toLocaleLowerCase("id-ID"));
      if (id) perlu.set(id, (perlu.get(id) ?? 0) + porsi);
      else lain.set(nama, (lain.get(nama) ?? 0) + porsi);
    }
    perluSampai.push(perlu);
    lainSampai.push(lain);
  }
  const jumlah = (peta?: Map<string, number>) =>
    [...(peta?.values() ?? [])].reduce((total, porsi) => total + porsi, 0);

  const data = rows.map((row) => {
    const id = rowId(row);
    const key = keyOf(locationId, row);
    const before = storedAt(row, locationId);
    const quantity = drafts[key] ?? before;
    const lain = locations.reduce(
      (total, { id: place }) =>
        place === locationId ? total : total + (drafts[keyOf(place, row)] ?? storedAt(row, place)),
      0,
    );
    const perlu = perluSampai[hari]?.get(id) ?? 0;
    return {
      row, id, key, before, quantity, lain, perlu,
      dilacak: row.menu.inventoryTracked,
      siap: quantity + lain,
      seminggu: perluSampai.at(-1)?.get(id) ?? 0,
    };
  });
  const kurangPada = (i: number) =>
    data.filter((d) => d.dilacak && (perluSampai[i]?.get(d.id) ?? 0) > d.siap).length;
  const kurang = kurangPada(hari);
  const dipesan = jumlah(perluSampai[hari]) + jumlah(lainSampai[hari]);
  const siap = data.reduce((total, d) => total + (d.dilacak ? d.siap : 0), 0);
  const tanggalPilihan = kebutuhan[hari]?.tanggal;

  const search = query.trim().toLocaleLowerCase("id-ID");
  const tahap = useBertahap(`${saringan}|${search}`);
  // Yang paling banyak dipesan minggu ini di atas. Urutannya tetap saat hari diganti.
  const shown = data
    .filter(
      (d) =>
        rowName(d.row).toLocaleLowerCase("id-ID").includes(search) &&
        (saringan === "semua" ||
          (d.dilacak &&
            // Memakai jumlah tersimpan supaya baris tidak hilang saat sedang diubah.
            (d.key in drafts ||
              (saringan === "habis" ? d.before === 0 : d.perlu > d.before + d.lain)))),
    )
    .sort((a, b) => b.seminggu - a.seminggu || Number(b.dilacak) - Number(a.dilacak));

  return (
    <div className="px-5 py-4 sm:px-6 sm:pb-5">
      <KapsulSimpan
        form="inventory-form"
        goyang={shake}
        onBuang={() => setDrafts({})}
        tampil={dirty}
        teks={`${changes.length} perubahan belum disimpan`}
      />

      <header className="kepala-lekat flex min-h-7 flex-wrap items-center justify-between gap-3">
        <DashboardPageHeading
          icon={<HugeiconsIcon aria-hidden="true" color="currentColor" icon={Package01Icon} size={20} strokeWidth={1.5} />}
          title="Inventaris porsi"
        />
        <label className="flex items-center gap-2 text-xs font-medium text-ink">
          <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Location01Icon} size={16} strokeWidth={1.5} />
          <span className="sr-only">Lokasi inventaris</span>
          <DashboardSelect
            alignItemWithTrigger={false}
            className="min-w-40 max-md:!h-10"
            height={28}
            id="menu-inventory-location"
            label="Lokasi inventaris"
            onChange={setLocationId}
            options={locations.map((item) => ({ value: item.id, label: item.name }))}
            value={locationId}
          />
        </label>
      </header>
      <MenuNavigation aktif="inventaris" />

      {storageWarning ? (
        <p className="mt-4 rounded-lg border border-[#ead8a6] bg-[#fff9e9] px-3 py-2 text-sm text-[#634b00]" role="alert">
          {storageWarning}
        </p>
      ) : null}
      <p className="sr-only" role="status">{saved ? "Jumlah porsi tersimpan." : ""}</p>

      {!ready ? (
        <RangkaDaftar label="Memuat inventaris" />
      ) : menus.length === 0 ? (
        <DaftarKosong
          aksi={{ label: "Tambah menu", href: "/dashboard/menu/baru" }}
          gambar="/assets/sajiola-empty-inventaris.svg"
          judul="Belum ada porsi untuk diatur"
          keterangan="Tambahkan menu dulu. Jumlah porsinya dimulai dari 0."
        />
      ) : !location ? (
        <p className="px-4 py-8 text-center text-sm text-muted" role="status">
          Belum ada lokasi aktif.
        </p>
      ) : (
        <section aria-label="Inventaris porsi menu">
          {kebutuhan.length > 0 ? (
            <>
              <div
                aria-label="Hitung kebutuhan sampai"
                className="mt-5 grid max-w-[660px] grid-cols-7 gap-y-1"
                role="group"
              >
                {kebutuhan.map(({ tanggal }, i) => {
                  const ada = kurangPada(i);
                  const aktif = i === hari;
                  return (
                    <button
                      aria-label={`Sampai ${i === 0 ? "hari ini" : formatHariTanggal(tanggal)}${ada ? `, ${ada} menu kurang` : ""}`}
                      aria-pressed={aktif}
                      className={`relative cursor-pointer pt-2 pb-3.5 text-center transition-colors active:scale-[0.97] motion-reduce:transition-none ${focusRing} ${
                        aktif
                          ? `bg-[#101010] text-white ${i === 0 ? "rounded-2xl" : "rounded-r-2xl"}`
                          : i < hari
                            ? `bg-[#eef2ee] text-ink ${i === 0 ? "rounded-l-2xl" : ""}`
                            : "rounded-2xl text-ink hover:bg-[#f4f5f4]"
                      }`}
                      key={tanggal}
                      onClick={() => setHari(i)}
                      type="button"
                    >
                      <span className={`block text-xs leading-4 ${aktif ? "text-[#c4c9c4]" : "text-muted"}`}>
                        {i === 0 ? "Hari ini" : formatTanggal(tanggal, { weekday: "short" })}
                      </span>
                      <span className="block text-[17px] leading-6 font-semibold tabular-nums">
                        {Number(tanggal.slice(-2))}
                      </span>
                      {ada ? (
                        <span
                          aria-hidden="true"
                          className="absolute bottom-1.5 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-[#e5484d]"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
              <p
                aria-live="polite"
                className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-0.5 text-[13px] text-muted"
              >
                <strong className="text-[19px] leading-7 font-semibold text-ink tabular-nums">
                  {dipesan} porsi dipesan
                </strong>
                <span>
                  {hari === 0 ? "untuk hari ini" : `sampai ${formatSingkat(tanggalPilihan!)}`}
                  {dipesan === 0
                    ? `, ${siap} porsi siap`
                    : kurang
                      ? `, ${kurang} menu masih kurang`
                      : ", semua menu yang dilacak cukup"}
                </span>
              </p>
              {jumlah(lainSampai[hari]) > 0 ? (
                <p className="mt-0.5 text-xs leading-4 text-muted">
                  Termasuk yang tidak ada di daftar menu:{" "}
                  {[...lainSampai[hari]!].map(([nama, porsi]) => `${nama} (${porsi})`).join(", ")}
                </p>
              ) : null}
            </>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Segmen
              label="Saring menu"
              nilai={saringan}
              onUbah={setSaringan}
              pilihan={[
                { nilai: "semua", label: "Semua" },
                { nilai: "kurang", label: "Kurang" },
                { nilai: "habis", label: "Habis" },
              ]}
            />
            <label className="flex h-8 min-w-52 flex-1 items-center gap-2 rounded-full border border-line bg-white px-3 focus-within:border-[#111] max-md:h-10">
              <HugeiconsIcon aria-hidden="true" className="shrink-0 text-muted" color="currentColor" icon={Search01Icon} size={16} strokeWidth={1.5} />
              <span className="sr-only">Cari menu</span>
              <input
                className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted max-md:text-base"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari menu"
                type="search"
                value={query}
              />
            </label>
          </div>

          <form className="mt-2" id="inventory-form" noValidate onSubmit={save}>
            <ul aria-label={`Porsi menu di ${location.name}`}>
              {shown.slice(0, tahap.banyak).map(({ row, id, key, before, quantity, lain, perlu, dilacak, siap: tersedia }) => {
                const { menu, variant } = row;
                const name = rowName(row);
                return (
                  <li
                    className="grid grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2.5 border-b border-[#edf0ed] py-3 last:border-b-0 lg:grid-cols-[44px_minmax(150px,230px)_minmax(80px,1fr)_92px_266px] lg:gap-x-5"
                    key={id}
                  >
                    {menu.imageDataUrl ? (
                      <Image alt="" className="size-11 rounded-xl bg-[#f5f6f5] object-cover" height={44} src={menu.imageDataUrl} unoptimized width={44} />
                    ) : (
                      <span aria-hidden="true" className="grid size-11 place-items-center rounded-xl bg-[#f5f6f5] text-muted">
                        <HugeiconsIcon color="currentColor" icon={RiceBowl01Icon} size={20} strokeWidth={1.5} />
                      </span>
                    )}
                    <div className="min-w-0">
                      <Link
                        className={`block truncate text-[13px] leading-5 font-medium text-ink no-underline hover:underline ${focusRing}`}
                        href={`/dashboard/menu/${menu.id}`}
                      >
                        {name}
                      </Link>
                      <p className="text-xs leading-4 text-muted tabular-nums">
                        {perlu} dipesan
                        {menu.status === "Aktif" ? "" : `, ${menu.status.toLocaleLowerCase("id-ID")}`}
                        {dilacak && lain > 0 ? `, ${lain} siap di lokasi lain` : ""}
                      </p>
                    </div>
                    {dilacak ? (
                      <>
                        <div className="max-lg:order-1 max-lg:col-span-3">
                          <BatangPorsi perlu={perlu} siap={tersedia} />
                        </div>
                        <LabelSisa habis={tersedia === 0 && perlu === 0} sisa={tersedia - perlu} />
                        <div className="flex items-center justify-end gap-2 max-lg:order-2 max-lg:col-span-3">
                          {key in drafts ? (
                            <span className="text-xs whitespace-nowrap text-muted tabular-nums">semula {before}</span>
                          ) : null}
                          {perlu > tersedia ? (
                            <button
                              className={`h-7 cursor-pointer rounded-full bg-[#101010] px-3 text-xs font-medium whitespace-nowrap text-white tabular-nums transition-colors hover:bg-[#303030] max-md:h-10 motion-reduce:transition-none ${focusRing}`}
                              onClick={() => setDraft(key, perlu - lain, before)}
                              type="button"
                            >
                              Siapkan {perlu - tersedia} lagi
                              <span className="sr-only"> untuk {name}</span>
                            </button>
                          ) : null}
                          <PengaturJumlah
                            jumlah={quantity}
                            nama={`porsi siap ${name}`}
                            onJumlah={(next) => setDraft(key, next, before)}
                          />
                        </div>
                      </>
                    ) : (
                      <p className="text-right text-xs text-muted max-lg:col-start-3 lg:col-span-3">
                        Porsi tidak dilacak
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
            <MuatLagi {...tahap} semua={shown.length} />
            {shown.length === 0 ? (
              <p className="px-4 py-10 text-center text-sm text-muted" role="status">
                {search
                  ? "Tidak ada menu yang cocok."
                  : saringan === "kurang"
                    ? "Tidak ada menu yang kurang."
                    : "Tidak ada menu yang habis."}
              </p>
            ) : null}
          </form>
        </section>
      )}
    </div>
  );
}
