import { Controller, Get, Post, Param, Body, HttpException, HttpStatus} from '@nestjs/common';
import { CloverInventoryService } from './clover-inventory.service';
import { UseInterceptors } from '@nestjs/common';
import { CacheInterceptor } from '@nestjs/cache-manager';

@UseInterceptors(CacheInterceptor)
@Controller('clover/inventory')
export class CloverInventoryController {
  
  // Dependency Injection: Gets an instance of CloverService
  constructor(private readonly cloverInventoryService: CloverInventoryService) {}
  
  
  @Get()
  async getInvenotry() {
    // Calling the business logic from the service
    return this.cloverInventoryService.getInventory(); 
  }
  @Get('modifier-groups')
  async getModifierGroups() {
    return this.cloverInventoryService.getModifierGroups();
  }

  @Get('modifiers')
  async getModifiers() {
    return this.cloverInventoryService.getModifiers();
  }

  @Get('item-groups')
  async getItemGroups() {
    return this.cloverInventoryService.getItemGroups();
  }

  @Get('categories')
  async getCategories() {
    return this.cloverInventoryService.getCategories();
  }

  @Get('categories/:id')
  async getItemsByCategory(@Param('id') id: string) {
    return this.cloverInventoryService.getItemsByCategory(id);
  }

  @Get('item-groups/:id')
  async getItemGroupById(@Param('id') id: string) {
    return this.cloverInventoryService.getItemGroupById(id);
  }
  
  @Get('modifier-groups/:id')
  async getModifiersByModifierGroup(@Param('id') id: string) {
    return this.cloverInventoryService.getModifiersByModifierGroupId(id);
  }

  @Get(':id')
    async getItemById(@Param('id') id: string) {
        return this.cloverInventoryService.getItemById(id);
    }


    //Required DTO
  @Post('item')
    async createItem(@Body() itemData: any) {
      return this.cloverInventoryService.createItem(itemData);
    }

    //Update Item + Required DTO
  @Post(':itemId')
    async updateCloverItem(
      @Param('itemId') itemId: string,
      @Body() updateData: { priceType: string } // Expected body
    ) {
      const result = await this.cloverInventoryService.updateItem(itemId, updateData);
      return {
        message: `Successfully updated item ${itemId} priceType to ${updateData.priceType}.`,
        item: result,
      };
    }
}