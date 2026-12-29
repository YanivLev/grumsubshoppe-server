import { Body, Controller, Post, UnauthorizedException } from '@nestjs/common';
import { RegisterDto } from 'src/dto/register.dto';
import { AuthService } from './auth.service';
import { LoginAdminDto } from 'src/dto/login.dto';
import { allowedNodeEnvironmentFlags } from 'process';

@Controller('auth')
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
}
