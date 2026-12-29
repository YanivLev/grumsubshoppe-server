import { Controller, Get, Post, Delete, Param, Body, HttpException, HttpStatus, HttpCode} from '@nestjs/common';
import { CloverOrderService } from './clover-order.service';
import { OrderDTO } from '../../dto/order-container.dto';
import { CustomerDto } from '../../dto/customer.dto';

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

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createOrder(@Body() orderData: OrderDTO) {
    return await this.cloverOrderService.createAtomicOrder(orderData);
  }

  @Post(':orderId/customers')
  async linkCustomerToOrder(@Param('orderId') orderId: string,
    @Body('customerId') customerId: string) {
      const result = await this.cloverOrderService.linkCustomerToOrder(orderId, customerId);
      return {
        message: `Successfully linked Customer to ${orderId}`,
        order: result,
      }
  }

  @Delete(':orderId')
  async deleteOrder(@Param('orderId') orderId: string) {
    const result = await this.cloverOrderService.deleteOrder(orderId);
    return {
      message: 'Successfully deleted order!'
    }
  }
}