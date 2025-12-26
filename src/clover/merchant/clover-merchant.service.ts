import { Injectable, HttpException,HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class CloverMerchantService {
  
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

    async getSystemOrderType(){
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

    //Fetch Custom Order Types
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

    async getServicePlanInfo(): Promise<any> {
        const url= `${this.apiUrl}/v3/merchants/${this.merchantId}?expand=modifierGroups`;
        try {
            const response = await firstValueFrom(
                this.httpService.get(url, { headers: this.getHeaders() })
            );
            return response.data.servicePlan;  
        }
        catch (error) {
            console.error('Error fetching service plan info:', error.response?.data || error.message);
            throw new HttpException('Failed to fetch service plan info from Clover', 500);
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