import { judul, tombolGaris, tombolGelap } from "../../_pelanggan/gaya";
import { formatRupiah, type MenuKatalog } from "./data-toko";
import { Hidangan, labelLayanan, warnaLayanan } from "./petak-menu";

interface IsiMenu {
  menu: MenuKatalog;
  /** Jumlah porsi yang sudah ada di keranjang. */
  porsi: number;
  onBuka: () => void;
}

function TombolPorsi({ menu, porsi, onBuka }: IsiMenu) {
  return (
    <button
      aria-label={`${porsi > 0 ? "Ubah" : "Atur"} porsi ${menu.nama}`}
      className={`${porsi > 0 ? tombolGelap : tombolGaris} whitespace-nowrap after:absolute after:inset-0 max-sm:px-4`}
      onClick={onBuka}
      type="button"
    >
      {porsi > 0 ? `${porsi} porsi, ubah` : "Atur porsi"}
    </button>
  );
}

const Keterangan = ({ menu }: { menu: MenuKatalog }) => (
  <>
    {labelLayanan[menu.layanan]}
    {menu.minimalPorsi > 1 ? `, minimal ${menu.minimalPorsi} porsi` : ""}
  </>
);

/** Tata letak spanduk: hidangan berdiri di rak, tulisannya di bawah. */
export function RakMenu({ menu, porsi, onBuka }: IsiMenu) {
  return (
    <article className="group relative flex flex-col">
      <div
        className={`flex aspect-[6/5] items-end justify-center rounded-t-[999px] ${warnaLayanan[menu.layanan][1]}`}
      >
        <div className="-mb-[8%] w-[80%] transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:-translate-y-2 motion-reduce:transition-none">
          <Hidangan hias menu={menu} sizes="(min-width: 1024px) 20vw, 40vw" />
        </div>
      </div>
      <div className="flex flex-1 flex-col items-start border-t-4 border-(--t-tinta) pt-[clamp(1.75rem,3vw,2.75rem)]">
        <h3
          className={`${judul} text-[clamp(1.25rem,2vw,1.875rem)] leading-[1.05] break-words`}
        >
          {menu.nama}
        </h3>
        <p className="mt-2 text-[1.0625rem] leading-snug font-semibold">
          {formatRupiah(menu.hargaPerPorsi)}{" "}
          <span className="font-normal">{menu.labelPorsi}</span>
        </p>
        <p className="mt-1 mb-5 text-[0.9375rem] leading-snug">
          <Keterangan menu={menu} />
        </p>
        <div className="mt-auto">
          <TombolPorsi menu={menu} onBuka={onBuka} porsi={porsi} />
        </div>
      </div>
    </article>
  );
}

/** Tata letak daftar: satu menu satu baris, cepat dibaca dari atas ke bawah. */
export function BarisMenu({ menu, porsi, onBuka }: IsiMenu) {
  return (
    <article className="group relative flex items-center gap-x-[clamp(1rem,2.4vw,2.5rem)] border-b-2 border-(--t-langganan) py-[clamp(1.25rem,2.4vw,2.25rem)]">
      <div
        className={`w-[clamp(5.5rem,15vw,12rem)] shrink-0 self-start rounded-3xl p-[2%] ${warnaLayanan[menu.layanan][1]}`}
      >
        <Hidangan hias menu={menu} sizes="(min-width: 1024px) 192px, 88px" />
      </div>
      <div className="min-w-0 flex-1">
        <h3
          className={`${judul} text-[clamp(1.25rem,2.3vw,2.25rem)] leading-[1.05] break-words`}
        >
          {menu.nama}
        </h3>
        <p className="mt-2 hidden max-w-[48ch] leading-relaxed sm:block">
          {menu.ringkasan}
        </p>
        <p className="mt-1.5 text-[0.9375rem] leading-snug">
          <Keterangan menu={menu} />
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
          <p className="text-[1.125rem] leading-snug font-semibold">
            {formatRupiah(menu.hargaPerPorsi)}{" "}
            <span className="font-normal">{menu.labelPorsi}</span>
          </p>
          <TombolPorsi menu={menu} onBuka={onBuka} porsi={porsi} />
        </div>
      </div>
    </article>
  );
}
