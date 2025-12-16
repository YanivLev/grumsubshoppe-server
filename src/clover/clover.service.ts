import { Injectable, HttpException,HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class CloverService {
  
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

  // 1. Fetch Categories (e.g., "Subs", "Drinks")
  async getCategories() {
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/categories?limit=100`;
    try {
      const response = await firstValueFrom(
        this.httpService.get(url, { headers: this.getHeaders() })
      );
      return response.data.elements; // Clover wraps lists in an 'elements' array
    } catch (error) {
      console.error('Error fetching categories:', error.response?.data || error.message);
      throw new HttpException('Failed to fetch categories', 500);
    }
  }

  // 2. Fetch All Items with their Categories
  // 'expand=categories' tells Clover to include which category the item belongs to

  
  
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
  async createOrder(cartData: any): Promise<any> {
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/orders`;
    const SALES_TAX_UUID = 'NCZXX51YGBJ70'
    //Transform cart data to Clover order format
    const cloverLineItems = cartData.lineItems.map(item => ({
      item: {id: item.itemId},
      // price: item.price,
      unitQty: item.quantity.toString(),
      taxRates: [
        { id: SALES_TAX_UUID }
    ],
      mId: this.configService.get<string>('CLOVER_MERCHANT_ID')
    }));
      const orderPayload = {
        state: 'OPEN',
        manualTransaction: true,
        testMode: true,

        //orderType: {label: cartData.orderType || 'PICKUP'},
        lineItems: cloverLineItems,
      };

      try{
        const response = await firstValueFrom(
          this.httpService.post(url, orderPayload, {headers: this.getHeaders()})
        );
        return response.data;
      } catch (error) {
        console.error('Error creating order:', error.response?.data || error.message);
        throw new HttpException('Failed to create order. Check Clover permissions', 500);
      }
  }


async createItem(itemData: any): Promise<any> {
  const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/items`;
  const itemPayload = {
    name: itemData.name,
    price: itemData.price,
  }

  try{
    const response = await firstValueFrom(
      this.httpService.post(url, itemPayload, {headers: this.getHeaders()})
    );
    return response.data;
  } catch (error) {
    console.error('Error creating item:', error.response?.data || error.message);
    throw new HttpException('Failed to create item in Clover', 500);
  }
} 

  async getOrderType(){
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/system_order_types`;
    try{
      const response = await firstValueFrom(
        this.httpService.get(url, {headers: this.getHeaders()})
      );
      return response.data.elements;  
    }
    catch (error) {
      console.error('Error fetching order types:', error.response?.data || error.message);
      throw new HttpException('Failed to fetch order types from Clover', 500);
    }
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


async createAtomicOrder(orderData: any): Promise<any> {
  // CONFIRMED ENDPOINT FROM DOCS
  const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/atomic_order/orders`; 
  
  const cloverLineItems = orderData.lineItems.map(item => ({
      item: { id: item.itemId }, // Inventory Item UUID
      price: item.price,         // Price in cents
      unitQty: item.quantity.toString(), 
      // Do NOT include taxRates here; let the Atomic Order auto-calculate the tax
  }));

  const orderPayload = {
      order: {
          orderType: { id: orderData.orderTypeId }, // e.g., "PICK-UP-TYPE"
          state: 'locked',
          testMode: true,
          clientCreatedTime: Date.now(),
          // Removed manualTransaction: true, as it conflicts with item pricing
      },
      lineItems: cloverLineItems
  };

  // ... try/catch block to send payload
  
    // 4. Send Request
    try {
      const response = await firstValueFrom(
        this.httpService.post(url, orderPayload, { headers: this.getHeaders() })
      );
      return response.data;
    } catch (error) {
      console.error('Error creating Atomic Order:', error.response?.data || error.message);
      throw new HttpException('Failed to create Atomic Order. Check data and permissions.', 500);
    }
  }

///////////////////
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


  
  async addLineItemsToOrder(orderId: string, lineItems: any[]): Promise<any> {
    // The base URL for adding a single line item
    const baseUrl = `${this.apiUrl}/v3/merchants/${this.merchantId}/orders/${orderId}/line_items`;
    
    // An array to hold all promises (requests)
    const lineItemPromises = lineItems.map(item => {
        // Create the payload for a single line item
        const singleLineItemPayload = {
            item: { id: item.itemId },
            price: item.price,
            unitQty: item.quantity*1000
            // NOTE: NO 'elements' wrapper needed for a single item POST
        };
        
        // Send a POST request for EACH individual line item
        return firstValueFrom(
            this.httpService.post(baseUrl, singleLineItemPayload, { headers: this.getHeaders() })
        );
    });

    try {
        // Wait for all line item additions to complete
        const results = await Promise.all(lineItemPromises);
        return results.map(res => res.data); // Return the data from all successful requests
    } catch (error) {
        console.error('Error adding line item (single POST failed):', error.response?.data || error.message);
        throw new HttpException('Failed to add line items to order. Check line item data.', 500);
    }
}
//////////////////////////

async createCustomOrderType(label: string, systemTypeId: string): Promise<any> {
  const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/order_types`;

  const orderTypePayload = {
      // The friendly label for the merchant to see
      label: label,
      
      // This links the custom type to one of the system types you retrieved
      systemOrderType: {
          id: systemTypeId 
      },
      
      // Set to false so it doesn't interfere with the default POS settings
      isDefault: false,
      
      // Include other common fields for completeness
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
      // Log the error and rethrow an exception
      console.error('Error creating custom order type:', error.response?.data || error.message);
      throw new HttpException(
          'Failed to create custom order type. Ensure your API token has "Write" permissions for Merchant/Orders.', 
          error.status || HttpStatus.INTERNAL_SERVER_ERROR
      );
  }
}
async getTaxRates(): Promise<any[]> {
  const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/tax_rates?limit=100`;
  try {
      const response = await firstValueFrom(
          this.httpService.get(url, { headers: this.getHeaders() })
      );
      // Returns an array of tax rate objects
      return response.data.elements; 
  } catch (error) {
      console.error('Error fetching tax rates:', error.response?.data || error.message);
      throw new HttpException('Failed to fetch tax rates from Clover', 500);
  }
}

async getCustomOrderTypes(): Promise<any> {
  // Note the endpoint change: removing 'system_'
  const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/order_types`;
  try {
      const response = await firstValueFrom(
          this.httpService.get(url, { headers: this.getHeaders() })
      );
      return response.data.elements;  
  }
  catch (error) {
      console.error('Error fetching custom order types:', error.response?.data || error.message);
      throw new HttpException('Failed to fetch custom order types from Clover', 500);
  }
  }

  async updateItem(itemId: string, updateData: any): Promise<any> {
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/items/${itemId}`;
    const updatePayload = {
      //**ADD DTO TO THE UPDATE */
      priceType : updateData.priceType,
    }
    try{
      const response = await firstValueFrom(
        this.httpService.post(url, updatePayload, {headers: this.getHeaders()})
      );
      return response.data;
    } catch (error) {
      console.error('Error updating item:', error.response?.data || error.message);
      throw new HttpException('Failed to update item in Clover', 500);
    }
  }
}