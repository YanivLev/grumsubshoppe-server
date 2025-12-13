import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { CloverService } from './clover.service';
import { CloverController } from './clover.controller';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    // Imports HttpModule for making API calls
    HttpModule,
    // Imports ConfigModule to access the .env file variables (like token, ID)
    ConfigModule, 
  ],
  controllers: [CloverController],
  providers: [CloverService],
  // Export the service so other parts of your app (e.g., your Cart module) can use it.
  exports: [CloverService],
})
export class CloverModule {}