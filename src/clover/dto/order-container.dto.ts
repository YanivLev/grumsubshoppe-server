import { IsString, IsNotEmpty, IsInt, Min } from 'class-validator';

export class CreateLineItemDto {
    @IsNotEmpty({ message: 'Item ID (itemId) is required.' })
    @IsString()
    itemId: string; // The UUID of the Clover inventory item

    @IsInt({ message: 'Quantity must be an integer.' })
    @Min(1, { message: 'Quantity must be at least 1.' })
    @IsNotEmpty()
    quantity: number;

    @IsInt({ message: 'Price must be an integer representing cents.' })
    @Min(0, { message: 'Price cannot be negative.' })
    @IsNotEmpty()
    price: number; // The price of a single unit in cents (e.g., 800 for $8.00)
}