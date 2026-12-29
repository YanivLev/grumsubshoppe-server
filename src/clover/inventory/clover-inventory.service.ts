import { Inject, Injectable, HttpException,HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';
import { CreateInventoryItemDto } from '../../dto/inventory-item.dto';

@Injectable()
export class CloverInventoryService {
  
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

  //Inventory fetch
  async getInventory() {
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/items?expand=categories,options`;
    try {
      const response = await firstValueFrom(
        this.httpService.get(url, { headers: this.getHeaders() })
      );
      return response.data.elements;
    } catch (error) {
      console.error('Error fetching menu:', error.response?.data || error.message);
      throw new HttpException('Failed to fetch menu', 500);
    }
  }

  async getItemGroups(){
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/item_groups?expand=items`;
    try {
      const response = await firstValueFrom(
        this.httpService.get(url, { headers: this.getHeaders() })
      );
      return response.data.elements;
    } catch (error) {
      console.error('Error fetching item groups:', error.response?.data || error.message);
      throw new HttpException('Failed to fetch item groups from Clover', 500);
    }
  }

  //Fetch item by ID
  async getItemById(id: string){
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/items/${id}?expand=modifierGroups`;
    try {
      const response = await firstValueFrom(
        this.httpService.get(url, { headers: this.getHeaders() })

      );
      return response.data;
    } catch (error) {
      console.error('Error fetching item by ID:', error.response?.data || error.message);
      throw new HttpException('Failed to fetch item by ID', 500);
    }
  }

  async getItemGroupById(id: string){
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/item_groups/${id}?expand=items`;
    try {
      const response = await firstValueFrom(
        this.httpService.get(url, { headers: this.getHeaders() })

      );
      console.log(`${this.getItemGroupById.name} has been called`);
      return response.data;
    } catch (error) {
      console.error('Error fetching item group by ID:', error.response?.data || error.message);
      throw new HttpException('Failed to fetch item group by ID', 500);
    }
  }

  async getModifiersByModifierGroupId(id: string){
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/modifier_groups/${id}?expand=modifiers`;
    try {
      const response = await firstValueFrom(
        this.httpService.get(url, {headers: this.getHeaders() })

      );
      console.log(`${this.getItemGroupById.name} has been called`);
      return response.data;
    } catch(error) {
      console.error('Error fetching modifiers by modifierGroupId', error.response?.data || error.message);
      throw new HttpException('Failed to fetch modifier by modifierGroupId', 500);
    }
  }


  //Fetch all modifiers
  async getModifiers(){
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/modifiers`;
    try {
      const response = await firstValueFrom(
        this.httpService.get(url, { headers: this.getHeaders() })
      );
      return response.data.elements;
    } catch (error) {
      console.error('Error fetching modifiers:', error.response?.data || error.message);
      throw new HttpException('Failed to fetch modifiers from Clover', 500);
    }
  }

  
  async getModifierGroups(){
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/modifier_groups`;
    try {
      const response = await firstValueFrom(
        this.httpService.get(url, { headers: this.getHeaders() })
      );
      return response.data.elements;
    } catch (error) {
      console.error('Error fetching modifier groups:', error.response?.data || error.message);
      throw new HttpException('Failed to fetch modifier groups from Clover', 500);
    }
  }

  //Create new Item + Required DTO
  async createItem(itemData: any): Promise<any> {
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/items`;
    const itemPayload = {
      name: itemData.name,
      price: itemData.price,
    };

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

  async getCategories() {
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/categories?expand=items`;
    try {
      const response = await firstValueFrom(
        this.httpService.get(url, { headers: this.getHeaders() })
      );
      return response.data.elements;
    } catch (error) {
      console.error('Error fetching categories:', error.response?.data || error.message);
      throw new HttpException('Failed to fetch categories from Clover', 500);
    }
  }

  async getItemsByCategory(id: string){
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/categories/${id}/items?expand=options,categories`;
    try {
      const response = await firstValueFrom(
        this.httpService.get(url, { headers: this.getHeaders() })

      );
      console.log("Items", response.data.elements);
      return response.data.elements
    } catch (error) {
      console.error('Error fetching items by category ID:', error.response?.data || error.message);
      throw new HttpException('Failed to fetch items by category ID', 500);
    }
  }
  
  async updateItem(itemId: string, updateData: any): Promise<any> {
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/items/${itemId}`;
    const updatePayload = {
      priceType : updateData.priceType,
      price : updateData.price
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
