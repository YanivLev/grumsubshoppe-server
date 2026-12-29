import { Injectable, HttpException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';
import { CustomerDto } from '../../dto/customer.dto';

@Injectable()
export class CloverCustomerService {
  private merchantId: string | undefined;
  private apiUrl: string | undefined;
  private token: string | undefined;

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

  async createCustomer(data: CustomerDto): Promise<any> {
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/customers`;
    const payload = {
      ...(data.firstName && { firstName: data.firstName }),
      ...(data.lastName && { lastName: data.lastName }),
      ...(data.marketingAllowed !== undefined && { marketingAllowed: data.marketingAllowed }),
      ...(data.email && { emailAddresses: [{ emailAddress: data.email }] }),
      ...(data.phoneNumber && { phoneNumbers: [{ phoneNumber: data.phoneNumber }] }),
      ...(data.order && { orders: [{ order: { id: data.order } }] }),
    };

    console.log('Customer payload:', JSON.stringify(payload, null, 2));
    try {
      const response = await firstValueFrom(
        this.httpService.post(url, payload, { headers: this.getHeaders() }),
      );
      return response.data;
    } catch (error) {
      console.error('Error creating customer:', error.response?.data || error.message);
      throw new HttpException(
          error.response?.data?.message ?? 'Failed to create customer',
          error.response?.status ?? 500
      );
  }
  }

  async getCustomerById(id: string): Promise<any> {
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/customers/${id}`;
    try {
      console.log('Fetching Customer By ID')
      const response = await firstValueFrom(
        this.httpService.get(url, { headers: this.getHeaders() }),
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching customer:', error.response?.data || error.message);
      error.response?.status ?? 500;
    }
  }


  async getCustomers(): Promise<any> {
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/customers`;
    try {
      const response = await firstValueFrom(
        this.httpService.get(url, { headers: this.getHeaders() }),
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching customers:', error.response?.data || error.message);
      error.response?.status ?? 500;
    }
  }

  async deleteCustomer(customerId: string) {
    const url = `${this.apiUrl}/v3/merchants/${this.merchantId}/customers/${customerId}`

    try {
      const response = await firstValueFrom(
        this.httpService.delete(url, {headers: this.getHeaders()})
      );
      return response.data;
    } catch (error) {
      console.error('Error Deleting Customer', error.response?.data || error.message);
      error.response?.status ?? 500;
    }
  }
}

