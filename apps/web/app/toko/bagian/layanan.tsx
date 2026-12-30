import { PintuLayanan } from "../components/pintu-layanan";
import { PetunjukEditor, useEtalase, type PropsBagian } from "./konteks";

export function PilihanLayanan({ bagian }: PropsBagian) {
  const { toko, tersedia, saringan, saring } = useEtalase();
  if (tersedia.length < 2) {
    return (
      <PetunjukEditor id={bagian.id}>
        Pilihan layanan muncul setelah Langganan dan Acara sama-sama Aktif di
        Pengaturan dan punya menu.
      </PetunjukEditor>
    );
  }
  return (
    <section aria-label="Pilih layanan" data-atur={bagian.id}>
      <PintuLayanan
        isi={{
          Langganan: bagian.atur.langganan ?? "",
          "Katering Acara": bagian.atur.acara ?? "",
        }}
        katalog={toko.katalog}
        onPilih={(layanan) =>
          saringan.layanan === layanan
            ? saring({ layanan: null })
            : saring({ layanan, kategori: null }, true)
        }
        pilihan={saringan.layanan}
      />
    </section>
  );
}
