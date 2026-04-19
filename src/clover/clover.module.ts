import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule } from '@nestjs/config';
import { CloverInventoryService } from './inventory/clover-inventory.service';
import { CloverInventoryController } from './inventory/clover-inventory.controller';
import { CloverOrderService } from './orders/clover-order.service';
import { CloverOrderController } from './orders/clover-order.controller';
import { CloverMerchantService } from './merchant/clover-merchant.service';
import { CloverMerchantController } from './merchant/clover-merchant.controller';
import { CloverPaymentService } from '../payment/clover-payment.service';
import { CloverPaymentController } from '../payment/clover-payment.controller';
import { CloverCustomerController } from './customer/clover-customer.controller';
import { CloverCustomerService } from './customer/clover-customer.service';
@Module({
  imports: [
    // Imports HttpModule for making API calls
    HttpModule,
    // Imports ConfigModule to access the .env file variables (like token, ID)
    ConfigModule, 
  ],
  controllers: [CloverInventoryController, CloverOrderController, CloverMerchantController,
      CloverPaymentController, CloverCustomerController],
  providers: [CloverInventoryService, CloverOrderService,
      CloverMerchantService, CloverPaymentService, CloverCustomerService],
  // Export the service so other parts of your app (e.g., your Cart module) can use it.
  exports: [CloverInventoryService, CloverOrderService, CloverMerchantService,
      CloverPaymentService, CloverCustomerService],
})
export class CloverModule {}