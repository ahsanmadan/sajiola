import type { CustomerRecord } from "../../pelanggan/customer-catalog";

type Orang = Pick<CustomerRecord, "firstName" | "lastName" | "phone">;

export const namaPelanggan = (c: Orang) => `${c.firstName} ${c.lastName}`.trim();

const rapikan = (teks: string) => teks.trim().replace(/\s+/g, " ").toLocaleLowerCase("id-ID");

/** Hanya angka, tanpa awalan 62 atau 0, supaya +62 812 sama dengan 0812. */
const nomor = (teks: string) => teks.replace(/\D/g, "").replace(/^62/, "").replace(/^0+/, "");

export const namaSama = (c: Orang, nama: string) => rapikan(namaPelanggan(c)) === rapikan(nama);

/** Orang yang sama: namanya sama dan nomornya sama. Tanpa nomor tidak bisa dipastikan. */
export const orangSama = (c: Orang, nama: string, noHp: string) =>
  namaSama(c, nama) && nomor(noHp) !== "" && nomor(c.phone) === nomor(noHp);

/** Pencarian lewat potongan nama atau nomor HP. */
export function cocokDicari(c: Orang, cari: string) {
  if (rapikan(namaPelanggan(c)).includes(rapikan(cari))) return true;
  return /^[\d\s+().-]+$/.test(cari) && c.phone !== "" && nomor(c.phone).includes(nomor(cari));
}
