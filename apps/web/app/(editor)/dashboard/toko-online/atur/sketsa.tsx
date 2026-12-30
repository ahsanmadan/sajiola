import type { JenisBagian } from "@/app/_pelanggan/halaman";

const garis = "block rounded-[2px]";
const T = "bg-(--t-tinta)";
const L = "bg-(--t-langganan)";
const A = "bg-(--t-acara)";

/** Gambaran kecil satu bagian, memakai warna toko yang sedang dipakai. */
export function Sketsa({ jenis }: { jenis: JenisBagian }) {
  switch (jenis) {
    case "spanduk":
      return (
        <span className={`flex size-full items-end ${A}`}>
          <span className={`grid h-3/5 w-3/5 content-center gap-1 px-2 ${T}`}>
            <span className={`${garis} h-1.5 w-full bg-white`} />
            <span className={`${garis} h-1.5 w-2/3 bg-white`} />
          </span>
        </span>
      );
    case "layanan":
      return (
        <span className="grid size-full grid-cols-2">
          {[L, A].map((w) => (
            <span className={`flex items-end p-2 ${w}`} key={w}>
              <span className={`${garis} h-2 w-1/2 ${T}`} />
            </span>
          ))}
        </span>
      );
    case "menu":
      return (
        <span className="grid size-full grid-cols-3 grid-rows-2 gap-px bg-white">
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <span
              className="grid place-content-center justify-items-center gap-1 bg-(--t-samar)"
              key={n}
            >
              <span className={`size-2.5 rounded-full ${n % 2 ? A : L}`} />
              <span className={`${garis} h-1 w-4 ${T}`} />
            </span>
          ))}
        </span>
      );
    case "kategori":
      return (
        <span className="flex size-full items-stretch gap-1 bg-white p-1.5">
          {[0, 1, 2, 3].map((n) => (
            <span
              className={`flex min-w-0 flex-col gap-1 ${n ? "flex-1" : "flex-[1.4]"}`}
              key={n}
            >
              <span className={`min-h-0 flex-1 rounded-[2px] ${n % 2 ? A : L}`} />
              <span className={`${garis} h-1 w-3/4 ${T}`} />
            </span>
          ))}
        </span>
      );
    case "keunggulan":
      return (
        <span
          className={`grid size-full grid-cols-[2fr_3fr] items-center gap-3 px-3 ${T}`}
        >
          <span className={`${garis} h-3 bg-white`} />
          <span className="grid gap-2">
            {[0, 1, 2].map((n) => (
              <span className="border-t border-white pt-1" key={n}>
                <span className={`${garis} h-1 w-2/3 bg-white`} />
              </span>
            ))}
          </span>
        </span>
      );
    case "cara":
      return (
        <span
          className={`grid size-full grid-cols-3 items-center gap-2 px-3 ${L}`}
        >
          {[1, 2, 3].map((n) => (
            <span
              className="border-t-2 border-(--t-tinta) pt-1 text-[15px] leading-none font-black text-(--t-tinta)"
              key={n}
            >
              {n}
              <span className={`${garis} mt-1 h-1 ${T}`} />
            </span>
          ))}
        </span>
      );
    case "foto":
      return (
        <span className="grid size-full grid-cols-[5fr_7fr]">
          <span className={`grid content-center gap-1 px-2 ${A}`}>
            <span className={`${garis} h-2 ${T}`} />
            <span className={`${garis} h-1 w-2/3 ${T}`} />
          </span>
          <span className={L} />
        </span>
      );
    case "berjalan":
      return (
        <span
          className={`flex size-full items-center gap-1.5 overflow-hidden px-1.5 ${A}`}
        >
          <span className={`${garis} h-2 w-3/5 shrink-0 ${T}`} />
          <span className="size-1.5 shrink-0 rounded-full bg-(--t-langganan)" />
          <span className={`${garis} h-2 w-1/2 shrink-0 ${T}`} />
          <span className="size-1.5 shrink-0 rounded-full bg-(--t-langganan)" />
          <span className={`${garis} h-2 w-2/5 shrink-0 ${T}`} />
        </span>
      );
    case "wilayah":
      return (
        <span className={`grid size-full content-center gap-1.5 px-3 ${T}`}>
          <span className={`${garis} h-1 w-1/3 bg-white`} />
          <span className={`${garis} h-4 w-4/5 bg-white`} />
        </span>
      );
    case "tulisan":
      return (
        <span className="grid size-full grid-cols-[2fr_3fr] gap-3 bg-white p-3">
          <span className={`${garis} h-3 ${T}`} />
          <span className="grid content-start gap-1.5">
            {["w-full", "w-11/12", "w-full", "w-2/3", "w-full", "w-4/5"].map(
              (w, n) => (
                <span className={`${garis} h-1 ${w} ${T}`} key={n} />
              ),
            )}
          </span>
        </span>
      );
    case "tanya":
      return (
        <span className="grid size-full content-center gap-2 bg-white px-3">
          {["w-3/5", "w-2/5", "w-1/2"].map((w) => (
            <span
              className="flex items-center justify-between border-t-2 border-(--t-langganan) pt-2"
              key={w}
            >
              <span className={`${garis} h-1.5 ${w} ${T}`} />
              <span className={`size-2 rounded-full ${A}`} />
            </span>
          ))}
        </span>
      );
    case "kontak":
      return (
        <span
          className={`grid size-full grid-cols-[2fr_3fr] items-center gap-3 px-3 ${L}`}
        >
          <span className="grid gap-2">
            <span className={`${garis} h-3 ${T}`} />
            <span className={`h-3.5 w-3/4 rounded-full ${T}`} />
          </span>
          <span className="grid gap-2">
            {["w-4/5", "w-3/5", "w-2/3"].map((w) => (
              <span className="border-t border-(--t-tinta) pt-1.5" key={w}>
                <span className={`${garis} h-1.5 ${w} ${T}`} />
              </span>
            ))}
          </span>
        </span>
      );
  }
}

const jenisTema: Record<string, JenisBagian> = {
  pintu: "layanan",
  spanduk: "spanduk",
  daftar: "foto",
  dapur: "kategori",
};

/** Gambaran satu halaman penuh untuk tiap tema awal. */
export function SketsaTema({ id }: { id: string }) {
  if (id !== "etalase") return <Sketsa jenis={jenisTema[id] ?? "foto"} />;
  return (
    <span className="flex size-full flex-col bg-white">
      <span className={`flex h-[45%] shrink-0 items-center justify-between px-2 ${T}`}>
        <span className="grid gap-1">
          <span className={`${garis} h-1 w-8 bg-white`} />
          <span className={`${garis} h-1 w-5 bg-white`} />
        </span>
        <span className={`aspect-square h-1/2 rounded-full ${A}`} />
      </span>
      <span className="grid flex-1 grid-cols-3 gap-1 p-1.5">
        {[0, 1, 2].map((n) => (
          <span className={`${garis} bg-(--t-samar)`} key={n} />
        ))}
      </span>
    </span>
  );
}
