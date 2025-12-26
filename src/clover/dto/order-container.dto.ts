import { IsArray, ValidateNested, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
import { LineItemDTO } from './line-item-container.dto';

export class OrderDTO {
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => LineItemDTO) 
    lineItems: LineItemDTO[];

    @IsOptional()
    @IsArray() 
    discounts?: any[]; 
}