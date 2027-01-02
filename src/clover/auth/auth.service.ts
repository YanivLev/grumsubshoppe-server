import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { PrismaService } from 'src/prisma/prisma.service';

type CloverEmployee = {
    id: string;
    name: string;
    role: 'ADMIN' | 'MANAGER' | 'EMPLOYEE';
};

const ALLOWED_ROLES = ['ADMIN', 'MANAGER'];

@Injectable()
export class AuthService {
    private readonly cloverBaseUrl: string;
    private readonly cloverAppId: string;
    private readonly cloverAppSecret: string;
    private readonly cloverMerchantId: string;

    constructor(
        private readonly prisma: PrismaService,
        private readonly jwtService: JwtService,
        private readonly httpService: HttpService,
        private readonly configService: ConfigService,
    ) {
        this.cloverBaseUrl = this.configService.getOrThrow<string>('CLOVER_BASE_URL');
        this.cloverAppId = this.configService.getOrThrow<string>('CLOVER_APP_ID');
        this.cloverAppSecret = this.configService.getOrThrow<string>('CLOVER_APP_SECRET');
        this.cloverMerchantId = this.configService.getOrThrow<string>('CLOVER_MERCHANT_ID');
    }

    async exchangeTokens(code: string, merchantId: string, employeeId: string): Promise<string> {
        if (merchantId !== this.cloverMerchantId)
            throw new UnauthorizedException('Invalid merchant');

        const accessToken = await this.fetchAccessToken(code);

        const employee = await this.fetchEmployee(accessToken, merchantId, employeeId);

        if (!ALLOWED_ROLES.includes(employee.role))
            throw new UnauthorizedException('Not allowed');

        return this.jwtService.sign(
            { sub: employeeId, name: employee.name, role: employee.role },
            { expiresIn: '8h' },
        );
    }

    private async fetchAccessToken(code: string): Promise<string> {
        try {
            const response = await firstValueFrom(
                this.httpService.post(`${this.cloverBaseUrl}/oauth/v2/token`, {
                    client_id: this.cloverAppId,
                    client_secret: this.cloverAppSecret,
                    code,
                }),
            );
            return response.data.access_token;
        } catch (error) {
            console.error('Clover token exchange failed:', error.response?.data ?? error.message);
            throw new UnauthorizedException('Clover login failed');
        }
    }

    private async fetchEmployee(accessToken: string, merchantId: string, employeeId: string): Promise<CloverEmployee> {
        try {
            const response = await firstValueFrom(
                this.httpService.get<CloverEmployee>(
                    `${this.cloverBaseUrl}/v3/merchants/${merchantId}/employees/${employeeId}`,
                    { headers: { Authorization: `Bearer ${accessToken}` } },
                ),
            );
            return response.data;
        } catch (error) {
            console.error('Clover employee lookup failed:', error.response?.data ?? error.message);
            throw new UnauthorizedException('Clover login failed');
        }
    }

}