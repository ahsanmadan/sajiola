import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { AdminService } from './admin.service';

/**
 * Dashboard admin platform Sajiola: mengelola akun pemilik katering,
 * paket & harga langganan, dan pengaturan platform.
 * Catatan: autentikasi admin belum ada (prototipe akademik) — jangan
 * ekspos API ini ke internet publik sebelum auth ditambahkan.
 */
@Controller('admin')
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('ringkasan')
  ringkasan() {
    return this.admin.ringkasan();
  }

  @Get('pemilik')
  daftarPemilik(@Query('q') q?: string, @Query('status') status?: string) {
    return this.admin.daftarPemilik(q, status);
  }

  @Get('pemilik/:id')
  pemilikById(@Param('id') id: string) {
    return this.admin.pemilikById(id);
  }

  @Post('pemilik')
  tambahPemilik(@Body() body: Record<string, unknown>) {
    return this.admin.tambahPemilik(body ?? {});
  }

  @Patch('pemilik/:id/status')
  ubahStatusPemilik(
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
  ) {
    return this.admin.ubahStatusPemilik(id, body ?? {});
  }

  @Get('paket-langganan')
  daftarPaket() {
    return this.admin.daftarPaket();
  }

  @Post('paket-langganan')
  tambahPaket(@Body() body: Record<string, unknown>) {
    return this.admin.tambahPaket(body ?? {});
  }

  @Patch('paket-langganan/:id')
  ubahPaket(
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
  ) {
    return this.admin.ubahPaket(id, body ?? {});
  }

  @Delete('paket-langganan/:id')
  hapusPaket(@Param('id') id: string) {
    return this.admin.hapusPaket(id);
  }

  @Get('pengaturan')
  pengaturan() {
    return this.admin.pengaturan();
  }

  @Patch('pengaturan')
  ubahPengaturan(@Body() body: Record<string, unknown>) {
    return this.admin.ubahPengaturan(body ?? {});
  }
}
