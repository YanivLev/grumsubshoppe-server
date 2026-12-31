import { Body, Controller, Get, Post, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { RegisterDto } from 'src/dto/register.dto';
import { AuthService } from './auth.service';
import { LoginAdminDto } from 'src/dto/login.dto';
import { allowedNodeEnvironmentFlags } from 'process';
import { CloverExchangeDto } from 'src/dto/clover-exchange-tokens.dto';
import { AdminGuard } from './admin.guard';

@Controller('clover/auth')
export class AuthController {

    constructor(private readonly authService: AuthService) {}

    @Post('register')
    async register( @Body() registerDto: RegisterDto) {
        return this.authService.register(registerDto);
    }

    @Post('login')
    async login(@Body() loginDto: LoginAdminDto) {

        const admin = await this.authService.validateUser(loginDto.email, loginDto.password);
        return this.authService.login(admin);
    }

    @Post('refresh')
    async refreshToken(@Body('refreshToken') refreshToken: string) {
        const payload = await this.authService.verifyToken(refreshToken);
    
        if (payload.type !== 'refresh')
            throw new UnauthorizedException('Invalid token');
    
        const admin = await this.authService.findUserById(payload.sub);
        if (!admin)
            throw new UnauthorizedException('Invalid token');
    
        return this.authService.login(admin);
    }

    @Post('exchange')
    async cloverExchange(@Body() dto: CloverExchangeDto) {
        const token = await this.authService.exchangeTokens(dto.code, dto.merchantId, dto.employeeId);
        return { token };
    }
    
    @Get('admin')
    @UseGuards(AdminGuard)
    admin(@Req() request) {
        const { name, role } = request.admin;
        return { name, role };
    }
}
