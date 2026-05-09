import { Body, Controller, Post } from '@nestjs/common';
import { EmailService } from './email.service';
import { sendEmailDTO } from 'src/clover/dto/email.dto';

@Controller('email')
export class EmailController {
    constructor(private readonly emailService: EmailService){}

    @Post('send')
    async sendEmail(@Body() emailDto: sendEmailDTO){
        await this.emailService.sendEmail(emailDto);
        return {message: 'Email sent successfully'};
    }


}
