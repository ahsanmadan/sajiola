import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AdminStore } from './admin.store';

@Module({
  controllers: [AdminController],
  providers: [AdminService, AdminStore],
})
export class AdminModule {}
