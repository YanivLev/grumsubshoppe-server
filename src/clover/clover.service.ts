import { Injectable, HttpException } from '@nestjs/common';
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
  async getMenu() {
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