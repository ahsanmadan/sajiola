import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { AdminStore } from './admin.store';
import type {
  PaketLangganan,
  PemilikKatering,
  PengaturanPlatform,
  StatusPemilik,
} from './admin.types';

const STATUS_VALID: StatusPemilik[] = [
  'menunggu',
  'aktif',
  'ditangguhkan',
  'ditolak',
];

/** Transisi status akun pemilik yang masuk akal. */
const TRANSISI: Record<StatusPemilik, StatusPemilik[]> = {
  menunggu: ['aktif', 'ditolak'],
  aktif: ['ditangguhkan'],
  ditangguhkan: ['aktif', 'ditolak'],
  ditolak: ['menunggu'],
};

function teksWajib(nilai: unknown, field: string): string {
  if (typeof nilai !== 'string' || nilai.trim() === '') {
    throw new BadRequestException(`Field "${field}" wajib diisi.`);
  }
  return nilai.trim();
}

function teksOpsional(nilai: unknown): string {
  return typeof nilai === 'string' ? nilai.trim() : '';
}

function emailValid(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function angkaNonNegatif(nilai: unknown, field: string): number {
  const angka = typeof nilai === 'string' ? Number(nilai) : nilai;
  if (typeof angka !== 'number' || !Number.isFinite(angka) || angka < 0) {
    throw new BadRequestException(
      `Field "${field}" harus berupa angka 0 atau lebih.`,
    );
  }
  return angka;
}

@Injectable()
export class AdminService {
  constructor(private readonly store: AdminStore) {}

  ringkasan() {
    const { pemilik, paketLangganan } = this.store.baca();
    const hitung = (status: StatusPemilik) =>
      pemilik.filter((p) => p.status === status).length;
    return {
      totalPemilik: pemilik.length,
      menunggu: hitung('menunggu'),
      aktif: hitung('aktif'),
      ditangguhkan: hitung('ditangguhkan'),
      ditolak: hitung('ditolak'),
      paketAktif: paketLangganan.filter((p) => p.aktif).length,
      totalPaket: paketLangganan.length,
    };
  }

  daftarPemilik(q?: string, status?: string): PemilikKatering[] {
    if (status && !STATUS_VALID.includes(status as StatusPemilik)) {
      throw new BadRequestException(
        `Status "${status}" tidak dikenal. Pilihan: ${STATUS_VALID.join(', ')}.`,
      );
    }
    const kata = (q ?? '').trim().toLowerCase();
    return this.store
      .baca()
      .pemilik.filter((p) => !status || p.status === status)
      .filter(
        (p) =>
          !kata ||
          [p.namaPemilik, p.namaUsaha, p.email, p.kota, p.telepon]
            .join(' ')
            .toLowerCase()
            .includes(kata),
      )
      .sort((a, b) => b.tanggalDaftar.localeCompare(a.tanggalDaftar));
  }

  pemilikById(id: string): PemilikKatering {
    const pemilik = this.store.baca().pemilik.find((p) => p.id === id);
    if (!pemilik) {
      throw new NotFoundException(`Pemilik katering "${id}" tidak ditemukan.`);
    }
    return pemilik;
  }

  tambahPemilik(body: Record<string, unknown>): PemilikKatering {
    const data = this.store.baca();
    const email = teksWajib(body.email, 'email').toLowerCase();
    if (!emailValid(email)) {
      throw new BadRequestException('Format email tidak valid.');
    }
    if (data.pemilik.some((p) => p.email.toLowerCase() === email)) {
      throw new ConflictException(`Email ${email} sudah terdaftar.`);
    }
    const pemilik: PemilikKatering = {
      id: `pmk-${randomUUID().slice(0, 8)}`,
      namaPemilik: teksWajib(body.namaPemilik, 'namaPemilik'),
      namaUsaha: teksWajib(body.namaUsaha, 'namaUsaha'),
      email,
      telepon: teksWajib(body.telepon, 'telepon'),
      kota: teksWajib(body.kota, 'kota'),
      alamat: teksOpsional(body.alamat),
      status: data.pengaturan.akunVerifikasi.persetujuanOtomatis
        ? 'aktif'
        : 'menunggu',
      tanggalDaftar: new Date().toISOString(),
      catatanVerifikasi: teksOpsional(body.catatanVerifikasi),
    };
    data.pemilik.push(pemilik);
    this.store.simpan(data);
    return pemilik;
  }

  ubahStatusPemilik(
    id: string,
    body: Record<string, unknown>,
  ): PemilikKatering {
    const statusBaru = body.status as StatusPemilik;
    if (!STATUS_VALID.includes(statusBaru)) {
      throw new BadRequestException(
        `Status harus salah satu dari: ${STATUS_VALID.join(', ')}.`,
      );
    }
    const data = this.store.baca();
    const pemilik = data.pemilik.find((p) => p.id === id);
    if (!pemilik) {
      throw new NotFoundException(`Pemilik katering "${id}" tidak ditemukan.`);
    }
    if (pemilik.status === statusBaru) {
      throw new BadRequestException(
        `Akun ${pemilik.namaUsaha} sudah berstatus "${statusBaru}".`,
      );
    }
    if (!TRANSISI[pemilik.status].includes(statusBaru)) {
      throw new BadRequestException(
        `Status "${pemilik.status}" tidak bisa langsung diubah ke "${statusBaru}". ` +
          `Pilihan dari "${pemilik.status}": ${TRANSISI[pemilik.status].join(', ')}.`,
      );
    }
    pemilik.status = statusBaru;
    if (typeof body.catatanVerifikasi === 'string') {
      pemilik.catatanVerifikasi = body.catatanVerifikasi.trim();
    }
    this.store.simpan(data);
    return pemilik;
  }

  daftarPaket(): PaketLangganan[] {
    return [...this.store.baca().paketLangganan].sort(
      (a, b) => a.urutan - b.urutan,
    );
  }

  private bacaPaket(
    body: Record<string, unknown>,
    lama?: PaketLangganan,
  ): Omit<PaketLangganan, 'id'> {
    const fiturMentah = body.fitur ?? lama?.fitur ?? [];
    const fitur = Array.isArray(fiturMentah)
      ? fiturMentah.map((f) => String(f).trim()).filter(Boolean)
      : String(fiturMentah)
          .split('\n')
          .map((f) => f.trim())
          .filter(Boolean);
    return {
      nama: teksWajib(body.nama ?? lama?.nama, 'nama'),
      harga: Math.round(angkaNonNegatif(body.harga ?? lama?.harga, 'harga')),
      durasiHari: Math.max(
        1,
        Math.round(
          angkaNonNegatif(body.durasiHari ?? lama?.durasiHari ?? 30, 'durasiHari'),
        ),
      ),
      periodeLabel:
        teksOpsional(body.periodeLabel) || lama?.periodeLabel || 'per bulan',
      deskripsi: teksOpsional(body.deskripsi) || lama?.deskripsi || '',
      fitur,
      aktif:
        typeof body.aktif === 'boolean' ? body.aktif : (lama?.aktif ?? true),
      urutan: Math.round(
        angkaNonNegatif(body.urutan ?? lama?.urutan ?? 99, 'urutan'),
      ),
    };
  }

  tambahPaket(body: Record<string, unknown>): PaketLangganan {
    const data = this.store.baca();
    const paket: PaketLangganan = {
      id: `pkt-${randomUUID().slice(0, 8)}`,
      ...this.bacaPaket(body),
    };
    data.paketLangganan.push(paket);
    this.store.simpan(data);
    return paket;
  }

  ubahPaket(id: string, body: Record<string, unknown>): PaketLangganan {
    const data = this.store.baca();
    const indeks = data.paketLangganan.findIndex((p) => p.id === id);
    if (indeks === -1) {
      throw new NotFoundException(`Paket langganan "${id}" tidak ditemukan.`);
    }
    const paket: PaketLangganan = {
      id,
      ...this.bacaPaket(body, data.paketLangganan[indeks]),
    };
    data.paketLangganan[indeks] = paket;
    this.store.simpan(data);
    return paket;
  }

  hapusPaket(id: string): { terhapus: string } {
    const data = this.store.baca();
    const sebelum = data.paketLangganan.length;
    data.paketLangganan = data.paketLangganan.filter((p) => p.id !== id);
    if (data.paketLangganan.length === sebelum) {
      throw new NotFoundException(`Paket langganan "${id}" tidak ditemukan.`);
    }
    this.store.simpan(data);
    return { terhapus: id };
  }

  pengaturan(): PengaturanPlatform {
    return this.store.baca().pengaturan;
  }

  ubahPengaturan(body: Record<string, unknown>): PengaturanPlatform {
    const data = this.store.baca();
    const sekarang = data.pengaturan;
    const gabung = <T extends object>(lama: T, baru: unknown): T =>
      baru && typeof baru === 'object'
        ? { ...lama, ...(baru as Partial<T>) }
        : lama;

    const hasil: PengaturanPlatform = {
      umum: gabung(sekarang.umum, body.umum),
      layanan: gabung(sekarang.layanan, body.layanan),
      pembayaran: gabung(sekarang.pembayaran, body.pembayaran),
      akunVerifikasi: gabung(sekarang.akunVerifikasi, body.akunVerifikasi),
      notifikasi: gabung(sekarang.notifikasi, body.notifikasi),
    };

    // Validasi angka penting agar harga/biaya tidak negatif atau mustahil.
    hasil.layanan.kapasitasDefault = Math.round(
      angkaNonNegatif(hasil.layanan.kapasitasDefault, 'kapasitasDefault'),
    );
    hasil.layanan.dpAcaraPersen = angkaNonNegatif(
      hasil.layanan.dpAcaraPersen,
      'dpAcaraPersen',
    );
    if (hasil.layanan.dpAcaraPersen > 100) {
      throw new BadRequestException('dpAcaraPersen tidak boleh lebih dari 100.');
    }
    hasil.layanan.tenggatPelunasanHari = Math.round(
      angkaNonNegatif(
        hasil.layanan.tenggatPelunasanHari,
        'tenggatPelunasanHari',
      ),
    );
    hasil.pembayaran.pajakPersen = angkaNonNegatif(
      hasil.pembayaran.pajakPersen,
      'pajakPersen',
    );
    if (hasil.pembayaran.pajakPersen > 100) {
      throw new BadRequestException('pajakPersen tidak boleh lebih dari 100.');
    }
    hasil.pembayaran.biayaLayanan = Math.round(
      angkaNonNegatif(hasil.pembayaran.biayaLayanan, 'biayaLayanan'),
    );
    if (
      hasil.umum.emailKontak &&
      !emailValid(String(hasil.umum.emailKontak))
    ) {
      throw new BadRequestException('Format emailKontak tidak valid.');
    }
    if (!Array.isArray(hasil.pembayaran.metodeDiterima)) {
      throw new BadRequestException(
        'metodeDiterima harus berupa daftar (array) teks.',
      );
    }
    hasil.pembayaran.metodeDiterima = hasil.pembayaran.metodeDiterima
      .map((m) => String(m).trim())
      .filter(Boolean);

    data.pengaturan = hasil;
    this.store.simpan(data);
    return hasil;
  }
}
