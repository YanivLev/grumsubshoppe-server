import { Type } from 'class-transformer';
import { IsString, IsNumber, IsNotEmpty, Min, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { ModifierDTO } from './modifier-container.dto';

export class LineItemDTO {
    @IsNotEmpty()
    @IsString()
    itemId: string; 

    @IsNotEmpty()
    @IsNumber()
    @Min(1) 
    unitQty: number; 

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => ModifierDTO) 
    modifiers?: ModifierDTO[];

    @IsString()
    @IsOptional()
    note?: string;
}