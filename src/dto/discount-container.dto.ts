import { IsString, IsNotEmpty } from 'class-validator';

export class DiscountDTO {

    @IsString()
    @IsNotEmpty()
    id: string;

}