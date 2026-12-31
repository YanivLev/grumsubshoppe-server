import { IsNotEmpty, IsString } from 'class-validator';

export class CloverExchangeDto {
    @IsString() @IsNotEmpty()
    code: string;

    @IsString() @IsNotEmpty()
    merchantId: string;

    @IsString() @IsNotEmpty()
    employeeId: string;
}