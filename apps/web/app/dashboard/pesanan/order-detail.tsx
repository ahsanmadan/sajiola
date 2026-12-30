"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { toast } from "sonner";
import { Dialog } from "../../../components/animate-ui/dialog";
import { ID_USAHA } from "../../_usaha/pengaturan-usaha";
import {
  ALASAN_MAKSIMAL,
  putuskanPesanan,
  subtotalPesanan,
  totalPesanan,
  type KeputusanPesanan,
  type Pesanan,
} from "../../_usaha/pesanan";
import { formatRupiah } from "../menu/menu-utils";

export const formatWaktu = (nilai: string, opsi: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("id-ID", opsi).format(new Date(nilai));

export const jadwalKirim = (p: Pesanan) =>
  `${formatWaktu(`${p.tanggal}T00:00`, { dateStyle: "medium" })}, ${p.jam}`;

export const labelStatus = (status: Pesanan["status"]) => (
  <span
    className={`inline-flex whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium ${
      status === "Diterima"
        ? "bg-[#e3f3e6] text-[#14532d]"
        : status === "Ditolak"
          ? "bg-[#fbe9e9] text-[#8e1f1f]"
          : "bg-[#fdf0d5] text-[#6b4700]"
    }`}
  >
    {status}
  </span>
);

const tombol =
  "inline-flex h-9 cursor-pointer items-center justify-center rounded-full border px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const tombolUtama = `${tombol} border-black bg-black text-white hover:bg-[#303030]`;
const tombolLain = `${tombol} border-line bg-white text-ink hover:bg-[#f2f3f2]`;
const isian =
  "mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-accent aria-invalid:border-[#8e1f1f]";

// "" atau selain angka menjadi NaN supaya ditolak kontrak, bukan dianggap 0.
const angka = (teks: string) => {
  const bersih = teks.replace(/[.\s]/g, "");
  return /^\d+$/.test(bersih) ? Number(bersih) : Number.NaN;
};

function Bagian({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <section className="border-t border-line py-3 text-sm leading-5 break-words text-ink">
      <h2 className="mb-1.5 text-xs font-medium text-muted">{judul}</h2>
      {children}
    </section>
  );
}

function Baris({ label, nilai }: { label: string; nilai: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right">{nilai}</dd>
    </div>
  );
}

export function OrderDetail({
  pesanan,
  onTutup,
  onBerubah,
}: {
  pesanan: Pesanan;
  onTutup: () => void;
  onBerubah: () => void;
}) {
  const [aksi, setAksi] = useState<"terima" | "tolak" | null>(null);
  const [ongkir, setOngkir] = useState("");
  const [dp, setDp] = useState("");
  const [alasan, setAlasan] = useState("");
  const [galat, setGalat] = useState<string | null>(null);
  const { tujuan, pemesan } = pesanan;
  const menunggu = pesanan.status === "Menunggu konfirmasi";
  const statusRef = useRef<HTMLDivElement>(null);
  const terimaRef = useRef<HTMLButtonElement>(null);
  const tolakRef = useRef<HTMLButtonElement>(null);
  const awalnyaMenunggu = useRef(menunggu);

  // Diputuskan di sini atau di tab lain: form dan tombol hilang, jadi fokus
  // dipindah ke baris status supaya tidak jatuh ke luar dialog.
  useEffect(() => {
    if (awalnyaMenunggu.current && !menunggu) statusRef.current?.focus();
  }, [menunggu]);

  function batal() {
    const asal = aksi === "tolak" ? tolakRef : terimaRef;
    flushSync(() => pilih(null));
    asal.current?.focus();
  }

  const atributGalat = galat
    ? { "aria-invalid": true, "aria-describedby": "galat-keputusan" }
    : {};

  function pilih(nilai: typeof aksi) {
    setAksi(nilai);
    setGalat(null);
  }

  function simpan(event: FormEvent) {
    event.preventDefault();
    const keputusan: KeputusanPesanan =
      aksi === "tolak"
        ? { status: "Ditolak", alasan }
        : {
            status: "Diterima",
            ongkir: angka(ongkir),
            dp: pesanan.caraBayar === "dp" ? angka(dp) : null,
          };
    const hasil = putuskanPesanan(ID_USAHA, pesanan.id, keputusan);
    setGalat(hasil.galat);
    // Muat ulang juga saat gagal: bisa jadi sudah diputuskan di tab lain.
    onBerubah();
    if (!hasil.galat) {
      toast.success(
        `Pesanan #${pesanan.nomor} ${keputusan.status.toLowerCase()}.`,
      );
    }
  }

  return (
    <Dialog buka judul={`Pesanan #${pesanan.nomor}`} onTutup={onTutup}>
      <div
        className="mb-3 flex flex-wrap items-center gap-2 rounded text-xs text-muted focus-visible:outline-2 focus-visible:outline-accent"
        ref={statusRef}
        tabIndex={-1}
      >
        {labelStatus(pesanan.status)}
        <span>Belum dibayar</span>
        <span>
          Dipesan{" "}
          {formatWaktu(pesanan.dibuat, {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </span>
      </div>

      <Bagian judul="Pemesan">
        <p>{pemesan.nama}</p>
        <p className="text-muted">
          {[pemesan.noHp, pemesan.email].filter(Boolean).join(", ")}
        </p>
      </Bagian>

      <Bagian judul="Paket">
        <ul className="grid gap-2">
          {pesanan.paket.map((paket, i) => (
            <li key={`${paket.menuId}-${i}`}>
              <div className="flex justify-between gap-4">
                <span className="font-medium">{paket.nama}</span>
                <span className="whitespace-nowrap">
                  {formatRupiah(paket.hargaPerPorsi * paket.jumlahPorsi)}
                </span>
              </div>
              <p className="text-muted">
                {paket.layanan}, {paket.jumlahPorsi} porsi x{" "}
                {formatRupiah(paket.hargaPerPorsi)}
              </p>
              {paket.catatan ? (
                <p className="whitespace-pre-wrap">Catatan: {paket.catatan}</p>
              ) : null}
            </li>
          ))}
        </ul>
      </Bagian>

      <Bagian judul="Tujuan kirim">
        <p>
          {tujuan.penerima}, {tujuan.noHp}
        </p>
        <p className="whitespace-pre-wrap">{tujuan.alamatLengkap}</p>
        {tujuan.patokan ? <p>Patokan: {tujuan.patokan}</p> : null}
        {tujuan.latitude && tujuan.longitude ? (
          <p className="text-muted">
            Titik peta: {tujuan.latitude}, {tujuan.longitude}
          </p>
        ) : null}
      </Bagian>

      <Bagian judul="Jadwal kirim">{jadwalKirim(pesanan)}</Bagian>

      <Bagian judul="Alergi atau pantangan">
        <p className="whitespace-pre-wrap">{pesanan.catatan || "Tidak ada"}</p>
      </Bagian>

      <Bagian judul="Pembayaran">
        <dl className="grid gap-1">
          <Baris
            label="Cara bayar"
            nilai={
              pesanan.caraBayar === "dp"
                ? "DP"
                : pesanan.caraBayar === "lunas"
                  ? "Lunas"
                  : "Belum ditetapkan"
            }
          />
          <Baris label="Subtotal" nilai={formatRupiah(subtotalPesanan(pesanan))} />
          <Baris
            label="Ongkir"
            nilai={
              pesanan.ongkir === null
                ? "Belum ditentukan"
                : pesanan.ongkir === 0
                  ? "Gratis"
                  : formatRupiah(pesanan.ongkir)
            }
          />
          {pesanan.dp !== null ? (
            <Baris label="DP" nilai={formatRupiah(pesanan.dp)} />
          ) : null}
          <div className="font-semibold">
            <Baris
              label={pesanan.ongkir === null ? "Total sebelum ongkir" : "Total"}
              nilai={formatRupiah(totalPesanan(pesanan))}
            />
          </div>
        </dl>
      </Bagian>

      {pesanan.alasan ? (
        <Bagian judul="Alasan penolakan">
          <p className="whitespace-pre-wrap">{pesanan.alasan}</p>
        </Bagian>
      ) : null}

      {menunggu && aksi ? (
        <form className="grid gap-3 border-t border-line pt-3" onSubmit={simpan}>
          {aksi === "tolak" ? (
            <label className="text-sm font-medium text-ink">
              Alasan penolakan
              <textarea
                {...atributGalat}
                autoFocus
                className={isian}
                maxLength={ALASAN_MAKSIMAL}
                onChange={(e) => setAlasan(e.target.value)}
                rows={3}
                value={alasan}
              />
            </label>
          ) : (
            <>
              <label className="text-sm font-medium text-ink">
                Ongkir (Rp), isi 0 bila gratis
                <input
                  {...atributGalat}
                  autoFocus
                  className={isian}
                  inputMode="numeric"
                  onChange={(e) => setOngkir(e.target.value)}
                  value={ongkir}
                />
              </label>
              {pesanan.caraBayar === "dp" ? (
                <label className="text-sm font-medium text-ink">
                  DP (Rp)
                  <input
                    {...atributGalat}
                    className={isian}
                    inputMode="numeric"
                    onChange={(e) => setDp(e.target.value)}
                    value={dp}
                  />
                </label>
              ) : null}
            </>
          )}
          {galat ? (
            <p className="text-sm text-[#8e1f1f]" id="galat-keputusan" role="alert">
              {galat}
            </p>
          ) : null}
          <div className="flex flex-wrap justify-end gap-2">
            <button className={tombolLain} onClick={batal} type="button">
              Batal
            </button>
            <button className={tombolUtama} type="submit">
              {aksi === "tolak" ? "Tolak pesanan" : "Terima pesanan"}
            </button>
          </div>
        </form>
      ) : menunggu ? (
        <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-3">
          <button
            className={tombolLain}
            onClick={() => pilih("tolak")}
            ref={tolakRef}
            type="button"
          >
            Tolak pesanan
          </button>
          <button
            className={tombolUtama}
            onClick={() => pilih("terima")}
            ref={terimaRef}
            type="button"
          >
            Terima pesanan
          </button>
        </div>
      ) : galat ? (
        <p className="border-t border-line pt-3 text-sm text-[#8e1f1f]" role="alert">
          {galat}
        </p>
      ) : null}
    </Dialog>
  );
}
