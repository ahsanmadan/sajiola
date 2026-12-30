import { BowlFood } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import {
  judul,
  tombolGelapDiWarna,
  tombolTerang,
} from "../../_pelanggan/gaya";
import { formatRupiah, type MenuKatalog } from "./data-toko";

// Dua nada per layanan, supaya petak sewarna yang bersebelahan tetap terpisah.
export const warnaLayanan: Record<MenuKatalog["layanan"], [string, string]> = {
  Langganan: ["bg-(--t-langganan) text-(--t-tinta)", "bg-(--t-langganan-muda) text-(--t-tinta)"],
  "Katering Acara": [
    "bg-(--t-acara) text-(--t-tinta)",
    "bg-(--t-acara-muda) text-(--t-tinta)",
  ],
  Keduanya: ["bg-(--t-tinta) text-white", "bg-(--t-tinta-muda) text-white"],
};

export const labelLayanan: Record<MenuKatalog["layanan"], string> = {
  Langganan: "Untuk langganan",
  "Katering Acara": "Untuk acara",
  Keduanya: "Untuk langganan dan acara",
};

/**
 * Gambar hidangan. Foto unggahan pemilik dipotong bulat seperti piring, supaya
 * serasi dengan gambar berlatar transparan. Tanpa foto, ada tandanya.
 */
export function Hidangan({
  menu,
  sizes,
  hias,
  utama,
  tanpaPendamping,
}: {
  menu: MenuKatalog;
  sizes: string;
  /** Benar bila nama menu sudah tertulis di dekatnya. */
  hias?: boolean;
  /** Benar untuk gambar terbesar di layar pertama. */
  utama?: boolean;
  tanpaPendamping?: boolean;
}) {
  const pendamping = tanpaPendamping ? undefined : menu.pendamping;
  if (!menu.gambar) {
    return (
      <span
        className="grid aspect-square w-full place-items-center rounded-full bg-white/60 text-(--t-tinta)"
        {...(hias
          ? { "aria-hidden": true }
          : { role: "img", "aria-label": `${menu.nama}, belum ada foto` })}
      >
        <BowlFood className="size-1/2" weight="duotone" />
      </span>
    );
  }
  return (
    <span className="relative block aspect-square w-full">
      <Image
        alt={hias ? "" : menu.altGambar}
        className={
          menu.foto
            ? "rounded-full object-cover"
            : `object-contain ${pendamping ? "scale-90" : ""}`
        }
        fetchPriority={utama ? "high" : undefined}
        fill
        loading={utama ? "eager" : undefined}
        sizes={sizes}
        src={menu.gambar}
      />
      {pendamping ? (
        <Image
          alt=""
          className="top-auto! right-auto! bottom-0! left-[-8%]! h-[46%]! w-[46%]! object-contain"
          fill
          sizes="200px"
          src={pendamping}
        />
      ) : null}
    </span>
  );
}

/** Foto terbaik satu menu, mengisi seluruh wadahnya. */
export function FotoMenu({ menu, sizes }: { menu: MenuKatalog; sizes: string }) {
  const foto = menu.fotoLain?.[0] ?? (menu.foto ? menu.gambar : null);
  return foto ? (
    <Image alt="" className="object-cover" fill sizes={sizes} src={foto} />
  ) : (
    <span className="absolute inset-0 grid place-items-center">
      <span className="block aspect-square h-[78%] max-w-[84%]">
        <Hidangan hias menu={menu} sizes={sizes} tanpaPendamping />
      </span>
    </span>
  );
}

export function PetakMenu({
  menu,
  lebar,
  nada,
  porsi,
  onBuka,
}: {
  menu: MenuKatalog;
  /** Petak lebar menaruh foto di samping nama, bukan di atasnya. */
  lebar: boolean;
  nada: 0 | 1;
  /** Jumlah porsi yang sudah ada di keranjang. */
  porsi: number;
  onBuka: () => void;
}) {
  const gelap = menu.layanan === "Keduanya";
  return (
    <article
      className={`group relative flex min-h-60 overflow-hidden lg:min-h-[27rem] ${warnaLayanan[menu.layanan][nada]} ${lebar ? "md:max-lg:flex-col-reverse" : "md:flex-col-reverse"}`}
    >
      <div
        className={`relative z-1 flex w-[62%] flex-col items-start px-[clamp(1rem,4vw,4rem)] py-6 sm:py-8 md:w-full md:flex-1 md:pt-0 ${lebar ? "lg:w-[52%] lg:flex-none lg:py-[clamp(2rem,3.2vw,3.5rem)]" : "md:pr-6"}`}
      >
        <h3
          className={`${judul} leading-[1.02] ${lebar ? "text-[clamp(1.5rem,3.15vw,3.75rem)]" : "text-[clamp(1.5rem,2.3vw,2.25rem)]"}`}
        >
          {menu.nama}
        </h3>
        <p className="mt-3 text-[1.125rem] leading-snug font-semibold">
          {formatRupiah(menu.hargaPerPorsi)}{" "}
          <span className="font-normal">{menu.labelPorsi}</span>
        </p>
        <p className="mt-1 text-[0.9375rem] leading-snug">
          {labelLayanan[menu.layanan]}
          {menu.minimalPorsi > 1 ? `, minimal ${menu.minimalPorsi} porsi` : ""}
        </p>
        {lebar ? (
          <p className="mt-4 hidden max-w-[34ch] text-[1.0625rem] leading-relaxed lg:block">
            {menu.ringkasan}
          </p>
        ) : null}
        <button
          aria-label={`${porsi > 0 ? "Ubah" : "Atur"} porsi ${menu.nama}`}
          className={`${gelap ? tombolTerang : tombolGelapDiWarna} after:absolute after:inset-0 max-md:mt-5 ${lebar ? "md:max-lg:mt-6 lg:mt-auto" : "md:mt-6"}`}
          onClick={onBuka}
          type="button"
        >
          {porsi > 0 ? `${porsi} porsi, ubah` : "Atur porsi"}
        </button>
      </div>
      <div
        className={`pointer-events-none absolute top-1/2 right-[-12%] w-[52%] max-w-80 -translate-y-1/2 transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-[1.05] motion-reduce:transition-none md:static md:mx-auto md:w-[min(74%,19rem)] md:translate-y-0 ${lebar ? "lg:absolute lg:right-[2%] lg:w-[48%] lg:max-w-[34rem] lg:-translate-y-1/2" : ""}`}
      >
        <Hidangan
          hias
          menu={menu}
          sizes="(min-width: 1024px) 480px, 50vw"
        />
      </div>
    </article>
  );
}
