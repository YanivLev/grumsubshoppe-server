import { PartialType } from '@nestjs/mapped-types';
import { CreateCloverDto } from './create-clover.dto';

export class UpdateCloverDto extends PartialType(CreateCloverDto) {}
