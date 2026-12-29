import { Injectable } from '@nestjs/common';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { DataAdmin } from './admin.types';

/**
 * Penyimpanan sederhana berbasis file JSON lokal (apps/api/data/admin.json).
 * Dipilih karena jalan tanpa layanan eksternal/dependency tambahan untuk
 * kebutuhan demo akademik; bukan untuk produksi multi-instance.
 * Lokasi bisa diganti lewat env SAJIOLA_DATA_FILE.
 */
@Injectable()
export class AdminStore {
  private readonly filePath =
    process.env.SAJIOLA_DATA_FILE ??
    join(__dirname, '..', '..', 'data', 'admin.json');

  private cache: DataAdmin | null = null;

  baca(): DataAdmin {
    if (this.cache) return this.cache;
    if (!existsSync(this.filePath)) {
      throw new Error(
        `File data admin tidak ditemukan di ${this.filePath}. ` +
          'Pastikan apps/api/data/admin.json ada (seed contoh disertakan di repo).',
      );
    }
    this.cache = JSON.parse(readFileSync(this.filePath, 'utf8')) as DataAdmin;
    return this.cache;
  }

  simpan(data: DataAdmin): void {
    mkdirSync(dirname(this.filePath), { recursive: true });
    writeFileSync(this.filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    this.cache = data;
  }
}
