"use client";

import { useState, type FormEvent } from "react";
import { Dialog } from "@/components/animate-ui/dialog";
import { BidangPilih } from "@/app/dashboard/pengaturan/components/bidang-pilih";
import {
  Catatan,
  gayaIsian,
  TombolPil,
} from "@/app/dashboard/pengaturan/components/potongan";
import {
  formatRupiah,
  opsiPaketAcara,
  opsiStatusPembayaran,
  opsiStatusProduksi,
  statusProduksiAwal,
  type PesananAcara,
  type StatusPembayaran,
  type StatusProduksi,
} from "./data-pesanan";

export type DataFormPesanan = Omit<PesananAcara, "id" | "kode">;

function nilaiAwalForm(pesanan?: PesananAcara | null): DataFormPesanan {
  if (pesanan) {
    return {
      namaAcara: pesanan.namaAcara,
      pelanggan: pesanan.pelanggan,
      kontak: pesanan.kontak,
      paket: pesanan.paket,
      tanggalKirim: pesanan.tanggalKirim,
      jamKirim: pesanan.jamKirim,
      lokasi: pesanan.lokasi,
      jumlahPorsi: pesanan.jumlahPorsi,
      totalHarga: pesanan.totalHarga,
      nominalDp: pesanan.nominalDp,
      tenggatPelunasan: pesanan.tenggatPelunasan,
      statusPembayaran: pesanan.statusPembayaran,
      statusProduksi: pesanan.statusProduksi,
      catatan: pesanan.catatan,
    };
  }

  return {
    namaAcara: "",
    pelanggan: "",
    kontak: "",
    paket: opsiPaketAcara[0],
    tanggalKirim: "",
    jamKirim: "10:00",
    lokasi: "",
    jumlahPorsi: 50,
    totalHarga: 0,
    nominalDp: 0,
    tenggatPelunasan: "",
    statusPembayaran: "Belum DP",
    statusProduksi: "Menunggu Pelunasan",
    catatan: "",
  };
}

function IsiDialogPesanan({
  pesananEdit,
  onSimpan,
  onTutup,
}: {
  pesananEdit: PesananAcara | null;
  onSimpan: (data: DataFormPesanan) => void;
  onTutup: () => void;
}) {
  const [form, setForm] = useState<DataFormPesanan>(() =>
    nilaiAwalForm(pesananEdit),
  );
  const [galat, setGalat] = useState<string>("");

  const sisa =
    form.statusPembayaran === "Lunas"
      ? 0
      : Math.max(0, form.totalHarga - form.nominalDp);

  function ubahField<K extends keyof DataFormPesanan>(
    kunci: K,
    nilai: DataFormPesanan[K],
  ) {
    setForm((sebelumnya) => ({ ...sebelumnya, [kunci]: nilai }));
    if (galat) setGalat("");
  }

  function ubahStatusPembayaran(nilai: string) {
    const status = nilai as StatusPembayaran;
    setForm((sebelumnya) => {
      const nominalDp =
        status === "Lunas"
          ? sebelumnya.totalHarga
          : status === "Belum DP"
            ? 0
            : sebelumnya.nominalDp;

      const statusProduksi =
        status !== "Lunas" &&
        (sebelumnya.statusProduksi === "Siap Diproduksi" ||
          sebelumnya.statusProduksi === "Diproses" ||
          sebelumnya.statusProduksi === "Selesai")
          ? "Menunggu Pelunasan"
          : sebelumnya.statusProduksi === "Menunggu Pelunasan" &&
              status === "Lunas"
            ? statusProduksiAwal(status)
            : sebelumnya.statusProduksi;

      return {
        ...sebelumnya,
        statusPembayaran: status,
        nominalDp,
        statusProduksi,
      };
    });
    if (galat) setGalat("");
  }

  function tanganiSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.namaAcara.trim()) {
      setGalat("Nama acara wajib diisi.");
      return;
    }
    if (!form.pelanggan.trim()) {
      setGalat("Nama pelanggan wajib diisi.");
      return;
    }
    if (!form.tanggalKirim) {
      setGalat("Tanggal kirim wajib diisi.");
      return;
    }
    if (form.jumlahPorsi <= 0) {
      setGalat("Jumlah porsi harus lebih dari 0.");
      return;
    }
    if (form.totalHarga <= 0) {
      setGalat("Total harga harus lebih dari 0.");
      return;
    }
    if (form.nominalDp < 0 || form.nominalDp > form.totalHarga) {
      setGalat("Nominal DP harus berada antara Rp0 dan total harga.");
      return;
    }
    if (form.statusPembayaran === "DP Dibayar" && form.nominalDp <= 0) {
      setGalat("Masukkan nominal DP jika status pembayaran DP Dibayar.");
      return;
    }

    onSimpan({
      ...form,
      namaAcara: form.namaAcara.trim(),
      pelanggan: form.pelanggan.trim(),
      kontak: form.kontak.trim(),
      lokasi: form.lokasi.trim(),
      catatan: form.catatan.trim(),
      nominalDp: form.statusPembayaran === "Lunas" ? form.totalHarga : form.nominalDp,
    });
  }

  return (
    <form className="space-y-4" id="form-pesanan-acara" onSubmit={tanganiSubmit}>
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
            htmlFor="nama-acara"
          >
            Nama acara
          </label>
          <input
            className={`${gayaIsian} mt-1.5`}
            id="nama-acara"
            onChange={(e) => ubahField("namaAcara", e.target.value)}
            placeholder="Contoh: Rapat Kerja Tahunan PT Nusantara"
            type="text"
            value={form.namaAcara}
          />
        </div>

        <div>
          <label
            className="block text-[13px] leading-5 font-medium text-[#101010]"
            htmlFor="pelanggan-acara"
          >
            Nama pelanggan
          </label>
          <input
            className={`${gayaIsian} mt-1.5`}
            id="pelanggan-acara"
            onChange={(e) => ubahField("pelanggan", e.target.value)}
            placeholder="Nama penanggung jawab"
            type="text"
            value={form.pelanggan}
          />
        </div>

        <div>
          <label
            className="block text-[13px] leading-5 font-medium text-[#101010]"
            htmlFor="kontak-acara"
          >
            Nomor kontak
          </label>
          <input
            className={`${gayaIsian} mt-1.5`}
            id="kontak-acara"
            onChange={(e) => ubahField("kontak", e.target.value)}
            placeholder="08xx-xxxx-xxxx"
            type="text"
            value={form.kontak}
          />
        </div>

        <BidangPilih
          id="paket-acara"
          key={`paket-${pesananEdit?.id ?? "baru"}`}
          label="Paket menu"
          nilai={form.paket}
          onChange={(nilai) => ubahField("paket", nilai)}
          pilihan={opsiPaketAcara}
        />

        <div>
          <label
            className="block text-[13px] leading-5 font-medium text-[#101010]"
            htmlFor="jumlah-porsi"
          >
            Jumlah porsi
          </label>
          <input
            className={`${gayaIsian} mt-1.5`}
            id="jumlah-porsi"
            min={1}
            onChange={(e) =>
              ubahField("jumlahPorsi", Number(e.target.value) || 0)
            }
            type="number"
            value={form.jumlahPorsi || ""}
          />
        </div>

        <div>
          <label
            className="block text-[13px] leading-5 font-medium text-[#101010]"
            htmlFor="tanggal-kirim"
          >
            Tanggal kirim
          </label>
          <input
            className={`${gayaIsian} mt-1.5`}
            id="tanggal-kirim"
            onChange={(e) => ubahField("tanggalKirim", e.target.value)}
            type="date"
            value={form.tanggalKirim}
          />
        </div>

        <div>
          <label
            className="block text-[13px] leading-5 font-medium text-[#101010]"
            htmlFor="jam-kirim"
          >
            Jam kirim
          </label>
          <input
            className={`${gayaIsian} mt-1.5`}
            id="jam-kirim"
            onChange={(e) => ubahField("jamKirim", e.target.value)}
            type="time"
            value={form.jamKirim}
          />
        </div>

        <div className="sm:col-span-2">
          <label
            className="block text-[13px] leading-5 font-medium text-[#101010]"
            htmlFor="lokasi-acara"
          >
            Alamat / lokasi pengantaran
          </label>
          <input
            className={`${gayaIsian} mt-1.5`}
            id="lokasi-acara"
            onChange={(e) => ubahField("lokasi", e.target.value)}
            placeholder="Alamat lengkap atau nama gedung acara"
            type="text"
            value={form.lokasi}
          />
        </div>
      </div>

      <div className="border-t border-[#f2f2f2] pt-4">
        <p className="mb-3 text-[13px] leading-5 font-semibold text-[#101010]">
          Pembayaran &amp; jadwal produksi
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              className="block text-[13px] leading-5 font-medium text-[#101010]"
              htmlFor="total-harga"
            >
              Total harga (Rp)
            </label>
            <input
              className={`${gayaIsian} mt-1.5`}
              id="total-harga"
              min={0}
              onChange={(e) =>
                ubahField("totalHarga", Number(e.target.value) || 0)
              }
              step={1000}
              type="number"
              value={form.totalHarga || ""}
            />
          </div>

          <div>
            <label
              className="block text-[13px] leading-5 font-medium text-[#101010]"
              htmlFor="nominal-dp"
            >
              Nominal DP (Rp)
            </label>
            <input
              className={`${gayaIsian} mt-1.5 disabled:bg-[#f2f2f2] disabled:text-[#8a8a8a]`}
              disabled={form.statusPembayaran === "Lunas"}
              id="nominal-dp"
              min={0}
              onChange={(e) =>
                ubahField("nominalDp", Number(e.target.value) || 0)
              }
              step={1000}
              type="number"
              value={
                form.statusPembayaran === "Lunas"
                  ? form.totalHarga || ""
                  : form.nominalDp || ""
              }
            />
          </div>

          <BidangPilih
            id="status-pembayaran"
            key={`bayar-${pesananEdit?.id ?? "baru"}-${form.statusPembayaran}`}
            label="Status pembayaran"
            nilai={form.statusPembayaran}
            onChange={ubahStatusPembayaran}
            pilihan={opsiStatusPembayaran}
          />

          <div>
            <label
              className="block text-[13px] leading-5 font-medium text-[#101010]"
              htmlFor="tenggat-pelunasan"
            >
              Tenggat pelunasan
            </label>
            <input
              className={`${gayaIsian} mt-1.5`}
              id="tenggat-pelunasan"
              onChange={(e) => ubahField("tenggatPelunasan", e.target.value)}
              type="date"
              value={form.tenggatPelunasan}
            />
          </div>

          <div className="sm:col-span-2">
            <BidangPilih
              id="status-produksi"
              key={`prod-${pesananEdit?.id ?? "baru"}-${form.statusProduksi}`}
              keterangan="Sesuai aturan Sajiola, produksi dimulai setelah pelunasan diverifikasi."
              label="Status produksi"
              nilai={form.statusProduksi}
              onChange={(nilai) =>
                ubahField("statusProduksi", nilai as StatusProduksi)
              }
              pilihan={
                form.statusPembayaran === "Lunas"
                  ? opsiStatusProduksi
                  : ["Menunggu Pelunasan"]
              }
            />
          </div>
        </div>

        <div className="mt-3 rounded-xl bg-[#f7f7f7] px-3 py-2 text-[13px] leading-5 text-[#4a4a4a]">
          Sisa tagihan:{" "}
          <span className="font-semibold text-[#101010]">
            {formatRupiah(sisa)}
          </span>
        </div>
      </div>

      <div>
        <label
          className="block text-[13px] leading-5 font-medium text-[#101010]"
          htmlFor="catatan-pesanan"
        >
          Catatan tambahan
        </label>
        <textarea
          className="mt-1.5 w-full rounded-lg border border-[#d9d9d9] bg-white px-3 py-2 text-[13px] leading-5 text-[#101010] placeholder:text-[#8a8a8a] focus-visible:border-[#101010] focus-visible:outline-none"
          id="catatan-pesanan"
          onChange={(e) => ubahField("catatan", e.target.value)}
          placeholder="Catatan alergi, peralatan sajian, atau permintaan khusus"
          rows={2}
          value={form.catatan}
        />
        <Catatan className="mt-1">
          Perubahan masih disimpan di state lokal browser (belum terhubung ke
          API backend).
        </Catatan>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <TombolPil garis onClick={onTutup}>
          Batal
        </TombolPil>
        <TombolPil gelap type="submit">
          {pesananEdit ? "Simpan perubahan" : "Buat pesanan"}
        </TombolPil>
      </div>
    </form>
  );
}

export function DialogPesanan({
  buka,
  pesananEdit,
  onTutup,
  onSimpan,
}: {
  buka: boolean;
  pesananEdit: PesananAcara | null;
  onTutup: () => void;
  onSimpan: (data: DataFormPesanan) => void;
}) {
  return (
    <Dialog
      buka={buka}
      judul={pesananEdit ? `Edit ${pesananEdit.kode}` : "Buat pesanan acara"}
      onTutup={onTutup}
    >
      {buka ? (
        <IsiDialogPesanan
          key={pesananEdit?.id ?? "baru"}
          onSimpan={onSimpan}
          onTutup={onTutup}
          pesananEdit={pesananEdit}
        />
      ) : null}
    </Dialog>
  );
}
