import { Controller, Get, Post, Param, Body, HttpException, HttpStatus, HttpCode} from '@nestjs/common';
import { CloverPaymentService } from  './clover-payment.service'
import { PayDto } from 'src/clover/dto/pay.dto';

@Controller('clover/payment') 
export class CloverPaymentController {
    constructor( private readonly cloverPaymentService: CloverPaymentService ) {}

    @Get('pay-api-key')
    async getApiKey() {
        return this.cloverPaymentService.getApiKey();
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    async pay(@Body() payDto: PayDto) {
        return this.cloverPaymentService.pay(payDto);
    }

}