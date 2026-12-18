const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

// TBD: gambar tiap kartu belum ada, jadi tiap kartu memakai blok abu-abu dulu.
const langkah = [
  {
    judul: "Tambahkan menu untuk dijual",
    keterangan:
      "Cukup nama menu, jumlah porsi, dan harga untuk mulai menerima pesanan. Lengkapi detailnya nanti.",
    aksi: "Tambahkan menu",
  },
  {
    judul: "Atur paket langganan",
    keterangan:
      "Tentukan pilihan paket dan jadwal pengantarannya supaya pelanggan bisa berlangganan.",
    aksi: "Atur langganan",
  },
  {
    judul: "Catat pesanan acara",
    keterangan:
      "Simpan pesanan acara beserta jumlah porsi dan tanggal pengantarannya.",
    aksi: "Buat pesanan",
  },
  {
    judul: "Kumpulkan data pelanggan",
    keterangan:
      "Simpan data pelanggan supaya pesanan dan langganan berikutnya lebih cepat dibuat.",
    aksi: "Tambahkan pelanggan",
  },
  {
    judul: "Pantau laporan usaha",
    keterangan: "Lihat pesanan, langganan, dan pendapatan dari satu halaman.",
    aksi: "Buka laporan",
  },
];

export function BerandaSetup() {
  return (
    <section aria-labelledby="mulai-title">
      <h2 className="mb-4 text-base font-medium text-ink" id="mulai-title">
        Mulai siapkan Katering anda
      </h2>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {langkah.map((item) => (
          <li
            className="flex flex-col rounded-[20px] border border-line p-[7px]"
            key={item.judul}
          >
            <div
              aria-hidden="true"
              className="aspect-[286/180] rounded-[14px] bg-[#f2f2f2]"
            />
            <div className="flex flex-1 flex-col px-4 py-3">
              <h3 className="text-[15px] font-medium leading-[1.25] text-ink">
                {item.judul}
              </h3>
              <p className="mt-1.5 text-[13px] leading-[1.375] text-muted">
                {item.keterangan}
              </p>
              <div className="mt-auto pt-4">
                <button
                  className={`rounded-full border border-line px-4 py-2 text-[13px] font-medium text-ink hover:bg-black/5 ${focusRing}`}
                  type="button"
                >
                  {item.aksi}
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
