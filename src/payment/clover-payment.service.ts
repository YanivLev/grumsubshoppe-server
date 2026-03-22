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
    private ecomUrl;

    constructor(
        private readonly httpService: HttpService,
        private readonly configService: ConfigService,
    ) {
        this.merchantId = this.configService.get<string>('CLOVER_MERCHANT_ID');
        this.apiUrl = this.configService.get<string>('CLOVER_BASE_URL');
        this.token = this.configService.get<string>('CLOVER_API_TOKEN');
        this.ecomUrl = this.configService.get<string>('CLOVER_ECOM_URL')
    }

    private getHeaders() {
        return {
          Authorization: `Bearer ${this.token}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        };
    }

    async getApiKey() : Promise<any> {
        const url = `${this.apiUrl}/pakms/apikey`;
        try{
            const response = await firstValueFrom(
                this.httpService.get(url, { headers: this.getHeaders() }),
            );
            return response.data;
        } catch (error) {
            console.error('Error fetching PAKMS api key:', error.message);
            throw new HttpException('Failed to fetch Clover API key', 500);
        }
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
                this.httpService.post(url, payload, { headers: this.getHeaders() })
            )
            return response.data;
        } catch (error) {
            const errorDetail = error.response?.data || error.message;
            console.error('Error processing payment:', errorDetail);
            throw new HttpException(errorDetail, 500);
        }
    }
}
