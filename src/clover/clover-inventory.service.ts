import { Injectable, HttpException,HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';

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
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/items`;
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

  //Fetch item by ID
  async getItemById(id: string){
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/items/${id}`;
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

  
  
}