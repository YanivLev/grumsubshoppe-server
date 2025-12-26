import { Controller, Get, Post, Param, Body, HttpException, HttpStatus, GatewayTimeoutException} from '@nestjs/common';
import { CloverMerchantService } from './clover-merchant.service';

@Controller('clover/merchant')
export class CloverMerchantController {
  
  // Dependency Injection: Gets an instance of CloverService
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
  