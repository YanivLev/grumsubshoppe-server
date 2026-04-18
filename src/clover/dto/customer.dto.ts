import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';

export class CustomerDto {
    @IsNotEmpty()
    @IsString()
    firstName: string;

    @IsNotEmpty()
    @IsString()
    lastName: string;

    @IsNotEmpty()
    @IsString()
    email: string;

    @IsNotEmpty()
    @IsString()
    phoneNumber: string;

    @IsOptional()
    @IsBoolean()
    marketingAllowed? : boolean;
}