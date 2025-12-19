// src/clover/dto/create-order.dto.ts
import { IsString, IsNotEmpty, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CreateLineItemDto } from './line-item-container.dto';

export class CreateOrderDto {
    @IsNotEmpty()
    @IsString()
    orderTypeId: string; 

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateLineItemDto)
    lineItems: CreateLineItemDto[]; // The list of items
}