import { Controller, Post, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { PrintingService } from './printing.service';

@Controller('printing')
export class PrintingController {
  constructor(private readonly printingService: PrintingService) {}

  @Post('kitchen/:orderId')
  @HttpCode(HttpStatus.OK)
  async printKitchenOrder(@Param('orderId') orderId: string) {
    await this.printingService.printKitchenOrder(orderId);
    return { message: 'Print job sent' };
  }
}
