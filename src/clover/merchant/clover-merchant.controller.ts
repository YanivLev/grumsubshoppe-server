import { Controller, Get, Post, Param, Body, HttpException, HttpStatus, GatewayTimeoutException} from '@nestjs/common';
import { CloverMerchantService } from './clover-merchant.service';
import { UseInterceptors } from '@nestjs/common';
import { CacheInterceptor } from '@nestjs/cache-manager';

@UseInterceptors(CacheInterceptor)
@Controller('clover/merchant')
export class CloverMerchantController {
  
  constructor(private readonly cloverMerchantService: CloverMerchantService) {}
  
  @Get('tax-rates')
  async getRates() {
    return this.cloverMerchantService.getTaxRates();
  }

  @Get('system-order-types')
  async getSystemOrderTypes() {
    return this.cloverMerchantService.getSystemOrderType();
  }

  @Get('custom-order-types')
  async getCustomOrderTypes(){
    return this.cloverMerchantService.getCustomOrderTypes();
  }

  @Get('service-plan')
  async getServicePlanInfo(){
    return this.cloverMerchantService.getServicePlanInfo();
  }

  @Post('order-type')
  async createCustomOrderType(@Body('label') label: string, @Body('systemTypeId') systemTypeId: string)  {
      return this.cloverMerchantService.createCustomOrderType(label, systemTypeId);
  }

  
}
  