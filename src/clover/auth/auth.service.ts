import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import * as bcrypt from 'bcrypt';
import { PrismaService } from 'src/prisma/prisma.service';
import { RegisterDto } from '../../dto/register.dto';

type JwtPayload = {
    sub: string;
    email: string;
    type: 'access' | 'refresh';
};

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

    async register(registerDto: RegisterDto) {
        const { email, password, name } = registerDto;

        const existingAdmin = await this.prisma.admin.findUnique({ where: { email } });
        if (existingAdmin) throw new Error('Admin already exists');

        const hashedPassword = await bcrypt.hash(password, 10);
        const admin = await this.prisma.admin.create({
            data: { email, passwordHash: hashedPassword, name },
        });

        const { passwordHash: _, ...result } = admin;
        return result;
    }

    async login(admin: { id: string; email: string }) {
        const payload = { sub: admin.id, email: admin.email };

        const accessToken = this.jwtService.sign({ ...payload, type: 'access' }, { expiresIn: '1h' });
        const refreshToken = this.jwtService.sign({ ...payload, type: 'refresh' }, { expiresIn: '7d' });

        return { accessToken, refreshToken };
    }

    async validateUser(email: string, password: string) {
        const admin = await this.prisma.admin.findUnique({ where: { email } });
        if (!admin) throw new UnauthorizedException('Invalid email or password');

        const isPasswordValid = await bcrypt.compare(password, admin.passwordHash);
        if (!isPasswordValid) throw new UnauthorizedException('Invalid email or password');

        const { passwordHash: _, ...result } = admin;
        return result;
    }

    async verifyToken(token: string): Promise<JwtPayload> {
        try {
            // No secret passed here: JwtModule already knows JWT_SECRET
            return await this.jwtService.verifyAsync<JwtPayload>(token);
        } catch {
            throw new UnauthorizedException('Invalid token');
        }
    }

    async findUserById(id: string) {
        return this.prisma.admin.findUnique({
            where: { id },
            select: { id: true, email: true, name: true },
        });
    }

    // ───────────── Clover login ─────────────

    /** Runs the whole Clover login, in order. Returns our own session token. */
    async exchangeTokens(code: string, merchantId: string, employeeId: string): Promise<string> {
        // 1. Right shop?
        if (merchantId !== this.cloverMerchantId)
            throw new UnauthorizedException('Invalid merchant');

        // 2. Code → Clover access token
        const accessToken = await this.fetchAccessToken(code);

        // 3. Who is it?
        const employee = await this.fetchEmployee(accessToken, merchantId, employeeId);

        // 4. Allowed?
        if (!ALLOWED_ROLES.includes(employee.role))
            throw new UnauthorizedException('Not allowed');

        // 5. Our own session token (Clover's tokens are discarded here)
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