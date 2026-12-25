"use client";

import { ArrowSquareOut, MapPin } from "@phosphor-icons/react";
import { useState, type FormEvent } from "react";
import { Dialog } from "@/components/animate-ui/dialog";
import {
  tautanGoogleMaps,
  type AlamatPelanggan,
} from "./data-akun";

export type DataFormAlamat = Omit<AlamatPelanggan, "id">;

const gayaInput =
  "mt-1.5 h-10 w-full rounded-xl border border-[#d8ded8] bg-white px-3 text-[13px] text-[#101010] placeholder:text-[#8a8a8a] focus-visible:border-[#015f1d] focus-visible:outline-none";

function nilaiAwalAlamat(alamat?: AlamatPelanggan | null): DataFormAlamat {
  if (alamat) {
    return {
      label: alamat.label,
      penerima: alamat.penerima,
      noHp: alamat.noHp,
      alamatLengkap: alamat.alamatLengkap,
      patokan: alamat.patokan,
      latitude: alamat.latitude,
      longitude: alamat.longitude,
      utama: alamat.utama,
    };
  }
  return {
    label: "Rumah",
    penerima: "",
    noHp: "",
    alamatLengkap: "",
    patokan: "",
    latitude: "-6.200000",
    longitude: "106.816666",
    utama: false,
  };
}

function IsiDialogAlamat({
  alamatEdit,
  onSimpan,
  onTutup,
}: {
  alamatEdit: AlamatPelanggan | null;
  onSimpan: (data: DataFormAlamat) => void;
  onTutup: () => void;
}) {
  const [form, setForm] = useState<DataFormAlamat>(() =>
    nilaiAwalAlamat(alamatEdit),
  );
  const [galat, setGalat] = useState("");

  function ubahField<K extends keyof DataFormAlamat>(
    kunci: K,
    nilai: DataFormAlamat[K],
  ) {
    setForm((sebelumnya) => ({ ...sebelumnya, [kunci]: nilai }));
    if (galat) setGalat("");
  }

  function tanganiSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.label.trim()) {
      setGalat("Label alamat wajib diisi (mis. Rumah atau Kantor).");
      return;
    }
    if (!form.penerima.trim()) {
      setGalat("Nama penerima wajib diisi.");
      return;
    }
    if (!form.alamatLengkap.trim()) {
      setGalat("Alamat lengkap wajib diisi.");
      return;
    }

    onSimpan({
      ...form,
      label: form.label.trim(),
      penerima: form.penerima.trim(),
      noHp: form.noHp.trim(),
      alamatLengkap: form.alamatLengkap.trim(),
      patokan: form.patokan.trim(),
      latitude: form.latitude.trim(),
      longitude: form.longitude.trim(),
    });
  }

  return (
    <form className="space-y-4" onSubmit={tanganiSubmit}>
      {galat ? (
        <div
          className="rounded-xl border border-[#f5c2c7] bg-[#fdf2f2] px-3 py-2 text-[13px] text-[#991b1b]"
          role="alert"
        >
          {galat}
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label
            className="block text-[13px] font-medium text-[#101010]"
            htmlFor="label-alamat"
          >
            Label alamat
          </label>
          <input
            className={gayaInput}
            id="label-alamat"
            onChange={(e) => ubahField("label", e.target.value)}
            placeholder="Rumah, Kantor, Lokasi Acara"
            type="text"
            value={form.label}
          />
        </div>

        <div>
          <label
            className="block text-[13px] font-medium text-[#101010]"
            htmlFor="penerima-alamat"
          >
            Nama penerima
          </label>
          <input
            className={gayaInput}
            id="penerima-alamat"
            onChange={(e) => ubahField("penerima", e.target.value)}
            placeholder="Nama penerima pesanan"
            type="text"
            value={form.penerima}
          />
        </div>

        <div className="sm:col-span-2">
          <label
            className="block text-[13px] font-medium text-[#101010]"
            htmlFor="hp-alamat"
          >
            Nomor HP penerima
          </label>
          <input
            className={gayaInput}
            id="hp-alamat"
            onChange={(e) => ubahField("noHp", e.target.value)}
            placeholder="08xx-xxxx-xxxx"
            type="text"
            value={form.noHp}
          />
        </div>

        <div className="sm:col-span-2">
          <label
            className="block text-[13px] font-medium text-[#101010]"
            htmlFor="lengkap-alamat"
          >
            Alamat lengkap
          </label>
          <textarea
            className="mt-1.5 w-full rounded-xl border border-[#d8ded8] bg-white px-3 py-2 text-[13px] leading-5 text-[#101010] placeholder:text-[#8a8a8a] focus-visible:border-[#015f1d] focus-visible:outline-none"
            id="lengkap-alamat"
            onChange={(e) => ubahField("alamatLengkap", e.target.value)}
            placeholder="Nama jalan, nomor rumah, kelurahan, kecamatan, kota"
            rows={2}
            value={form.alamatLengkap}
          />
        </div>

        <div className="sm:col-span-2">
          <label
            className="block text-[13px] font-medium text-[#101010]"
            htmlFor="patokan-alamat"
          >
            Patokan tambahan (opsional)
          </label>
          <input
            className={gayaInput}
            id="patokan-alamat"
            onChange={(e) => ubahField("patokan", e.target.value)}
            placeholder="Contoh: Pagar hitam depan taman"
            type="text"
            value={form.patokan}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-[#e5e9e5] bg-[#f7f9f7] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#101010]">
            <MapPin
              aria-hidden="true"
              className="text-[#015f1d]"
              size={16}
              weight="fill"
            />
            Titik Koordinat Google Maps
          </span>
          <a
            className="inline-flex items-center gap-1 text-[12px] font-medium text-[#015f1d] no-underline hover:underline"
            href={tautanGoogleMaps(form)}
            rel="noopener noreferrer"
            target="_blank"
          >
            Cek di Google Maps
            <ArrowSquareOut aria-hidden="true" size={13} />
          </a>
        </div>

        <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
          <div>
            <label
              className="block text-[12px] text-[#5d685f]"
              htmlFor="lat-alamat"
            >
              Latitude
            </label>
            <input
              className={gayaInput}
              id="lat-alamat"
              onChange={(e) => ubahField("latitude", e.target.value)}
              placeholder="-6.200000"
              type="text"
              value={form.latitude}
            />
          </div>
          <div>
            <label
              className="block text-[12px] text-[#5d685f]"
              htmlFor="lng-alamat"
            >
              Longitude
            </label>
            <input
              className={gayaInput}
              id="lng-alamat"
              onChange={(e) => ubahField("longitude", e.target.value)}
              placeholder="106.816666"
              type="text"
              value={form.longitude}
            />
          </div>
        </div>
        <p className="mt-2 text-[11px] leading-4 text-[#5d685f]">
          Peta interaktif (geser pin Google Maps) aktif setelah Google Maps API
          key ditambahkan.
        </p>
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-[#101010]">
        <input
          checked={form.utama}
          className="size-4 accent-[#015f1d]"
          onChange={(e) => ubahField("utama", e.target.checked)}
          type="checkbox"
        />
        Jadikan alamat pengantaran utama
      </label>

      <div className="flex justify-end gap-2 pt-2">
        <button
          className="h-9 rounded-full border border-[#d8ded8] bg-white px-4 text-[13px] font-medium text-[#101010] hover:bg-[#f2f4f2]"
          onClick={onTutup}
          type="button"
        >
          Batal
        </button>
        <button
          className="h-9 rounded-full bg-[#015f1d] px-5 text-[13px] font-semibold text-white hover:bg-[#014d18]"
          type="submit"
        >
          {alamatEdit ? "Simpan alamat" : "Tambah alamat"}
        </button>
      </div>
    </form>
  );
}

export function DialogAlamat({
  buka,
  alamatEdit,
  onTutup,
  onSimpan,
}: {
  buka: boolean;
  alamatEdit: AlamatPelanggan | null;
  onTutup: () => void;
  onSimpan: (data: DataFormAlamat) => void;
}) {
  return (
    <Dialog
      buka={buka}
      judul={alamatEdit ? `Edit alamat: ${alamatEdit.label}` : "Tambah alamat baru"}
      onTutup={onTutup}
    >
      {buka ? (
        <IsiDialogAlamat
          alamatEdit={alamatEdit}
          key={alamatEdit?.id ?? "baru"}
          onSimpan={onSimpan}
          onTutup={onTutup}
        />
      ) : null}
    </Dialog>
  );
}

export function DialogHapusAlamat({
  alamat,
  onBatal,
  onKonfirmasi,
}: {
  alamat: AlamatPelanggan | null;
  onBatal: () => void;
  onKonfirmasi: (id: string) => void;
}) {
  return (
    <Dialog
      buka={Boolean(alamat)}
      footer={
        <>
          <button
            className="h-9 rounded-full border border-[#d8ded8] bg-white px-4 text-[13px] font-medium text-[#101010] hover:bg-[#f2f4f2]"
            onClick={onBatal}
            type="button"
          >
            Batal
          </button>
          <button
            className="h-9 rounded-full bg-[#b91c1c] px-4 text-[13px] font-semibold text-white hover:bg-[#991b1b]"
            onClick={() => {
              if (alamat) onKonfirmasi(alamat.id);
            }}
            type="button"
          >
            Ya, hapus alamat
          </button>
        </>
      }
      judul="Hapus alamat ini?"
      onTutup={onBatal}
    >
      <p className="text-[13px] leading-5 text-[#4a4a4a]">
        Alamat{" "}
        <span className="font-semibold text-[#101010]">{alamat?.label}</span> (
        {alamat?.alamatLengkap}) akan dihapus dari Buku Alamat Anda.
      </p>
    </Dialog>
  );
}
