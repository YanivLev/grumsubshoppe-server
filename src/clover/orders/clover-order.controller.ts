import { Controller, Get, Post, Param, Body, HttpException, HttpStatus, HttpCode} from '@nestjs/common';
import { CloverOrderService } from './clover-order.service';
import { CreateOrderDto } from '../dto/order-container.dto';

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


    @Post('order')
  async createTwoStepOrder(@Body() orderData: CreateOrderDto) {
    // Basic validation to ensure we have the necessary data
    if (!orderData.orderTypeId || !orderData.lineItems || orderData.lineItems.length === 0) {
      throw new HttpException(
        'Missing required fields: orderTypeId and lineItems array must be provided.',
        HttpStatus.BAD_REQUEST,
      );
    }

    try {
      // Step 1: Create the empty order container
      const orderId = await this.cloverOrderService.createOrderContainer(orderData.orderTypeId);
      
      console.log(`Successfully created empty order container: ${orderId}`);

      // Step 2: Add line items to the new order ID
      const lineItems = await this.cloverOrderService.addLineItemsToOrder(orderId, orderData.lineItems);

      console.log(`Successfully added line items to order: ${orderId}`);

      await this.cloverOrderService.lockOrder(orderId, lineItems);

      console.log(`Successfully locked order: ${orderId}`); 
      // Optional: You could add a final step here to lock the order if needed

      return {
        message: 'Order created successfully using two-step process.',
        orderId: orderId,
        status: 'Line items should now be visible on Clover dashboard.',
      };

    } catch (error) {
      // Re-throw the HttpException from the service layer, or wrap generic errors
      throw new HttpException(
        error.message || 'Failed to complete two-step order creation.',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('atomic')
  @HttpCode(HttpStatus.CREATED)
  async createOrder(@Body() orderData: CreateOrderDto) {
    // The service now handles the entire payload, including modifiers for things like Extra Peppers
    return await this.cloverOrderService.createAtomicOrder(orderData);
  }



}