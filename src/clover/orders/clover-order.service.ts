import { Injectable, HttpException,HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';
import { CreateLineItemDto } from '../dto/line-item-container.dto';
import { CreateOrderDto } from '../dto/order-container.dto';

@Injectable()
export class CloverOrderService {
  
  private merchantId
  private apiUrl
  private token

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.merchantId = this.configService.get<string>('CLOVER_MERCHANT_ID');
    this.apiUrl = this.configService.get<string>('CLOVER_BASE_URL');
    this.token = this.configService.get<string>('CLOVER_API_TOKEN');
  }

  // Helper for headers
  private getHeaders() {
    return {
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
  }

  //Fetch Orders
  async getOrders(){
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/orders`;
    try{
      const response = await firstValueFrom(
        this.httpService.get(url, {headers: this.getHeaders()})
      );
      return response.data.elements;  
    }
    catch (error) {
      console.error('Error fetching orders:', error.response?.data || error.message);
      throw new HttpException('Failed to fetch orders from Clover', 500);
    }
  }

    //Get order by ID
    async getOrderById(id: string){
      const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/orders/${id}`;
      try {
        const response = await firstValueFrom(
          this.httpService.get(url, { headers: this.getHeaders() })
        );
      return response.data;
      } catch (error) {
        console.error('Error fetching order by ID:', error.response?.data || error.message);
        throw new HttpException('Failed to fetch order by ID', 500);
      }
    }

  //Get Line Items
  async getLineItems() {
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/line_items`
    try{
      const response = await firstValueFrom(
        this.httpService.get(url, {headers: this.getHeaders() })
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching line items', error.response?.data || error.message);
      throw new HttpException('Failed to fetch line items',500);
    }
  }

  //Create Custom Order
  async createOrderContainer(orderTypeId: string): Promise<string> {
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/orders`;
    const orderPayload = {
      state: 'OPEN',
      testMode: true,
      orderType: { id: orderTypeId },
    };
  
    try {
      const response = await firstValueFrom(
        this.httpService.post(url, orderPayload, { headers: this.getHeaders() })
      );
      // Returns the newly created order ID
      return response.data.id; 
    } catch (error) {
      console.error('Error creating order container:', error.response?.data || error.message);
      throw new HttpException('Failed to create empty order container.', 500);
    }
  }


  async addLineItemsToOrder(orderId: string, lineItems: CreateLineItemDto[]): Promise<any> {
    // The base URL for adding a single line item
    const baseUrl = `${this.apiUrl}/v3/merchants/${this.merchantId}/orders/${orderId}/line_items`;
    
    // An array to hold all promises (requests)
    const lineItemPromises = lineItems.map(item => {
        // Create the payload for a single line item
        const singleLineItemPayload = {
            item: { id: item.itemId },
            unitQty: Number(item.quantity*1000)
            // NOTE: NO 'elements' wrapper needed for a single item POST
        };
        
        // Send a POST request for EACH individual line item
        return firstValueFrom(
            this.httpService.post(baseUrl, singleLineItemPayload, { headers: this.getHeaders() })
        );
    });

    try {
      // 🛑 If Item #2 fails, this line throws an error IMMEDIATELY.
      const results = await Promise.all(lineItemPromises); 
      return results.map(res => res.data);
    } catch (error) {
        console.error('Error adding line item (single POST failed):', error.response?.data || error.message);
        throw new HttpException('Failed to add line items to order. Check line item data.', 500);
    }
  }

  async lockOrder(orderId: string, lineItems: any[]): Promise<any> {
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/orders/${orderId}`;
    
    console.log('--- STARTING LOCK ORDER PROCESS ---');

    const calculatedTotal = lineItems.reduce((sum, item) => {
        const price = parseInt(item.price) || 0;
        const qty = item.unitQty ? (parseInt(item.unitQty) / 1000) : (parseInt(item.quantity) || 0);
        const lineTotal = price * qty;
        console.log(`Item Calculation -> Name: ${item.name}, Price: ${price}, Qty: ${qty}, Line Total: ${lineTotal}`);
        return sum + lineTotal;
    }, 0);
    

    console.log(`FINAL CALCULATED TOTAL (cents): ${calculatedTotal}`);

    // Ensure we send a valid integer, not NaN or null
    const finalTotal = Math.round(calculatedTotal);

    const lockPayload = {
      state: 'LOCKED',
      total: finalTotal, 
    };

    try {
      const response = await firstValueFrom(
          this.httpService.post(url, lockPayload, { headers: this.getHeaders() })
        );
      return response.data;
    } catch (error) {
      console.error('Error locking order:', error.response?.data || error.message);
      throw new HttpException('Failed to finalize order total.', 500);
    }
}

async createAtomicOrder(orderData: CreateOrderDto): Promise<any> {
  const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/atomic_order/orders`;

  // Map your DTO to Clover's expected Atomic structure
  const payload = {
    orderCart: {
      orderType : { id: orderData.orderTypeId },
      lineItems: orderData.lineItems.map(item => ({
        item: { id: item.itemId },
        unitQty: Math.floor(item.quantity * 1000)
      }))
    }
  };

  try {
    const response = await firstValueFrom(
      this.httpService.post(url, payload, { headers: this.getHeaders() })
    );
    return response.data;
  } catch (error) {
    console.error('Atomic Order Failed:', error.response?.data || error.message);
    throw new HttpException(
      error.response?.data?.message || 'Failed to create atomic order',
      HttpStatus.BAD_REQUEST
    );
  }
}


  //Create Custom Order Type
  async createCustomOrderType(label: string, systemTypeId: string): Promise<any> {
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/order_types`;
  
    const orderTypePayload = {
        label: label,
        systemOrderType: {
            id: systemTypeId 
        },
        // Set as non-default to avoid overwriting existing defaults
        isDefault: false,
        filterCategories: false, 
        isHidden: false,
        taxable: true,
    };
  
    try {
        const response = await firstValueFrom(
            this.httpService.post(url, orderTypePayload, { headers: this.getHeaders() })
        );
        return response.data;
    } catch (error) {
        console.error('Error creating custom order type:', error.response?.data || error.message);
        throw new HttpException(
            'Failed to create custom order type. Ensure your API token has "Write" permissions for Merchant/Orders.', 
            error.status || HttpStatus.INTERNAL_SERVER_ERROR
        );
    }

  }





}