import { Get, Controller, NotFoundException, Param } from '@nestjs/common';
import { CategoryService } from './category.service';
import { Category } from '@prisma/client';

@Controller('category')
export class CategoryController {
     constructor(private readonly categoryService: CategoryService) {} 

    @Get()
    async getAllCategories() : Promise<Category[]> {
        return this.categoryService.getAllCategories();
    }
    
    @Get(':id')
    async findOne(@Param('id') id: string) {
      try {
        return await this.categoryService.getCategoryById(id);
      } catch (err) {
        if (err.message === 'CATEGORY_NOT_FOUND') {
          throw new NotFoundException(`Category ${id} not found`);
        }
        throw err;
      }
    }
}
