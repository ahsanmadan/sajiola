"use client";

import {
  GearSix,
  GoogleLogo,
  LinkSimple,
  LockKey,
  Package,
  Repeat,
  SignIn,
  User,
} from "@phosphor-icons/react";
import { UserIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { Dialog } from "@/components/animate-ui/dialog";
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
} from "../components/potongan";
import { SubHalaman } from "../components/sub-halaman";

const alamatAkun = "sajiola.id/usaha/aisyah-food-healthy/akun";

export default function PengaturanPelanggan() {
  const [tampilan, setTampilan] = useState<"utama" | "autentikasi">("utama");
  const [dialog, setDialog] = useState<
    "sesuaikan" | "tindakan" | "url" | "google" | null
  >(null);
  const [tersalin, setTersalin] = useState(false);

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
              kanan={
                <TombolPil onClick={() => setDialog("google")}>
                  Hubungkan
                </TombolPil>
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

        {dialog === "google" ? (
          <Dialog
            buka
            judul="Hubungkan Google"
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
            <p className="text-[13px] leading-5 text-[#4a4a4a]">
              Koneksi Google belum dikonfigurasi. Metode masuk yang tersedia
              baru email (TBD).
            </p>
          </Dialog>
        ) : null}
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
              <TombolPil onClick={() => setDialog("sesuaikan")}>
                Sesuaikan
              </TombolPil>
            }
          />
          <Pemisah />
          <Baris
            ikon={Package}
            judul="Tindakan pesanan"
            keterangan="Izinkan pelanggan membatalkan pesanan atau memesan ulang. Tetapkan ketentuan dengan aturan pembatalan."
            kanan={
              <TombolPil onClick={() => setDialog("tindakan")}>Kelola</TombolPil>
            }
          />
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
            kanan={<TombolPil onClick={() => setDialog("url")}>Kelola</TombolPil>}
            bawah={<KotakAbu>{alamatAkun}</KotakAbu>}
          />
        </Kartu>
      </Bagian>

      {dialog === "sesuaikan" ? (
        <Dialog
          buka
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
              className="mt-1.5 h-8 w-full rounded-lg border border-[#d9d9d9] bg-white px-3 text-[13px] leading-5 text-[#101010] focus-visible:border-[#101010] focus-visible:outline-none"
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
        </Dialog>
      ) : null}

      {dialog === "tindakan" ? (
        <Dialog
          buka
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
        </Dialog>
      ) : null}

      {dialog === "url" ? (
        <Dialog
          buka
          judul="URL akun pelanggan"
          onTutup={() => setDialog(null)}
          footer={
            <>
              <TombolPil garis onClick={() => setDialog(null)}>
                Tutup
              </TombolPil>
              <TombolPil gelap onClick={salinAlamat}>
                {tersalin ? "Tersalin" : "Salin link"}
              </TombolPil>
            </>
          }
        >
          <KotakAbu>{alamatAkun}</KotakAbu>
          <Catatan>Domain kustom belum tersedia (TBD).</Catatan>
        </Dialog>
      ) : null}
    </HalamanPengaturan>
  );
}
