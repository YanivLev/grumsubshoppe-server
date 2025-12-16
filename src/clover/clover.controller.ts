// src/clover/clover.controller.ts

import { Controller, Get, Post, Param, Body, HttpException, HttpStatus} from '@nestjs/common';
import { CloverService } from './clover.service';
import { CloverInventoryService } from './clover-inventory.service';

interface CreateOrderTypeDto {
  label: string;
  systemTypeId: string;
}
// The @Controller('clover') prefix means all methods here start with /clover
@Controller('clover')
export class CloverController {
  
  // Dependency Injection: Gets an instance of CloverService
  constructor(private readonly cloverService: CloverService) {}

  // The @Get('menu') decorator makes the full endpoint /clover/menu



  @Post('create/order')
  async createOrder(@Body() cartData: any) {
    return this.cloverService.createOrder(cartData);
  }

  @Post('create/item')
  async createItem(@Body() itemData: any) {
    return this.cloverService.createItem(itemData);
  }

  @Post('create/atomic_order')
  async createAtomicOrder(@Body() cartData: any) {
    return this.cloverService.createOrder(cartData);
  }

  @Post('create/two-step-order')
  async createTwoStepOrder(@Body() orderData: any) {
    // Basic validation to ensure we have the necessary data
    if (!orderData.orderTypeId || !orderData.lineItems || orderData.lineItems.length === 0) {
      throw new HttpException(
        'Missing required fields: orderTypeId and lineItems array must be provided.',
        HttpStatus.BAD_REQUEST,
      );
    }

    try {
      // Step 1: Create the empty order container
      const orderId = await this.cloverService.createOrderContainer(orderData.orderTypeId);
      
      console.log(`Successfully created empty order container: ${orderId}`);

      // Step 2: Add line items to the new order ID
      await this.cloverService.addLineItemsToOrder(orderId, orderData.lineItems);

      console.log(`Successfully added line items to order: ${orderId}`);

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

  @Post('create-order-type')
    async createOrderType(@Body() createOrderTypeDto: CreateOrderTypeDto) {
        // Simple validation
        if (!createOrderTypeDto.label || !createOrderTypeDto.systemTypeId) {
            throw new HttpException(
                'Missing required fields: label and systemTypeId (e.g., "PICK-UP-TYPE") must be provided.',
                HttpStatus.BAD_REQUEST,
            );
        }

        try {
            const newOrderType = await this.cloverService.createCustomOrderType(
                createOrderTypeDto.label,
                createOrderTypeDto.systemTypeId,
            );

            // Return the newly created order type, which includes the required 'id' (UUID)
            return {
                message: `Successfully created new custom Order Type: ${newOrderType.label}`,
                orderTypeId: newOrderType.id, // <-- This is the UUID you need for final order creation!
                details: newOrderType,
            };

        } catch (error) {
            // Re-throw the HttpException from the service layer
            throw new HttpException(
                error.message || 'Failed to create custom order type.',
                error.status || HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
    }

    @Post('update-item/:itemId')
    async updateCloverItem(
      @Param('itemId') itemId: string,
      @Body() updateData: { priceType: string } // Expected body
    ) {
      const result = await this.cloverService.updateItem(itemId, updateData);
      return {
        message: `Successfully updated item ${itemId} priceType to ${updateData.priceType}.`,
        item: result,
      };
    }

  @Get('tax-rates')
  async getRates() {
    return this.cloverService.getTaxRates();
}

  @Get ('lineitems')
  async getLineItems() {
    return this.cloverService.getLineItems();
  }

  @Get('orders')
  async getOrders() {
    return this.cloverService.getOrders();
  }

  @Get('order-types')
  async getOrderTypes() {
    return this.cloverService.getOrderType();
  }
}
