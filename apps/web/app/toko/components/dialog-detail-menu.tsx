"use client";

import { CheckCircle, Minus, Plus } from "@phosphor-icons/react";
import Image from "next/image";
import { useState } from "react";
import { Dialog } from "@/components/animate-ui/dialog";
import { formatRupiah, type MenuKatalog } from "./data-toko";

function IsiDialogDetail({
  menu,
  onTambah,
  onTutup,
}: {
  menu: MenuKatalog;
  onTambah: (menu: MenuKatalog, jumlahPorsi: number, catatan: string) => void;
  onTutup: () => void;
}) {
  const [jumlahPorsi, setJumlahPorsi] = useState(menu.minimalPorsi);
  const [catatan, setCatatan] = useState("");

  const gayaLayanan =
    menu.layanan === "Langganan"
      ? "bg-[#cdf0cd] text-[#0f5f1f]"
      : menu.layanan === "Katering Acara"
        ? "bg-[#e8f4fb] text-[#1b5e8a]"
        : "bg-[#fef3c7] text-[#854d0e]";

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-2xl bg-[#f2f4f2]">
        <Image
          alt={menu.altGambar}
          className="aspect-[16/9] w-full object-cover"
          height={360}
          src={menu.gambar}
          width={640}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-[12px] font-medium ${gayaLayanan}`}
        >
          {menu.layanan}
        </span>
        <span className="rounded-full bg-[#f2f4f2] px-2.5 py-0.5 text-[12px] text-[#465249]">
          {menu.kategori}
        </span>
        <span className="text-[12px] text-[#5d685f]">
          Minimal {menu.minimalPorsi} porsi
        </span>
      </div>

      <p className="text-[14px] leading-6 text-[#465249]">{menu.ringkasan}</p>

      <div className="rounded-2xl bg-[#f7f9f7] p-4">
        <p className="text-[13px] font-semibold text-[#101010]">Isi paket</p>
        <ul className="mt-2 space-y-1.5">
          {menu.isiPaket.map((baris) => (
            <li
              className="flex items-start gap-2 text-[13px] leading-5 text-[#465249]"
              key={baris}
            >
              <CheckCircle
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-[#015f1d]"
                size={16}
                weight="fill"
              />
              <span>{baris}</span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <label
          className="block text-[13px] font-medium text-[#101010]"
          htmlFor="catatan-pelanggan"
        >
          Catatan alergi / pantangan (opsional)
        </label>
        <textarea
          className="mt-1.5 w-full rounded-xl border border-[#d8ded8] bg-white px-3 py-2 text-[13px] leading-5 text-[#101010] placeholder:text-[#8a8a8a] focus-visible:border-[#015f1d] focus-visible:outline-none"
          id="catatan-pelanggan"
          onChange={(e) => setCatatan(e.target.value)}
          placeholder="Contoh: tanpa kacang, sambal dipisah, tidak pedas"
          rows={2}
          value={catatan}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e5e9e5] pt-4">
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center rounded-full border border-[#d8ded8] bg-white p-0.5">
            <button
              aria-label="Kurangi jumlah porsi"
              className="grid size-8 place-items-center rounded-full text-[#101010] hover:bg-[#f2f4f2] disabled:opacity-40"
              disabled={jumlahPorsi <= menu.minimalPorsi}
              onClick={() =>
                setJumlahPorsi((nilai) =>
                  Math.max(menu.minimalPorsi, nilai - 1),
                )
              }
              type="button"
            >
              <Minus aria-hidden="true" size={14} />
            </button>
            <span className="min-w-10 text-center text-[14px] font-semibold text-[#101010]">
              {jumlahPorsi}
            </span>
            <button
              aria-label="Tambah jumlah porsi"
              className="grid size-8 place-items-center rounded-full text-[#101010] hover:bg-[#f2f4f2]"
              onClick={() => setJumlahPorsi((nilai) => nilai + 1)}
              type="button"
            >
              <Plus aria-hidden="true" size={14} />
            </button>
          </div>
          <div>
            <p className="text-[11px] text-[#5d685f]">Subtotal</p>
            <p className="text-[15px] font-semibold text-[#101010]">
              {formatRupiah(menu.hargaPerPorsi * jumlahPorsi)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            className="h-9 rounded-full border border-[#d8ded8] bg-white px-4 text-[13px] font-medium text-[#101010] hover:bg-[#f2f4f2]"
            onClick={onTutup}
            type="button"
          >
            Tutup
          </button>
          <button
            className="h-9 rounded-full bg-[#015f1d] px-5 text-[13px] font-semibold text-white hover:bg-[#014d18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015f1d]"
            onClick={() => onTambah(menu, jumlahPorsi, catatan.trim())}
            type="button"
          >
            Tambah ke keranjang
          </button>
        </div>
      </div>
    </div>
  );
}

export function DialogDetailMenu({
  menu,
  onTutup,
  onTambah,
}: {
  menu: MenuKatalog | null;
  onTutup: () => void;
  onTambah: (menu: MenuKatalog, jumlahPorsi: number, catatan: string) => void;
}) {
  return (
    <Dialog
      buka={Boolean(menu)}
      judul={menu?.nama ?? "Detail menu"}
      onTutup={onTutup}
    >
      {menu ? (
        <IsiDialogDetail
          key={menu.id}
          menu={menu}
          onTambah={onTambah}
          onTutup={onTutup}
        />
      ) : null}
    </Dialog>
  );
}
