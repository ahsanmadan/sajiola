export type StatusPemilik = 'menunggu' | 'aktif' | 'ditangguhkan' | 'ditolak';

export interface PemilikKatering {
  id: string;
  namaPemilik: string;
  namaUsaha: string;
  email: string;
  telepon: string;
  kota: string;
  alamat: string;
  status: StatusPemilik;
  tanggalDaftar: string;
  catatanVerifikasi: string;
}

export interface PaketLangganan {
  id: string;
  nama: string;
  /** Harga dalam rupiah (bilangan bulat). */
  harga: number;
  durasiHari: number;
  periodeLabel: string;
  deskripsi: string;
  fitur: string[];
  aktif: boolean;
  urutan: number;
}

export interface PengaturanPlatform {
  umum: {
    namaPlatform: string;
    emailKontak: string;
    teleponWhatsapp: string;
    alamat: string;
    jamOperasional: string;
  };
  layanan: {
    kateringLanggananAktif: boolean;
    kateringAcaraAktif: boolean;
    cutoffPemesanan: string;
    kapasitasDefault: number;
    dpAcaraPersen: number;
    tenggatPelunasanHari: number;
  };
  pembayaran: {
    metodeDiterima: string[];
    infoRekening: string;
    pajakPersen: number;
    biayaLayanan: number;
  };
  akunVerifikasi: {
    persetujuanOtomatis: boolean;
    syaratDokumen: string;
  };
  notifikasi: {
    emailAdmin: string;
    whatsappAdmin: string;
    notifikasiPendaftarBaru: boolean;
    notifikasiPembayaran: boolean;
  };
}

export interface DataAdmin {
  pemilik: PemilikKatering[];
  paketLangganan: PaketLangganan[];
  pengaturan: PengaturanPlatform;
}
