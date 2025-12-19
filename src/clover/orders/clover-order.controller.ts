import { Controller, Get, Post, Param, Body, HttpException, HttpStatus} from '@nestjs/common';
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

    //Create Order Type
    // @Post('custom-order-type')
    // async createOrderType(@Body() createOrderTypeDto: CreateOrderTypeDto) {
    //     // Simple validation
    //     if (!createOrderTypeDto.label || !createOrderTypeDto.systemTypeId) {
    //         throw new HttpException(
    //             'Missing required fields: label and systemTypeId (e.g., "PICK-UP-TYPE") must be provided.',
    //             HttpStatus.BAD_REQUEST,
    //         );
    //     }

    //     try {
    //         const newOrderType = await this.cloverOrderService.createCustomOrderType(
    //             createOrderTypeDto.label,
    //             createOrderTypeDto.systemTypeId,
    //         );

    //         // Return the newly created order type, which includes the required 'id' (UUID)
    //         return {
    //             message: `Successfully created new custom Order Type: ${newOrderType.label}`,
    //             orderTypeId: newOrderType.id, // <-- This is the UUID you need for final order creation!
    //             details: newOrderType,
    //         };

    //     } catch (error) {
    //         // Re-throw the HttpException from the service layer
    //         throw new HttpException(
    //             error.message || 'Failed to create custom order type.',
    //             error.status || HttpStatus.INTERNAL_SERVER_ERROR,
    //         );
    //     }
    // }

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



}