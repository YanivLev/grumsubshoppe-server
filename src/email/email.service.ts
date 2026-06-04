import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';
import { sendEmailDTO } from 'src/clover/dto/email.dto';

@Injectable()
export class EmailService {
    constructor(private readonly configService: ConfigService){}

    emailTransport() {
        const transporter = nodemailer.createTransport({
            host: this.configService.get<string>('EMAIL_HOST'),
            port: this.configService.get<number>('EMAIL_PORT'),
            secure: false,
            auth: {
                user: this.configService.get<string>('EMAIL_USER'),
                pass: this.configService.get<string>('EMAIL_PASSWORD'),
            },
        })
        return transporter
    }

    async sendEmail(emailDto: sendEmailDTO) {
        const transport = this.emailTransport();

        const options: nodemailer.SendMailOptions = {
            from: this.configService.get<string>('EMAIL_USER'),
            to: emailDto.recipient,
            subject: emailDto.subject,
            html: emailDto.html,
            text: emailDto.text,
        };
        try{
            await transport.sendMail(options)
        } catch (error) {
            console.log("Error sending email: ", error);
        }
    }
}
