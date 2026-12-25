"use client";

import {
  ArrowUUpLeft,
  DotsThree,
  EnvelopeSimple,
  FileText,
  LockKey,
  Scales,
  Truck,
} from "@phosphor-icons/react";
import { FileSecurityIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { Dialog } from "@/components/animate-ui/dialog";
import { BidangPilih } from "../components/bidang-pilih";
import { HalamanPengaturan } from "../components/halaman-pengaturan";
import { MenuPilihan } from "../components/menu-pilihan";
import {
  Bagian,
  Baris,
  Catatan,
  gayaIsian,
  Kartu,
  Lencana,
  Pemisah,
  Sakelar,
  TombolPil,
} from "../components/potongan";
import { SubHalaman } from "../components/sub-halaman";

const daftarKebijakan = [
  {
    nama: "Kebijakan pembatalan dan pengembalian dana",
    ikon: ArrowUUpLeft,
  },
  { nama: "Kebijakan privasi", ikon: LockKey },
  { nama: "Ketentuan layanan", ikon: FileText },
  { nama: "Kebijakan pengantaran", ikon: Truck },
  { nama: "Informasi kontak", ikon: EnvelopeSimple },
  { nama: "Pemberitahuan hukum", ikon: Scales },
];

type StatusKebijakan = Record<string, string>;

const statusAwal: StatusKebijakan = {
  "Kebijakan pembatalan dan pengembalian dana": "Belum ada kebijakan",
  "Kebijakan privasi": "Diterbitkan",
  "Ketentuan layanan": "Belum ada kebijakan",
  "Kebijakan pengantaran": "Belum ada kebijakan",
  "Informasi kontak": "Belum ada kebijakan",
  "Pemberitahuan hukum": "Belum ada kebijakan",
};

export default function PengaturanKebijakan() {
  const [dialogAturan, setDialogAturan] = useState(false);
  const [jenisAturan, setJenisAturan] = useState("Pengembalian dana");
  const [batasAturan, setBatasAturan] = useState("3 hari");
  const [biayaAturan, setBiayaAturan] = useState("");
  const [formulaAturan, setFormulaAturan] = useState("");
  const [aturan, setAturan] = useState<{
    jenis: string;
    batas: string;
    biaya: string;
    formula: string;
  } | null>(null);
  const [kebijakanDiedit, setKebijakanDiedit] = useState<string | null>(null);
  const [status, setStatus] = useState<StatusKebijakan>(statusAwal);
  const [dialogPratinjau, setDialogPratinjau] = useState(false);
  const [tersalin, setTersalin] = useState(false);

  async function salinTautan() {
    try {
      await navigator.clipboard.writeText(
        "sajiola.id/usaha/aisyah-food-healthy#kebijakan",
      );
    } catch {
      // Clipboard bisa diblokir browser; umpan balik tetap ditampilkan.
    }
    setTersalin(true);
    window.setTimeout(() => setTersalin(false), 2000);
  }

  if (kebijakanDiedit) {
    return (
      <SubHalaman
        induk="Kebijakan"
        judul={kebijakanDiedit}
        keterangan="Secara default, kebijakan ditampilkan di footer katalog publik dan saat checkout"
        onKembali={() => setKebijakanDiedit(null)}
      >
        <Bagian judul="Konten kebijakan">
          <Kartu>
            <div className="p-3">
              <label
                className="block text-[13px] leading-5 font-medium text-[#101010]"
                htmlFor="konten-kebijakan"
              >
                Isi kebijakan
              </label>
              <textarea
                className="mt-1.5 min-h-56 w-full rounded-lg border border-[#d9d9d9] bg-white px-3 py-2 text-[13px] leading-5 text-[#101010] placeholder:text-[#8a8a8a] focus-visible:border-[#101010] focus-visible:outline-none"
                id="konten-kebijakan"
                placeholder="Tulis isi kebijakan di sini"
              />
            </div>
          </Kartu>
          <Catatan>Penyimpanan konten kebijakan belum tersedia (TBD).</Catatan>
        </Bagian>

        <Bagian judul="Tampilan">
          <Kartu>
            <Baris
              ikon={FileText}
              judul="Tampilkan di footer katalog publik dan saat checkout"
              kanan={<Sakelar label="Tampilkan di footer katalog publik dan saat checkout" />}
            />
          </Kartu>
        </Bagian>

        <div className="mt-6 flex justify-end gap-2">
          <TombolPil garis onClick={() => setKebijakanDiedit(null)}>
            Batal
          </TombolPil>
          <TombolPil
            gelap
            onClick={() => {
              setStatus((nilai) => ({
                ...nilai,
                [kebijakanDiedit]:
                  kebijakanDiedit === "Kebijakan privasi"
                    ? "Diterbitkan"
                    : "Draf",
              }));
              setKebijakanDiedit(null);
            }}
          >
            Simpan
          </TombolPil>
        </div>
      </SubHalaman>
    );
  }

  return (
    <HalamanPengaturan
      ikon={
        <HugeiconsIcon
          aria-hidden="true"
          color="currentColor"
          icon={FileSecurityIcon}
          size={20}
          strokeWidth={1.5}
        />
      }
      judul="Kebijakan"
    >
      <Bagian
        judul="Aturan pengembalian dan pembatalan"
        keterangan="Tetapkan ketentuan dan biaya untuk permintaan pengembalian dan pembatalan"
        aksi={
          <TombolPil onClick={() => setDialogAturan(true)}>
            + Aturan
          </TombolPil>
        }
      >
        <Kartu>
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-[13px] leading-5 text-[#101010]">
                Aturan default
              </p>
              {aturan ? (
                <p className="text-[13px] leading-5 text-[#4a4a4a]">
                  {aturan.jenis} dalam {aturan.batas}
                  {aturan.biaya ? `, biaya ${aturan.biaya}%` : ""}
                  {aturan.formula ? `, formula: ${aturan.formula}` : ""}
                </p>
              ) : null}
            </div>
            {aturan ? (
              <Lencana hijau>Ditetapkan</Lencana>
            ) : (
              <Lencana>Tidak ada aturan yang ditetapkan</Lencana>
            )}
          </div>
        </Kartu>
      </Bagian>

      <Bagian
        judul="Kebijakan tertulis"
        keterangan="Secara default, kebijakan ditampilkan di footer katalog publik dan saat checkout"
        aksi={
          <MenuPilihan
            kanan
            pilihan={[
              { label: "Pratinjau kebijakan", onPilih: () => setDialogPratinjau(true) },
              { label: tersalin ? "Tautan tersalin" : "Salin tautan kebijakan", onPilih: salinTautan },
            ]}
            pemicu={(props) => (
              <button
                {...props}
                aria-label="Opsi kebijakan"
                className="grid size-7 place-items-center rounded-full bg-[#f1f1f1] text-[#101010] transition-colors hover:bg-[#e7e7e7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]"
                type="button"
              >
                <DotsThree aria-hidden="true" size={16} weight="bold" />
              </button>
            )}
          />
        }
      >
        <Kartu>
          {daftarKebijakan.map((item, urutan) => {
            const Icon = item.ikon;
            const teksStatus = status[item.nama];
            return (
              <div key={item.nama}>
                {urutan > 0 ? <Pemisah /> : null}
                <Baris
                  ikon={Icon}
                  judul={item.nama}
                  kanan={
                    <span className="flex items-center gap-2">
                      {item.nama === "Kebijakan privasi" ? (
                        <span className="text-[13px] leading-5 text-[#4a4a4a]">
                          Otomatis
                        </span>
                      ) : null}
                      <Lencana hijau={teksStatus === "Diterbitkan"}>
                        {teksStatus}
                      </Lencana>
                    </span>
                  }
                  panah
                  onClick={() => setKebijakanDiedit(item.nama)}
                />
              </div>
            );
          })}
        </Kartu>
        <Catatan className="mt-3">
          Kebijakan yang direkomendasikan bukan nasihat hukum. Anda bertanggung
          jawab untuk memastikannya akurat dan mematuhi hukum yang berlaku.
        </Catatan>
      </Bagian>

      {dialogAturan ? (
        <Dialog
          buka
          judul="Tambahkan aturan pengembalian dan pembatalan"
          onTutup={() => setDialogAturan(false)}
          footer={
            <>
              <TombolPil garis onClick={() => setDialogAturan(false)}>
                Batal
              </TombolPil>
              <TombolPil
                gelap
                onClick={() => {
                  setAturan({
                    jenis: jenisAturan,
                    batas: batasAturan,
                    biaya: biayaAturan.trim(),
                    formula: formulaAturan.trim(),
                  });
                  setDialogAturan(false);
                }}
              >
                Simpan
              </TombolPil>
            </>
          }
        >
          <div className="grid gap-4">
            <BidangPilih
              id="jenis-aturan"
              label="Jenis aturan"
              onChange={setJenisAturan}
              nilai={jenisAturan}
              pilihan={["Pengembalian dana", "Pembatalan"]}
            />
            <BidangPilih
              id="batas-aturan"
              label="Batas waktu pengajuan"
              onChange={setBatasAturan}
              nilai={batasAturan}
              pilihan={["1 hari", "3 hari", "7 hari", "14 hari"]}
            />
            <div>
              <label
                className="block text-[13px] leading-5 font-medium text-[#101010]"
                htmlFor="biaya-aturan"
              >
                Biaya (%)
              </label>
              <input
                className={`mt-1.5 ${gayaIsian}`}
                id="biaya-aturan"
                inputMode="numeric"
                onChange={(e) => setBiayaAturan(e.target.value)}
                placeholder="0"
                type="text"
                value={biayaAturan}
              />
            </div>
            <div>
              <label
                className="block text-[13px] leading-5 font-medium text-[#101010]"
                htmlFor="formula-aturan"
              >
                Formula refund atau penalti
              </label>
              <textarea
                className="mt-1.5 min-h-20 w-full rounded-lg border border-[#d9d9d9] bg-white px-3 py-2 text-[13px] leading-5 text-[#101010] placeholder:text-[#8a8a8a] focus-visible:border-[#101010] focus-visible:outline-none"
                id="formula-aturan"
                onChange={(e) => setFormulaAturan(e.target.value)}
                placeholder="Belum ditetapkan (TBD)"
                value={formulaAturan}
              />
            </div>
          </div>
          <Catatan>
            Cutoff pembatalan ditetapkan Pemilik per pesanan. Formula refund
            atau penalti belum ditetapkan (TBD). Aturan ini belum disimpan ke
            mana pun.
          </Catatan>
        </Dialog>
      ) : null}

      {dialogPratinjau ? (
        <Dialog
          buka
          judul="Pratinjau kebijakan"
          onTutup={() => setDialogPratinjau(false)}
          footer={
            <TombolPil gelap onClick={() => setDialogPratinjau(false)}>
              Tutup
            </TombolPil>
          }
        >
          <p className="text-[13px] leading-5 text-[#4a4a4a]">
            Halaman katalog publik belum dibuat (TBD), jadi pratinjau kebijakan
            belum tersedia.
          </p>
        </Dialog>
      ) : null}
    </HalamanPengaturan>
  );
}
