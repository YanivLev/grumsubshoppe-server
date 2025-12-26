import { Controller, Get, Post, Param, Body, HttpException, HttpStatus, HttpCode} from '@nestjs/common';
import { CloverOrderService } from './clover-order.service';
import { OrderDTO } from '../dto/order-container.dto';

@Controller('clover/orders')
export class CloverOrderController {

  constructor(private readonly cloverOrderService: CloverOrderService) {}

  @Get()
  async getOrders() {
      return this.cloverOrderService.getOrders(); 
  }

  @Get('lineitems')
  async getLineItems() {
      return this.cloverOrderService.getLineItems();
  }

  @Get('/:id')
  async getOrderById(@Param('id') id: string) {
      return this.cloverOrderService.getOrderById(id);
  }

  @Post('atomic')
  @HttpCode(HttpStatus.CREATED)
  async createOrder(@Body() orderData: OrderDTO) {
    // The service now handles the entire payload, including modifiers for things like Extra Peppers
    return await this.cloverOrderService.createAtomicOrder(orderData);
  }


}