// src/clover/clover.controller.ts

import { Controller, Get, Param} from '@nestjs/common';
import { CloverService } from './clover.service';

// The @Controller('clover') prefix means all methods here start with /clover
@Controller('clover')
export class CloverController {
  
  // Dependency Injection: Gets an instance of CloverService
  constructor(private readonly cloverService: CloverService) {}

  // The @Get('menu') decorator makes the full endpoint /clover/menu
  @Get('menu')
  async getMenu() {
    // Calling the business logic from the service
    return this.cloverService.getMenu(); 
  }

  @Get('menu/:id')
  async getItemById(@Param('id') id: string) {
    return this.cloverService.getItemById(id);
  }

}
