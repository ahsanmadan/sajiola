"use client";

import {
  GearSix,
  GoogleLogo,
  LinkSimple,
  LockKey,
  Package,
  Repeat,
  SignIn,
} from "@phosphor-icons/react";
import { UserIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { IsianDiTempat } from "../../components/isian-di-tempat";
import { HalamanPengaturan } from "../components/halaman-pengaturan";
import {
  Bagian,
  Baris,
  Catatan,
  Kartu,
  KotakAbu,
  Lencana,
  Pemisah,
  Sakelar,
  TombolPil,
  gayaIsian,
} from "../components/potongan";
import { SubHalaman } from "../components/sub-halaman";
import { domainGratis, pengaturanAwal } from "../../../_usaha/pengaturan-usaha";
import { useUsaha } from "../components/use-draf";


export default function PengaturanPelanggan() {
  const [tampilan, setTampilan] = useState<"utama" | "autentikasi">("utama");
  const [dialog, setDialog] = useState<
    "sesuaikan" | "tindakan" | null
  >(null);
  const [tersalin, setTersalin] = useState(false);
  const alamatAkun = `${domainGratis(useUsaha()?.slug ?? pengaturanAwal.slug)}/akun`;

  async function salinAlamat() {
    try {
      await navigator.clipboard.writeText(alamatAkun);
    } catch {
      // Clipboard bisa diblokir browser; label tetap berubah sebagai umpan balik.
    }
    setTersalin(true);
    window.setTimeout(() => setTersalin(false), 2000);
  }

  if (tampilan === "autentikasi") {
    return (
      <SubHalaman
        keterangan="Kelola opsi masuk dan akses akun"
        induk="Akun pelanggan"
        judul="Autentikasi"
        onKembali={() => setTampilan("utama")}
      >
        <Bagian judul="Opsi masuk">
          <Kartu>
            <Baris
              ikon={SignIn}
              judul="Masuk dengan email"
              kanan={<Sakelar label="Masuk dengan email" />}
            />
          </Kartu>
        </Bagian>

        <Bagian judul="Koneksi yang tersedia">
          <Kartu>
            <div className="bg-[#f7f7f7] px-4 py-2 text-[13px] leading-5 font-medium text-[#4a4a4a]">
              Koneksi yang tersedia
            </div>
            <Pemisah />
            <Baris
              ikon={GoogleLogo}
              judul="Google"
              keterangan="Koneksi Google belum dikonfigurasi. Metode masuk yang tersedia baru email (TBD)."
              kanan={
                <TombolPil disabled>Hubungkan</TombolPil>
              }
            />
          </Kartu>
          <Catatan>Penyedia masuk lain belum ditentukan (TBD).</Catatan>
        </Bagian>

        <Bagian judul="Pengalaman masuk">
          <Kartu>
            <Baris
              ikon={GearSix}
              judul="Kumpulkan informasi pelanggan tambahan"
              keterangan="Alihkan pelanggan ke formulir opsional pada kali pertama mereka masuk"
              kanan={
                <Sakelar aktif={false} label="Kumpulkan informasi pelanggan tambahan" />
              }
            />
          </Kartu>
        </Bagian>

      </SubHalaman>
    );
  }

  return (
    <HalamanPengaturan
      ikon={
        <HugeiconsIcon
          aria-hidden="true"
          color="currentColor"
          icon={UserIcon}
          size={20}
          strokeWidth={1.5}
        />
      }
      judul="Akun pelanggan"
    >
      <Bagian judul="Tautan masuk">
        <Kartu>
          <Baris
            ikon={SignIn}
            judul="Tampilkan tautan masuk"
            keterangan="Tampilkan tautan masuk di header katalog publik dan saat checkout"
            kanan={<Sakelar label="Tampilkan tautan masuk" />}
          />
        </Kartu>
      </Bagian>

      <Bagian judul="Akun pelanggan" info>
        <Kartu>
          <Baris
            ikon={GearSix}
            judul="Konfigurasi"
            keterangan="Konfigurasikan tampilan, branding, dan fitur untuk checkout dan akun pelanggan"
            kanan={
              <TombolPil
                aria-expanded={dialog === "sesuaikan"}
                onClick={() => setDialog((kini) => (kini === "sesuaikan" ? null : "sesuaikan"))}
              >
                Sesuaikan
              </TombolPil>
            }
          />
          <IsianDiTempat
            buka={dialog === "sesuaikan"}
            judul="Konfigurasi akun pelanggan"
            onTutup={() => setDialog(null)}
            footer={
              <>
                <TombolPil garis onClick={() => setDialog(null)}>
                  Batal
                </TombolPil>
                <TombolPil gelap onClick={() => setDialog(null)}>
                  Simpan
                </TombolPil>
              </>
            }
          >
            <div>
              <label
                className="block text-[13px] leading-5 font-medium text-[#101010]"
                htmlFor="judul-akun"
              >
                Judul halaman akun
              </label>
              <input
                className={`mt-1.5 ${gayaIsian}`}
                defaultValue="Akun pelanggan"
                id="judul-akun"
                type="text"
              />
            </div>
            <div className="mt-4 overflow-hidden rounded-xl border border-[#f2f2f2]">
              <Baris
                ikon={GearSix}
                judul="Tampilkan nama usaha di halaman akun"
                kanan={<Sakelar label="Tampilkan nama usaha di halaman akun" />}
              />
              <Pemisah />
              <Baris
                ikon={GearSix}
                judul="Tampilkan riwayat pesanan"
                kanan={<Sakelar label="Tampilkan riwayat pesanan" />}
              />
            </div>
            <Catatan>Pengaturan tampilan lanjutan belum ditetapkan (TBD).</Catatan>
          </IsianDiTempat>
          <Pemisah />
          <Baris
            ikon={Package}
            judul="Tindakan pesanan"
            keterangan="Izinkan pelanggan membatalkan pesanan atau memesan ulang. Tetapkan ketentuan dengan aturan pembatalan."
            kanan={
              <TombolPil
                aria-expanded={dialog === "tindakan"}
                onClick={() => setDialog((kini) => (kini === "tindakan" ? null : "tindakan"))}
              >
                Kelola
              </TombolPil>
            }
          />
          <IsianDiTempat
            buka={dialog === "tindakan"}
            judul="Tindakan pesanan"
            onTutup={() => setDialog(null)}
            footer={
              <>
                <TombolPil garis onClick={() => setDialog(null)}>
                  Batal
                </TombolPil>
                <TombolPil gelap onClick={() => setDialog(null)}>
                  Simpan
                </TombolPil>
              </>
            }
          >
            <div className="overflow-hidden rounded-xl border border-[#f2f2f2]">
              <Baris
                ikon={Repeat}
                judul="Izinkan pelanggan memesan ulang"
                kanan={<Sakelar label="Izinkan pelanggan memesan ulang" />}
              />
              <Pemisah />
              <Baris
                ikon={Package}
                judul="Izinkan pelanggan membatalkan pesanan"
                kanan={<Sakelar label="Izinkan pelanggan membatalkan pesanan" />}
              />
              <Pemisah />
              <Baris
                ikon={Package}
                judul="Izinkan pelanggan meminta pengembalian dana"
                kanan={
                  <Sakelar
                    aktif={false}
                    label="Izinkan pelanggan meminta pengembalian dana"
                  />
                }
              />
              <Pemisah />
              <Baris
                ikon={Repeat}
                judul="Izinkan pelanggan mengajukan pengakhiran langganan"
                kanan={
                  <Sakelar label="Izinkan pelanggan mengajukan pengakhiran langganan" />
                }
              />
            </div>
            <Catatan>
              Ketentuan pembatalan dan pengembalian dana mengikuti halaman
              Kebijakan (TBD). Pengajuan pengakhiran langganan diputuskan Pemilik,
              dampak terhadap jadwal terkunci belum ditetapkan (TBD).
            </Catatan>
          </IsianDiTempat>
        </Kartu>

        <Kartu className="mt-3">
          <Baris
            ikon={LockKey}
            judul="Autentikasi"
            keterangan="Kelola metode masuk dan akses akun"
            kanan={
              <TombolPil onClick={() => setTampilan("autentikasi")}>
                Kelola
              </TombolPil>
            }
          />
          <Pemisah />
          <Baris
            ikon={Repeat}
            judul="Langganan pelanggan"
            keterangan="Izinkan pelanggan mengelola jadwal langganan mereka"
            kanan={<Sakelar label="Langganan pelanggan" />}
          />
          <Pemisah />
          <Baris
            ikon={Package}
            judul="Pengajuan pengakhiran langganan"
            keterangan="Pelanggan dapat mengajukan pengakhiran, keputusan tetap di Pemilik"
            kanan={<Lencana>Diputuskan Pemilik</Lencana>}
          />
          <Pemisah />
          <Baris
            ikon={LinkSimple}
            judul="URL"
            keterangan="Gunakan URL ini di mana pun Anda ingin pelanggan mengakses akun pelanggan"
            kanan={
              <TombolPil onClick={salinAlamat}>
                {tersalin ? "Tersalin" : "Salin link"}
              </TombolPil>
            }
            bawah={
              <>
                <KotakAbu>{alamatAkun}</KotakAbu>
                <Catatan>Domain kustom belum tersedia (TBD).</Catatan>
              </>
            }
          />
        </Kartu>
      </Bagian>

    </HalamanPengaturan>
  );
}
