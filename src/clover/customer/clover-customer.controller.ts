import { Controller, Get, Post, Param, Delete, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { CloverCustomerService } from './clover-customer.service';
import { CustomerDto } from '../../dto/customer.dto';

@Controller('clover/customers')
export class CloverCustomerController {
  constructor(private readonly cloverCustomerService: CloverCustomerService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createCustomer(@Body() data: CustomerDto) {
    return this.cloverCustomerService.createCustomer(data);
  }

  @Get(':id')
  async getCustomerById(@Param('id') id: string) {
    return this.cloverCustomerService.getCustomerById(id);
  }

  @Get()
  async getCustomers() {
    return this.cloverCustomerService.getCustomers()
  }

  @Delete(':customerId')
  async deleteCustomer(@Param('customerId') customerId: string) {
    const result = await this.cloverCustomerService.deleteCustomer(customerId);
    return {
      message: 'Successfully deleted customer!'
    }
  }
}