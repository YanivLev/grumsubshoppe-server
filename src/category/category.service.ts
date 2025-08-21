import { Injectable } from '@nestjs/common';
import {PrismaService} from '../prisma/prisma.service';
import { Category } from '@prisma/client';
@Injectable()
export class CategoryService {
    constructor(private readonly prismaService: PrismaService) {} 
    
    async getAllCategories() : Promise<Category[]>{
        return this.prismaService.category.findMany();
    }

    async getCategoryById(id: string) {
        const category = await this.prismaService.category.findUnique({ where: { id } });
        if (!category) {
          throw new Error('CATEGORY_NOT_FOUND');
        }
        return category;
      }
}
