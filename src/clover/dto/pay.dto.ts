import { IsString, IsNumber, IsOptional, Min } from 'class-validator';

export class PayDto {
    @IsString()
    orderId: string;

    @IsString()
    source: string; // clv_ token from iframe SDK

    @IsNumber()
    @Min(1)
    amount: number;

    @IsNumber()
    @IsOptional()
    tipAmount?: number;
}