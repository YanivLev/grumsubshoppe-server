import { Controller, Get, Post, Param, Body, HttpException, HttpStatus} from '@nestjs/common';
import { CloverInventoryService } from './clover-inventory.service';

@Controller('clover/inventory')
export class CloverInventoryController {
  
  // Dependency Injection: Gets an instance of CloverService
  constructor(private readonly cloverInventoryService: CloverInventoryService) {}
  
  
  @Get()
  async getInvenotry() {
    // Calling the business logic from the service
    return this.cloverInventoryService.getInventory(); 
  }

  @Get('/:id')
    async getItemById(@Param('id') id: string) {
        return this.cloverInventoryService.getItemById(id);
    }

    


}