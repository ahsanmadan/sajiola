"use client";

import { useState, type FormEvent } from "react";
import { Dialog } from "@/components/animate-ui/dialog";
import { BidangPilih } from "@/app/dashboard/pengaturan/components/bidang-pilih";
import {
  Catatan,
  gayaIsian,
  Sakelar,
  TombolPil,
} from "@/app/dashboard/pengaturan/components/potongan";
import {
  opsiJenisLayanan,
  opsiKategoriMenu,
  type JenisLayanan,
  type KategoriMenu,
  type MenuItem,
} from "./data-menu";

export type DataFormMenu = Omit<MenuItem, "id" | "kode">;

function nilaiAwalForm(menu?: MenuItem | null): DataFormMenu {
  if (menu) {
    return {
      nama: menu.nama,
      kategori: menu.kategori,
      layanan: menu.layanan,
      hargaPerPorsi: menu.hargaPerPorsi,
      kuotaHarian: menu.kuotaHarian,
      minimalPorsi: menu.minimalPorsi,
      aktif: menu.aktif,
      deskripsi: menu.deskripsi,
    };
  }

  return {
    nama: "",
    kategori: opsiKategoriMenu[0],
    layanan: opsiJenisLayanan[0],
    hargaPerPorsi: 0,
    kuotaHarian: 50,
    minimalPorsi: 1,
    aktif: true,
    deskripsi: "",
  };
}

function IsiDialogMenu({
  menuEdit,
  onSimpan,
  onTutup,
}: {
  menuEdit: MenuItem | null;
  onSimpan: (data: DataFormMenu) => void;
  onTutup: () => void;
}) {
  const [form, setForm] = useState<DataFormMenu>(() => nilaiAwalForm(menuEdit));
  const [galat, setGalat] = useState("");

  function ubahField<K extends keyof DataFormMenu>(
    kunci: K,
    nilai: DataFormMenu[K],
  ) {
    setForm((sebelumnya) => ({ ...sebelumnya, [kunci]: nilai }));
    if (galat) setGalat("");
  }

  function tanganiSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.nama.trim()) {
      setGalat("Nama menu wajib diisi.");
      return;
    }
    if (form.hargaPerPorsi <= 0) {
      setGalat("Harga per porsi harus lebih dari Rp0.");
      return;
    }
    if (form.kuotaHarian <= 0) {
      setGalat("Kuota porsi harian harus lebih dari 0.");
      return;
    }
    if (form.minimalPorsi < 1) {
      setGalat("Minimal pemesanan minimal 1 porsi.");
      return;
    }
    if (form.minimalPorsi > form.kuotaHarian) {
      setGalat("Minimal pemesanan tidak boleh melebihi kuota harian.");
      return;
    }

    onSimpan({
      ...form,
      nama: form.nama.trim(),
      deskripsi: form.deskripsi.trim(),
    });
  }

  return (
    <form className="space-y-4" id="form-menu-porsi" onSubmit={tanganiSubmit}>
      {galat ? (
        <div
          className="rounded-xl border border-[#f5c2c7] bg-[#fdf2f2] px-3 py-2 text-[13px] leading-5 text-[#991b1b]"
          role="alert"
        >
          {galat}
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            className="block text-[13px] leading-5 font-medium text-[#101010]"
            htmlFor="nama-menu"
          >
            Nama menu
          </label>
          <input
            className={`${gayaIsian} mt-1.5`}
            id="nama-menu"
            onChange={(e) => ubahField("nama", e.target.value)}
            placeholder="Contoh: Nasi Box Ayam Bakar Kecap"
            type="text"
            value={form.nama}
          />
        </div>

        <BidangPilih
          id="kategori-menu"
          key={`kat-${menuEdit?.id ?? "baru"}`}
          label="Kategori"
          nilai={form.kategori}
          onChange={(nilai) => ubahField("kategori", nilai as KategoriMenu)}
          pilihan={opsiKategoriMenu}
        />

        <BidangPilih
          id="layanan-menu"
          key={`lay-${menuEdit?.id ?? "baru"}`}
          label="Jenis layanan"
          nilai={form.layanan}
          onChange={(nilai) => ubahField("layanan", nilai as JenisLayanan)}
          pilihan={opsiJenisLayanan}
        />

        <div>
          <label
            className="block text-[13px] leading-5 font-medium text-[#101010]"
            htmlFor="harga-porsi"
          >
            Harga per porsi (Rp)
          </label>
          <input
            className={`${gayaIsian} mt-1.5`}
            id="harga-porsi"
            min={0}
            onChange={(e) =>
              ubahField("hargaPerPorsi", Number(e.target.value) || 0)
            }
            step={500}
            type="number"
            value={form.hargaPerPorsi || ""}
          />
        </div>

        <div>
          <label
            className="block text-[13px] leading-5 font-medium text-[#101010]"
            htmlFor="kuota-harian"
          >
            Kuota porsi harian
          </label>
          <input
            className={`${gayaIsian} mt-1.5`}
            id="kuota-harian"
            min={1}
            onChange={(e) =>
              ubahField("kuotaHarian", Number(e.target.value) || 0)
            }
            type="number"
            value={form.kuotaHarian || ""}
          />
        </div>

        <div>
          <label
            className="block text-[13px] leading-5 font-medium text-[#101010]"
            htmlFor="minimal-porsi"
          >
            Minimal pemesanan (porsi)
          </label>
          <input
            className={`${gayaIsian} mt-1.5`}
            id="minimal-porsi"
            min={1}
            onChange={(e) =>
              ubahField("minimalPorsi", Number(e.target.value) || 0)
            }
            type="number"
            value={form.minimalPorsi || ""}
          />
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl bg-[#f7f7f7] px-3 py-2 sm:mt-6">
          <div>
            <p className="text-[13px] leading-5 font-medium text-[#101010]">
              Status aktif
            </p>
            <p className="text-[12px] leading-[18px] text-[#4a4a4a]">
              {form.aktif ? "Tersedia untuk dipesan" : "Disembunyikan"}
            </p>
          </div>
          <Sakelar
            checked={form.aktif}
            label="Aktifkan menu"
            onChange={(checked) => ubahField("aktif", checked)}
          />
        </div>

        <div className="sm:col-span-2">
          <label
            className="block text-[13px] leading-5 font-medium text-[#101010]"
            htmlFor="deskripsi-menu"
          >
            Deskripsi singkat
          </label>
          <textarea
            className="mt-1.5 w-full rounded-lg border border-[#d9d9d9] bg-white px-3 py-2 text-[13px] leading-5 text-[#101010] placeholder:text-[#8a8a8a] focus-visible:border-[#101010] focus-visible:outline-none"
            id="deskripsi-menu"
            onChange={(e) => ubahField("deskripsi", e.target.value)}
            placeholder="Isi lauk utama, sayur, pelengkap, atau catatan kemasan"
            rows={2}
            value={form.deskripsi}
          />
          <Catatan className="mt-1">
            Data disimpan sementara di browser (localStorage), belum terhubung
            ke API backend.
          </Catatan>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <TombolPil garis onClick={onTutup}>
          Batal
        </TombolPil>
        <TombolPil gelap type="submit">
          {menuEdit ? "Simpan perubahan" : "Tambahkan menu"}
        </TombolPil>
      </div>
    </form>
  );
}

export function DialogMenu({
  buka,
  menuEdit,
  onTutup,
  onSimpan,
}: {
  buka: boolean;
  menuEdit: MenuItem | null;
  onTutup: () => void;
  onSimpan: (data: DataFormMenu) => void;
}) {
  return (
    <Dialog
      buka={buka}
      judul={menuEdit ? `Edit ${menuEdit.kode}` : "Tambahkan menu baru"}
      onTutup={onTutup}
    >
      {buka ? (
        <IsiDialogMenu
          key={menuEdit?.id ?? "baru"}
          menuEdit={menuEdit}
          onSimpan={onSimpan}
          onTutup={onTutup}
        />
      ) : null}
    </Dialog>
  );
}
