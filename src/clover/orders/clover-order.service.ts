import { Injectable, HttpException,HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';
import { LineItemDTO } from '../dto/line-item-container.dto';
import { ModifierDTO } from '../dto/modifier-container.dto';
import { OrderDTO } from '../dto/order-container.dto';
import { get } from 'axios';
import { CustomerDto } from '../dto/customer.dto';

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

  private getHeaders() {
    return {
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
  }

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

  async addLineItemsToOrder(orderId: string, lineItems: LineItemDTO[]): Promise<any> {
    const baseUrl = `${this.apiUrl}/v3/merchants/${this.merchantId}/orders/${orderId}/line_items`;
    
    const lineItemPromises = lineItems.map(item => {
        const singleLineItemPayload = {
            item: { id: item.itemId },
            unitQty: Number(item.unitQty*1000)
        };
        
        return firstValueFrom(
            this.httpService.post(baseUrl, singleLineItemPayload, { headers: this.getHeaders() })
        );
    });

    try {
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

  async createAtomicOrder(orderData: OrderDTO): Promise<any> {
  const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/atomic_order/orders?expand=lineItems.modifications`;

  console.log('DEBUG: Incoming OrderData:', JSON.stringify(orderData, null, 2));
  try {
    const payload = {
      orderCart: {
        note: orderData.note,
        lineItems: orderData.lineItems.map((item) => ({
          item: { id: item.itemId },
          unitQty: item.unitQty,
          modifications: (item.modifiers || []).map((mod) => ({
            modifier: { id: mod.id },
            name: mod.name,
            amount: mod.amount,
            
          })),
          note: item.note
        })),
        discounts: orderData.discounts?.map((disc) => ({
          discount: { id: disc.id },
          name: disc.name,
          amount: disc.amount
        }))
      }
    };

    console.log('DEBUG: Final Payload to Clover:', JSON.stringify(payload, null, 2));

    const response = await firstValueFrom(
      this.httpService.post(url, payload, { headers: this.getHeaders() })
    );
    return response.data;
    
  } catch (error) {
    const errorDetail = error.response?.data || error.message;
    console.error('CRITICAL ERROR:', errorDetail);
    throw new HttpException(errorDetail, 500);
  }
  }

  async linkCustomerToOrder(orderId: string, customerId: string): Promise<any> {
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/orders/${orderId}`;
    const updatePayload = {
      customers: [{ id: customerId }],
    };
    console.log('customerId received:', customerId);
    try {
      const response = await firstValueFrom(
        this.httpService.post(url, updatePayload, {headers: this.getHeaders()})
      );
      return response.data;
    } catch (error) {
      console.error('Error Linking Customer to Order:', error.response?.data || error.message);
      throw new HttpException('Failed to Link Customer to Order in Clover', 500);
      }
  }

  async deleteOrder(orderId: string) {
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/orders/${orderId}`

    try {
      const response = await firstValueFrom(
        this.httpService.delete(url, {headers: this.getHeaders()})
      );
      return response.data;
    } catch (error) {
      console.error('Error Deleting Order', error.response?.data || error.message);
      throw new HttpException('Failed to Delete Order', 500);
    }
  }

}