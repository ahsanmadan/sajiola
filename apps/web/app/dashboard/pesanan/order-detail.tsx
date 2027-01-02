"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { toast } from "sonner";
import { pemformatWaktu } from "../../_usaha/format-waktu";
import { ID_USAHA } from "../../_usaha/pengaturan-usaha";
import {
  ALASAN_MAKSIMAL,
  kodePesanan,
  pajakPesanan,
  kelompokDari,
  perluKeputusan,
  punyaAcara,
  putuskanPesanan,
  subtotalPesanan,
  tahapBerikut,
  tahapKini,
  tahapPesanan,
  tandaiTahap,
  totalPesanan,
  urungkanTahap,
  type KeputusanPesanan,
  type Pesanan,
  type Tahap,
} from "../../_usaha/pesanan";
import {
  angkaSaja,
  gayaTombolLain,
  gayaTombolUtama,
  IsianRupiah,
  tulisRupiah,
} from "../components/bagian-formulir";
import { PanelSamping } from "../components/panel-samping";
import { formatRupiah } from "../menu/menu-utils";
import { kabarkanPerubahan } from "../notifikasi/use-notifikasi";

export const formatWaktu = (nilai: string, opsi: Intl.DateTimeFormatOptions) =>
  pemformatWaktu(opsi).format(new Date(nilai));

export const jadwalKirim = (p: Pesanan) =>
  `${formatWaktu(`${p.tanggal}T00:00`, { dateStyle: "medium" })}, ${p.jam}`;

const warnaKelompok: Record<ReturnType<typeof kelompokDari>, string> = {
  "Menunggu konfirmasi": "bg-[#fdf0d5] text-[#6b4700]",
  Diterima: "bg-[#e3f3e6] text-[#14532d]",
  Diproses: "bg-[#e6eef8] text-[#1e3f66]",
  Selesai: "bg-[#eceeec] text-[#3d443f]",
  Ditolak: "bg-[#fbe9e9] text-[#8e1f1f]",
};

export const labelStatus = (p: Pesanan) => (
  <span
    className={`inline-flex whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium ${warnaKelompok[kelompokDari(p)]}`}
  >
    {tahapKini(p) ?? p.status}
  </span>
);

const tombolTahap: Record<Tahap, string> = {
  Dimasak: "Mulai masak",
  "Siap dikirim": "Tandai siap dikirim",
  "Dalam pengiriman": "Mulai kirim",
  Terkirim: "Tandai terkirim",
  "Siap diambil": "Tandai siap diambil",
  Diambil: "Tandai diambil",
};

const isian =
  "mt-1 w-full rounded-[10px] border border-[#d8d8d8] bg-white px-3 py-2 text-sm text-ink outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/10 aria-invalid:border-[#8e1f1f] max-md:text-base";

// Kosong menjadi NaN supaya ditolak kontrak, bukan dianggap 0.
const angka = (teks: string) => (teks ? Number(angkaSaja(teks)) : Number.NaN);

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
  const [ongkir, setOngkir] = useState(() =>
    pesanan.ongkir === null ? "" : tulisRupiah(String(pesanan.ongkir)),
  );
  const [dp, setDp] = useState("");
  const [alasan, setAlasan] = useState("");
  const [galat, setGalat] = useState<string | null>(null);
  const { tujuan, pemesan } = pesanan;
  const menunggu = perluKeputusan(pesanan);
  // Diterima otomatis saat memesan, jadi yang kurang hanya ongkir atau DP-nya.
  const otomatis = menunggu && pesanan.status === "Diterima";
  const kurang = pesanan.ongkir === null ? "ongkir" : "DP";
  const labelTerima = otomatis ? `Isi ${kurang}` : "Terima pesanan";
  const berikut = tahapBerikut(pesanan);
  const kini = tahapKini(pesanan);
  const statusRef = useRef<HTMLDivElement>(null);
  const terimaRef = useRef<HTMLButtonElement>(null);
  const tolakRef = useRef<HTMLButtonElement>(null);
  const awalnyaMenunggu = useRef(menunggu);

  // Diputuskan di sini atau di tab lain: form dan tombol hilang, jadi fokus
  // dipindah ke baris status supaya tidak jatuh ke luar panel.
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
            ongkir: pesanan.ambil ? 0 : angka(ongkir),
            dp: pesanan.caraBayar === "dp" ? angka(dp) : null,
          };
    const hasil = putuskanPesanan(ID_USAHA, pesanan.id, keputusan);
    setGalat(hasil.galat);
    // Muat ulang juga saat gagal: bisa jadi sudah diputuskan di tab lain.
    onBerubah();
    kabarkanPerubahan();
    if (!hasil.galat) {
      toast.success(
        otomatis && aksi === "terima"
          ? `${pesanan.ongkir === null ? "Ongkir" : "DP"} ${kodePesanan(pesanan)} disimpan.`
          : `Pesanan ${kodePesanan(pesanan)} ${keputusan.status.toLowerCase()}.`,
      );
    }
  }

  function ubahTahap(hasil: { galat: string | null }, kabar: string) {
    setGalat(hasil.galat);
    onBerubah();
    kabarkanPerubahan();
    if (!hasil.galat) toast.success(kabar);
  }

  function maju(tahap: Tahap) {
    ubahTahap(
      tandaiTahap(ID_USAHA, pesanan.id, tahap),
      `Pesanan ${kodePesanan(pesanan)} ${tahap.toLowerCase()}.`,
    );
    // Tombolnya hilang setelah tahap terakhir.
    if (tahap === tahapPesanan(pesanan).at(-1)) statusRef.current?.focus();
  }

  function urungkan(tahap: Tahap) {
    ubahTahap(
      urungkanTahap(ID_USAHA, pesanan.id, tahap),
      `Tahap ${tahap.toLowerCase()} dibatalkan.`,
    );
    statusRef.current?.focus();
  }

  return (
    <PanelSamping
      buka
      footer={
        berikut ? (
          <button
            className={gayaTombolUtama}
            key="tahap"
            // Klik kedua dari klik ganda tidak boleh melewati satu tahap lagi.
            onClick={(e) => (e.detail > 1 ? undefined : maju(berikut))}
            type="button"
          >
            {tombolTahap[berikut]}
          </button>
        ) : !menunggu ? null : aksi ? (
          <>
            <button className={gayaTombolLain} onClick={batal} type="button">
              Batal
            </button>
            {/* Tanpa key, tombol pembuka form dipakai ulang jadi submit, dan klik
                yang sama langsung mengirim keputusannya. */}
            <button
              className={gayaTombolUtama}
              form="keputusan-pesanan"
              key="kirim"
              type="submit"
            >
              {aksi === "tolak"
                ? "Tolak pesanan"
                : otomatis
                  ? `Simpan ${kurang}`
                  : "Terima pesanan"}
            </button>
          </>
        ) : (
          <>
            <button
              className={gayaTombolLain}
              onClick={() => pilih("tolak")}
              ref={tolakRef}
              type="button"
            >
              Tolak pesanan
            </button>
            <button
              className={gayaTombolUtama}
              onClick={() => pilih("terima")}
              ref={terimaRef}
              type="button"
            >
              {labelTerima}
            </button>
          </>
        )
      }
      judul={`Pesanan ${kodePesanan(pesanan)}`}
      onTutup={onTutup}
    >
      <div
        className="mb-3 flex flex-wrap items-center gap-2 rounded text-xs text-muted focus-visible:outline-2 focus-visible:outline-accent"
        ref={statusRef}
        tabIndex={-1}
      >
        {labelStatus(pesanan)}
        <span>Belum dibayar</span>
        <span>
          Dipesan{" "}
          {formatWaktu(pesanan.dibuat, {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </span>
      </div>

      {pesanan.status === "Diterima" && !menunggu && punyaAcara(pesanan) ? (
        <Bagian judul="Progres">
          <ol className="grid">
            {tahapPesanan(pesanan).map((tahap, i, semua) => {
              const waktu = pesanan.tahap?.[i];
              return (
                <li
                  aria-current={tahap === kini ? "step" : undefined}
                  className="relative flex min-h-9 gap-3 pb-2 last:min-h-0 last:pb-0"
                  key={tahap}
                >
                  {i < semua.length - 1 ? (
                    <span
                      aria-hidden="true"
                      className={`absolute top-3 bottom-[-4px] left-[7px] w-0.5 transition-colors duration-300 motion-reduce:transition-none ${pesanan.tahap?.[i + 1] ? "bg-accent" : "bg-line"}`}
                    />
                  ) : null}
                  <span
                    aria-hidden="true"
                    className={`relative mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border-2 transition-colors duration-300 motion-reduce:transition-none ${waktu ? "border-accent bg-accent text-white" : "border-[#c4cad3] bg-white text-transparent"}`}
                  >
                    <HugeiconsIcon icon={Tick02Icon} size={10} strokeWidth={3} />
                  </span>
                  <span className={waktu ? "" : "text-muted"}>
                    {tahap}
                    <span className="sr-only">{waktu ? ", sudah ditandai" : ", belum"}</span>
                  </span>
                  {waktu ? (
                    <span className="ml-auto whitespace-nowrap text-muted">
                      {formatWaktu(waktu, { dateStyle: "medium", timeStyle: "short" })}
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ol>
          {kini ? (
            <button
              className={`${gayaTombolLain} mt-2`}
              onClick={() => urungkan(kini)}
              type="button"
            >
              Urungkan {kini.toLowerCase()}
            </button>
          ) : (
            <p className="mt-2 text-muted">
              Pembayaran belum tersedia, jadi pesanan bisa dimasak tanpa menunggu
              pelunasan.
            </p>
          )}
        </Bagian>
      ) : null}

      <Bagian judul="Pemesan">
        <p>{pemesan.nama}</p>
        {pesanan.perusahaan ? <p>{pesanan.perusahaan}</p> : null}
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

      <Bagian judul={pesanan.ambil ? "Diambil sendiri" : "Tujuan kirim"}>
        <p>
          {pesanan.ambil ?? [tujuan.penerima, tujuan.noHp].filter(Boolean).join(", ")}
        </p>
        <p className="whitespace-pre-wrap">{tujuan.alamatLengkap}</p>
        {tujuan.patokan ? <p>Patokan: {tujuan.patokan}</p> : null}
        {pesanan.area ? <p>Area: {pesanan.area}</p> : null}
        {tujuan.latitude && tujuan.longitude ? (
          <p className="text-muted">
            Titik peta: {tujuan.latitude}, {tujuan.longitude}
          </p>
        ) : null}
      </Bagian>

      <Bagian judul={pesanan.ambil ? "Jadwal ambil" : "Jadwal kirim"}>{jadwalKirim(pesanan)}</Bagian>

      <Bagian judul="Alergi atau pantangan">
        <p className="whitespace-pre-wrap">{pesanan.catatan || "Tidak diisi pelanggan"}</p>
      </Bagian>

      {pesanan.dapur ? (
        <Bagian judul="Catatan untuk dapur">
          <p className="whitespace-pre-wrap">{pesanan.dapur}</p>
        </Bagian>
      ) : null}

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
                  ? pesanan.ambil
                    ? "Diambil sendiri"
                    : "Gratis"
                  : formatRupiah(pesanan.ongkir)
            }
          />
          {pesanan.pajak ? (
            <Baris
              label={`Pajak ${String(pesanan.pajak.tarif).replace(".", ",")}%${pesanan.pajak.termasuk ? ", sudah termasuk" : ""}`}
              nilai={formatRupiah(pajakPesanan(pesanan))}
            />
          ) : null}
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

      {pesanan.status === "Diterima" &&
      pesanan.paket.some((paket) => paket.layanan === "Langganan") ? (
        <Bagian judul="Langganan">
          <p>Pilih hari kirim supaya porsinya masuk ke jadwal harian.</p>
          <Link
            className={`${gayaTombolUtama} mt-2 no-underline`}
            href="/dashboard/langganan?tampil=dicek"
          >
            Atur jadwal
          </Link>
        </Bagian>
      ) : null}

      {pesanan.alasan ? (
        <Bagian judul="Alasan penolakan">
          <p className="whitespace-pre-wrap">{pesanan.alasan}</p>
        </Bagian>
      ) : null}

      {menunggu && aksi ? (
        <form
          className="grid gap-3 border-t border-line pt-3"
          id="keputusan-pesanan"
          onSubmit={simpan}
        >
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
              {pesanan.ambil ? null : (
                <label className="text-sm font-medium text-ink">
                  Ongkir, isi 0 bila gratis
                  <IsianRupiah
                    {...atributGalat}
                    autoFocus
                    className="mt-1"
                    nilai={ongkir}
                    onUbah={setOngkir}
                  />
                </label>
              )}
              {pesanan.ambil && pesanan.caraBayar !== "dp" ? (
                <p className="text-sm text-muted">
                  Pelanggan mengambil sendiri, jadi tidak ada ongkir.
                </p>
              ) : null}
              {pesanan.caraBayar === "dp" ? (
                <label className="text-sm font-medium text-ink">
                  DP
                  <IsianRupiah
                    {...atributGalat}
                    className="mt-1"
                    nilai={dp}
                    onUbah={setDp}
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
        </form>
      ) : galat ? (
        <p className="border-t border-line pt-3 text-sm text-[#8e1f1f]" role="alert">
          {galat}
        </p>
      ) : null}
    </PanelSamping>
  );
}
