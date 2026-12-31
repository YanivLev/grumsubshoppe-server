import { HttpException, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { RegisterDto } from '../dto/register.dto';
import * as bcrypt from 'bcrypt';
import { LoginAdminDto } from 'src/dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

type JwtPayload = {
    sub: string;
    email: string;
    type: 'access' | 'refresh';
};

@Injectable()
export class AuthService {
    constructor(private prisma: PrismaService, private jwtService: JwtService){}

    private readonly CLOVER_BASE_URL = process.env.CLOVER_BASE_URL;
    private readonly CLOVER_APP_ID = process.env.CLOVER_APP_ID;
    private readonly CLOVER_APP_SECRET = process.env.CLOVER_APP_SECRET;
    private readonly CLOVER_MERCHANT_ID = process.env.CLOVER_MERCHANT_ID;
    private readonly JWT_SECRET = process.env.JWT_SECRET;
    private readonly httpService: HttpService;
    private readonly ALLOWED_ROLES = ["ADMIN", "OWNER", "MANAGER"];

    async register(registerDto: RegisterDto) {

        const { email, password, name } = registerDto;

        const existingAdmin = await this.prisma.admin.findUnique({
            where: { email },
        });

        if (existingAdmin) throw new Error('Admin already exists');

        const hashedPassword = await bcrypt.hash(password, 10);

        const admin = await this.prisma.admin.create({
            data: {
                email: email,
                passwordHash: hashedPassword,
                name: name,
            },
        });
        
        // Exclude hashed password from result
        const { passwordHash: _, ...result } = admin;
        return result;
    }

    async login(admin: { id: string; email: string }) {
        const payload = { sub: admin.id, email: admin.email };
    
        const accessToken = this.jwtService.sign(
            { ...payload, type: 'access' },
            { expiresIn: '1h' },
        );
    
        const refreshToken = this.jwtService.sign(
            { ...payload, type: 'refresh' },
            { expiresIn: '7d' },
        );
    
        return { accessToken, refreshToken };
    }

    async validateUser(email: string, password: string) {
        const admin = await this.prisma.admin.findUnique({
            where: { email },
        });

        if (!admin)
            throw new UnauthorizedException('Invalid email or password');

        const isPasswordValid = await bcrypt.compare(password, admin.passwordHash);
        if(!isPasswordValid) 
            throw new UnauthorizedException('Invalid email or password');

        const { passwordHash: _, ...result } = admin;
        return result;
    }

    async verifyToken(token: string): Promise<JwtPayload> {
        try {
            return await this.jwtService.verifyAsync<JwtPayload>(token, {
                secret: process.env.JWT_SECRET,
            });
        } catch {
            throw new UnauthorizedException('Invalid token');
        }
    }
    
    async findUserById(id: string) {
        return this.prisma.admin.findUnique({
            where: { id },
            select: { id: true, email: true, name: true }, // no password_hash
        });
    }

    async fetchAccessToken(code:string) {
        try {
            const response = await firstValueFrom(
                this.httpService.post(
                    `${this.CLOVER_BASE_URL}/oauth/v2/token`,
                    { 
                        client_id: this.CLOVER_APP_ID,
                        client_secret: this.CLOVER_APP_SECRET,
                        code: code,
                    },
                    {
                        headers: {
                            'Content-Type': 'application/json',
                        }
                    }
            ))

            const accessToken = response.data.access_token;
            return accessToken;
        } catch (error) {
            console.error('Clover token exchange failed:', error.response?.data);
            throw new UnauthorizedException('Clover login failed');
        }
    }

    async fetchEmployee(accessToken: string, merchantId: string, employeeId: string) {
        try {
            const response = await firstValueFrom(
                this.httpService.get(
                    `${this.CLOVER_BASE_URL}/v3/merchants/${merchantId}/employees/${employeeId}`,
                    {
                        headers: { Authorization: `Bearer ${accessToken}` }
                    }
                ));
            
            return response.data
        } catch (error) {
            console.error('Clover role verification failed', error.response?.data);
            throw new UnauthorizedException('Clover login failed');
        }
    }

    async exchangeTokens(code: string, merchantId: string, employeeId: string) {
        if (merchantId !== this.CLOVER_MERCHANT_ID)
            throw new UnauthorizedException('Invalid merchant');

        const accessToken = await this.fetchAccessToken(code);

        const employee = await this.fetchEmployee(accessToken, merchantId, employeeId);

        if (!this.ALLOWED_ROLES.includes(employee.role))
            throw new UnauthorizedException('Not allowed');

        return this.jwtService.sign(
            { sub: employeeId, name: employee.name, role: employee.role },
            { expiresIn: '8h' },
        );
    }
}
