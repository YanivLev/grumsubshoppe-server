import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsEmail, IsArray } from 'class-validator';
import { OrderDTO } from './order-container.dto';

export class CustomerDto {
    @IsNotEmpty()
    @IsString()
    firstName: string;

    @IsNotEmpty()
    @IsString()
    lastName: string;

    @IsNotEmpty()
    @IsEmail()
    email: string;

    @IsNotEmpty()
    @IsString()
    phoneNumber: string;

    @IsOptional()
    @IsBoolean()
    marketingAllowed?: boolean;

    @IsOptional()
    @IsString()
    order?: string;
}