import { IsString, IsNotEmpty, IsNumber, IsEnum, IsOptional } from 'class-validator';

export class CreateInventoryItemDto {
    @IsNotEmpty()
    @IsString()
    name: string;

    @IsNotEmpty()
    @IsNumber()
    price: number;

    @IsNotEmpty()
    @IsEnum(['FIXED', 'PER_UNIT', 'VARIABLE'])
    priceType: string; // Ensures you only send valid Clover price types

    @IsOptional()
    @IsString()
    sku?: string;
}