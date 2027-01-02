import { Rangka, Tulang } from "@/components/ui/rangka";

export { Rangka, Tulang };

/**
 * Kerangka yang tampil selama isi halaman dibaca dari browser. Bentuknya
 * mengikuti halaman aslinya supaya tidak ada yang bergeser saat isinya datang.
 */
const lebar = ["w-3/5", "w-4/5", "w-1/2", "w-2/3", "w-3/4"];
const urutan = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Baris tabel. Dipakai di dalam `tbody`, jadi kepala tabelnya tetap tampil. */
export function RangkaTabel({
  label,
  kolom,
  centang = false,
  gambar = false,
  baris = 6,
}: {
  label: string;
  kolom: number;
  /** Kolom pertama berisi kotak centang. */
  centang?: boolean;
  /** Kolom sesudah kotak centang berisi gambar. */
  gambar?: boolean;
  baris?: number;
}) {
  return urutan(baris).map((b) => (
    <tr key={b}>
      {urutan(kolom).map((k) => (
        <td className="h-14 border-b border-line px-3" key={k}>
          {b === 0 && k === 0 ? (
            <span className="sr-only" role="status">
              {label}
            </span>
          ) : null}
          {centang && k === 0 ? (
            <Tulang className="size-4 rounded-[5px]" />
          ) : gambar && k === Number(centang) ? (
            <Tulang className="size-9 rounded-[10px]" />
          ) : (
            <Tulang className={`h-3.5 max-w-44 ${lebar[(b + k * 2) % lebar.length]}`} />
          )}
        </td>
      ))}
    </tr>
  ));
}

/** Daftar bergambar, seperti Inventaris dan Notifikasi. */
export function RangkaDaftar({
  label,
  baris = 6,
  className = "mt-4",
}: {
  label: string;
  baris?: number;
  className?: string;
}) {
  return (
    <Rangka className={className} label={label}>
      {urutan(baris).map((b) => (
        <div className="flex h-[68px] items-center gap-3 border-b border-[#edf0ed]" key={b}>
          <Tulang className="size-11 shrink-0 rounded-xl" />
          <div className="grid min-w-0 flex-1 gap-2">
            <Tulang className={`h-3.5 max-w-64 ${lebar[b % lebar.length]}`} />
            <Tulang className={`h-3 max-w-40 ${lebar[(b + 2) % lebar.length]}`} />
          </div>
          <Tulang className="h-7 w-20 shrink-0 rounded-full" />
        </div>
      ))}
    </Rangka>
  );
}

/** Baris daftar Menu: piring, nama, porsi, lalu harga. */
export function BarisRangkaMenu({ label, baris = 6 }: { label: string; baris?: number }) {
  return (
    <Rangka className="mt-1" label={label}>
      {urutan(baris).map((b) => (
        <div className="flex min-h-[100px] items-center gap-4 border-b border-[#ebebe8] last:border-b-0 @3xl:min-h-24 @3xl:gap-5 @3xl:px-3.5" key={b}>
          <Tulang className="size-[18px] shrink-0 @max-3xl:hidden" />
          <Tulang className="size-[76px] shrink-0 rounded-full @3xl:size-[84px]" />
          <div className="grid min-w-0 flex-1 gap-2">
            <Tulang className={`h-4 max-w-48 ${lebar[b % lebar.length]}`} />
            <Tulang className="h-3 w-20" />
          </div>
          <Tulang className="h-4 w-20 shrink-0" />
        </div>
      ))}
    </Rangka>
  );
}

/** Isi halaman Menu: angka saringan, pencarian, lalu barisnya. */
export function RangkaMenu({ label }: { label: string }) {
  return (
    <div>
      <div className="mt-4 flex gap-4 overflow-hidden md:mt-5 md:border-b md:border-line max-md:mt-[76px]">
        {urutan(5).map((i) => (
          <div className="min-w-[72px] flex-1 pb-3" key={i}>
            <Tulang className="my-1 h-3 w-14" />
            <Tulang className="my-1.5 h-8 w-9 max-md:h-[26px]" />
          </div>
        ))}
      </div>
      <div className="@container mt-4">
        <Tulang className="h-11 w-full rounded-full max-md:h-12" />
        <div className="mt-3 flex h-9 items-center justify-between max-md:h-11">
          <Tulang className="ml-3.5 h-3.5 w-24" />
          <Tulang className="h-3.5 w-24" />
        </div>
        <BarisRangkaMenu label={label} />
      </div>
    </div>
  );
}

function Isian({ tinggi = "h-9" }: { tinggi?: string }) {
  return (
    <div className="grid gap-2">
      <Tulang className="h-3 w-24" />
      <Tulang className={`${tinggi} w-full rounded-xl`} />
    </div>
  );
}

/** Formulir: kepala, isian di kiri, dan ringkasan di kanan. */
export function RangkaFormulir({
  label,
  samping = true,
  foto = false,
}: {
  label: string;
  samping?: boolean;
  /** Formulir menu: kotak foto, nama, lalu deskripsi. */
  foto?: boolean;
}) {
  return (
    <Rangka className="px-5 pt-8 pb-8 sm:px-4 sm:pt-3" label={label}>
      <div className="flex h-8 items-center gap-2">
        <Tulang className="size-6 rounded-lg" />
        <Tulang className="h-4 w-44" />
      </div>
      <div
        className={`mx-auto mt-7 grid w-full grid-cols-1 gap-8 sm:px-6 ${
          samping
            ? "max-w-[1320px] xl:grid-cols-[minmax(0,820px)_300px] xl:justify-center xl:gap-12"
            : "max-w-[1120px]"
        }`}
      >
        <div className="grid content-start gap-6">
          {foto ? <Tulang className="h-[148px] rounded-[20px]" /> : null}
          <Isian />
          {foto ? <Tulang className="h-[204px] rounded-[20px]" /> : <Isian tinggi="h-28" />}
          <div className="grid gap-6 sm:grid-cols-2">
            <Isian />
            <Isian />
          </div>
          <Isian tinggi="h-20" />
        </div>
        {samping ? (
          <div className="grid content-start gap-4 max-xl:hidden">
            <Tulang className="h-4 w-28" />
            {urutan(4).map((b) => (
              <div className="flex items-center justify-between gap-4" key={b}>
                <Tulang className="h-3.5 w-20" />
                <Tulang className="h-8 w-40 rounded-xl" />
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </Rangka>
  );
}

/** Kelompok setelan: judul kecil lalu kartu berisi baris. */
export function RangkaSetelan({ label, kelompok = 3 }: { label: string; kelompok?: number }) {
  return (
    <Rangka className="grid gap-8" label={label}>
      {urutan(kelompok).map((k) => (
        <div key={k}>
          <Tulang className="h-4 w-36" />
          <Tulang className="mt-2.5 h-3 w-64 max-w-full" />
          <div className="mt-4 overflow-hidden rounded-[20px] border border-line bg-white">
            {urutan(k === 0 ? 3 : 2).map((b) => (
              <div
                className="flex h-16 items-center gap-3 border-b border-line px-4 last:border-b-0"
                key={b}
              >
                <Tulang className="size-5 shrink-0" />
                <div className="grid min-w-0 flex-1 gap-2">
                  <Tulang className={`h-3.5 max-w-40 ${lebar[(k + b) % lebar.length]}`} />
                  <Tulang className={`h-3 max-w-64 ${lebar[(k + b + 1) % lebar.length]}`} />
                </div>
                <Tulang className="h-5 w-9 shrink-0 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </Rangka>
  );
}

/** Panel lebar dengan kolom samping, seperti Merek, Checkout, dan Domain. */
export function RangkaPanel({ label, balik = false }: { label: string; balik?: boolean }) {
  return (
    <Rangka
      className={`grid items-start gap-7 xl:gap-12 ${
        balik
          ? "lg:grid-cols-[minmax(0,1fr)_280px]"
          : "lg:grid-cols-[300px_minmax(0,1fr)]"
      }`}
      label={label}
    >
      <div className={`grid gap-6 ${balik ? "order-2" : "max-lg:order-2"}`}>
        <Isian />
        <Isian />
        <Isian tinggi="h-20" />
      </div>
      <Tulang className="h-[440px] w-full rounded-[22px] max-md:h-[320px]" />
    </Rangka>
  );
}

/** Satu panel besar, seperti Domain, Pajak, dan Paket. */
export function RangkaLayar({ label, tinggi = "h-[300px]" }: { label: string; tinggi?: string }) {
  return (
    <Rangka className="grid gap-6" label={label}>
      <Tulang className={`${tinggi} w-full rounded-[22px]`} />
      <div className="grid gap-3">
        <Tulang className="h-3.5 w-2/5" />
        <Tulang className="h-3.5 w-3/5" />
      </div>
    </Rangka>
  );
}

/** Kartu Beranda: gambar, judul, keterangan, lalu tombol. */
export function RangkaBeranda() {
  return (
    <Rangka
      className="grid grid-cols-1 justify-items-center gap-4 sm:grid-cols-2 lg:grid-cols-3"
      label="Memuat langkah dan tugas"
    >
      {urutan(6).map((k) => (
        <div
          className="h-[344px] w-full max-w-[300px] rounded-[20px] border border-line bg-white p-[7px]"
          key={k}
        >
          <Tulang className="h-[140px] w-full rounded-[13px]" />
          <div className="grid gap-2 px-3 pt-4">
            <Tulang className={`h-4 ${lebar[k % lebar.length]}`} />
            <Tulang className="mt-1 h-3 w-full" />
            <Tulang className="h-3 w-11/12" />
            <Tulang className="h-3 w-3/5" />
            <Tulang className="mt-5 h-7 w-28 rounded-full" />
          </div>
        </div>
      ))}
    </Rangka>
  );
}

/** Album di atas, lalu ubin gambar. */
export function RangkaGaleri({ label }: { label: string }) {
  return (
    <Rangka label={label}>
      <div className="grid grid-cols-2 gap-x-6 gap-y-5 @2xl:grid-cols-4 @2xl:gap-x-8">
        {urutan(4).map((i) => (
          <div key={i}>
            <div className="mb-2.5 aspect-[1.15] pt-3 @6xl:aspect-[1.4]">
              <Tulang className="size-full rounded-2xl" />
            </div>
            <Tulang className="h-3.5 w-24" />
            <Tulang className="mt-2 h-3 w-16" />
          </div>
        ))}
      </div>
      <Tulang className="mt-8 mb-3.5 h-3.5 w-28" />
      <div className="grid grid-cols-3 gap-1.5 @2xl:grid-cols-6 @2xl:gap-2.5 @6xl:grid-cols-8">
        {urutan(12).map((i) => (
          <Tulang className="aspect-square rounded-[14px]" key={i} />
        ))}
      </div>
    </Rangka>
  );
}

/** Grafik dan nota, lalu dua kartu podium. */
export function RangkaLaporan({ label }: { label: string }) {
  return (
    <Rangka className="mt-4 grid gap-4" label={label}>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <Tulang className="h-[420px] rounded-[20px]" />
        <Tulang className="h-[420px] rounded-[20px] max-xl:h-48" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Tulang className="h-[376px] rounded-[20px]" />
        <Tulang className="h-[376px] rounded-[20px]" />
      </div>
    </Rangka>
  );
}
