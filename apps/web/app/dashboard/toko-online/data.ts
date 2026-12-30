import { muatSimpanan } from "@/app/_pelanggan/simpanan-halaman";
import { cariToko } from "@/app/toko/components/data-toko";
import { ID_USAHA } from "../../_usaha/pengaturan-usaha";

const contoh = cariToko(ID_USAHA)!.halaman;

/** Nama di kepala toko yang sedang terbit. Hanya dipanggil di browser. */
export const namaToko = () =>
  (muatSimpanan(ID_USAHA, contoh).terbit ?? contoh).kepala.atur.nama ??
  "Toko Anda";
