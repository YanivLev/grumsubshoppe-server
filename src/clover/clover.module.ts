import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { CloverInventoryService } from './inventory/clover-inventory.service';
import { CloverInventoryController } from './inventory/clover-inventory.controller';
import { CloverOrderService } from './orders/clover-order.service';
import { CloverOrderController } from './orders/clover-order.controller';
import { CloverMerchantService } from './merchant/clover-merchant.service';
import { CloverMerchantController } from './merchant/clover-merchant.controller';

@Module({
  imports: [
    // Imports HttpModule for making API calls
    HttpModule,
    // Imports ConfigModule to access the .env file variables (like token, ID)
    ConfigModule, 
  ],
  controllers: [CloverInventoryController, CloverOrderController, CloverMerchantController],
  providers: [CloverInventoryService, CloverOrderService, CloverMerchantService],
  // Export the service so other parts of your app (e.g., your Cart module) can use it.
  exports: [CloverInventoryService, CloverOrderService, CloverMerchantService],
})
export class CloverModule {}