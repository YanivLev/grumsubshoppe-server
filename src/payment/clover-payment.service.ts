import { Injectable, HttpException,HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';
import { PayDto } from 'src/clover/dto/pay.dto';
import { config } from 'process';


@Injectable()
export class CloverPaymentService {

    private merchantId;
    private apiUrl;
    private token;
    private publicKey;
    private ecomUrl;

    constructor(
        private readonly httpService: HttpService,
        private readonly configService: ConfigService,
    ) {
        this.merchantId = this.configService.get<string>('CLOVER_MERCHANT_ID');
        this.apiUrl = this.configService.get<string>('CLOVER_BASE_URL');
        this.token = this.configService.get<string>('CLOVER_API_TOKEN');
        this.ecomUrl = this.configService.get<string>('CLOVER_ECOM_URL');
        this.publicKey = this.configService.get<string>('CLOVER_ECOMM_PUBLIC_KEY');
    }

    private getHeaders() {
        return {
          Authorization: `Bearer ${this.token}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        };
    }

    private getEcomHeaders() {
        return {
          Authorization: `Bearer ${this.configService.get<string>('CLOVER_ECOMM_PRIVATE_KEY')}`,
          'Content-Type': 'application/json',
        };
      }
      

    async getApiKey(): Promise<{ apiAccessKey: string }> {
        return { apiAccessKey: this.publicKey ?? '' };
      }
    
    async pay(payData: PayDto): Promise<any> {
        const url = `${this.ecomUrl}/v1/orders/${payData.orderId}/pay`;
        const payload = {
            source: payData.source,
            amount: payData.amount,
            ...(payData.tipAmount !== undefined && { tip_amount: payData.tipAmount }),
        };
        try {
            const response = await firstValueFrom(
                this.httpService.post(url, payload, { headers: this.getEcomHeaders() })
            )
            return response.data;
          } catch (error) {
            console.error('PAKMS error details:', error.response?.data, error.response?.status, error.config?.url);
            throw new HttpException(
                error.response?.data?.error?.message ?? 'Payment failed',
                error.response?.status ?? 500
            );
        }
    }
  }
