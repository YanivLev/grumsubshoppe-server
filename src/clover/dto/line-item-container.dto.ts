import { IsString, IsNumber, IsNotEmpty, Min } from 'class-validator';

export class CreateLineItemDto {
    @IsNotEmpty()
    @IsString()
    itemId: string; // The Clover UUID for the item

    @IsNotEmpty()
    @IsNumber()
    @Min(0.1) // Ensures they aren't ordering 0 items
    quantity: number; // e.g., 1 or 1.5

    @IsNotEmpty()
    @IsNumber()
    @Min(0)
    price: number; // Price in cents
}