import { IsString, IsNumber, IsNotEmpty, Min, IsOptional, IsArray, ValidateNested } from 'class-validator';

export class ModifierDTO {
    @IsString()
    @IsNotEmpty()
    id: string;

    @IsString()
    @IsNotEmpty()
    name: string;

    @IsNumber()
    amount: number; 
}