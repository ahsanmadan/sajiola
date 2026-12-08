const stats = [
  { label: "Pesanan hari ini", value: "0", note: "Langganan dan acara" },
  { label: "Langganan aktif", value: "0", note: "Pelanggan berulang" },
  { label: "Pesanan acara", value: "0", note: "Mendatang" },
  { label: "Pendapatan bulan ini", value: "Rp 0", note: "Belum ada transaksi" },
];

export default function DashboardRingkasan() {
  return (
    <div className="mx-auto w-full max-w-[80rem] px-5 py-8 md:px-8 md:py-10">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-ink md:text-3xl">
          Ringkasan
        </h1>
        <p className="mt-1 text-sm text-muted">
          Pantau pesanan dan operasional katering hari ini.
        </p>
      </header>

      <section aria-labelledby="statistik" className="mb-8">
        <h2 className="sr-only" id="statistik">
          Statistik usaha
        </h2>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <li
              className="rounded-xl border border-line bg-page p-5"
              key={stat.label}
            >
              <p className="text-sm text-muted">{stat.label}</p>
              <p className="mt-2 text-2xl font-semibold text-ink">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-muted">{stat.note}</p>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="pesanan-terbaru"
        className="rounded-xl border border-line bg-page"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <h2
            className="text-base font-semibold text-ink"
            id="pesanan-terbaru"
          >
            Pesanan terbaru
          </h2>
          <span className="text-sm text-muted">Hari ini</span>
        </div>
        <div className="px-5 py-14 text-center">
          <p className="text-base font-medium text-ink">Belum ada pesanan</p>
          <p className="mx-auto mt-1 max-w-[32rem] text-sm text-muted">
            Pesanan langganan dan katering acara akan muncul di sini setelah
            pelanggan melakukan pemesanan.
          </p>
        </div>
      </section>
    </div>
  );
}