import { Body, Controller, Get, Post, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { CloverExchangeDto } from 'src/dto/clover-exchange-tokens.dto';
import { AdminGuard } from './admin.guard';

@Controller('clover/auth')
export class AuthController {

    constructor(private readonly authService: AuthService) {}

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
