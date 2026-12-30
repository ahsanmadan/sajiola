import { judul, tepi } from "../_pelanggan/gaya";
import { Kaki, Kepala } from "../_pelanggan/kepala";
import { warnaSajiola } from "../_pelanggan/warna";
import { Tema } from "../_pelanggan/tema";
import { daftarToko } from "./components/data-toko";
import { PitaToko } from "./components/pita-toko";

export default function DaftarToko() {
  return (
    <div className="min-h-dvh overflow-x-clip bg-white text-(--t-tinta)">
      <Tema warna={warnaSajiola} />
      <Kepala aktif="toko" />
      <main id="isi">
        <h1
          className={`${judul} pt-[clamp(1.25rem,3vw,2.5rem)] pb-[clamp(1.5rem,3.4vw,3rem)] text-[clamp(2.5rem,6.1vw,6.75rem)] leading-[0.95] ${tepi}`}
        >
          Mau pesan dari dapur mana?
        </h1>
        {daftarToko.map((toko) => (
          <PitaToko contoh={toko} key={toko.id} />
        ))}
      </main>
      <Kaki>Semua toko, menu, dan harga di sini masih contoh.</Kaki>
    </div>
  );
}
