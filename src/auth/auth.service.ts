import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { RegisterDto } from '../dto/register.dto';
import * as bcrypt from 'bcrypt';
import { LoginAdminDto } from 'src/dto/login.dto';
import { JwtService } from '@nestjs/jwt';

type JwtPayload = {
    sub: string;
    email: string;
    type: 'access' | 'refresh';
};

@Injectable()
export class AuthService {
    constructor(private prisma: PrismaService, private jwtService: JwtService){}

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
                password_hash: hashedPassword,
                name: name,
            },
        });
        
        // Exclude hashed password from result
        const { password_hash: _, ...result } = admin;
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

        const isPasswordValid = await bcrypt.compare(password, admin.password_hash);
        if(!isPasswordValid) 
            throw new UnauthorizedException('Invalid email or password');

        const { password_hash: _, ...result } = admin;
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
}
