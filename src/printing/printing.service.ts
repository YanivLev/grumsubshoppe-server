import { Injectable, HttpException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { ThermalPrinter, PrinterTypes } from 'node-thermal-printer';
import { CloverOrderService } from 'src/clover/orders/clover-order.service';

@Injectable()
export class PrintingService {
  private merchantId;
  private apiUrl;
  private token;
  private printerHost;
  private printerPort;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly orderService: CloverOrderService,
  ) {
    this.merchantId = this.configService.get<string>('CLOVER_MERCHANT_ID');
    this.apiUrl = this.configService.get<string>('CLOVER_BASE_URL');
    this.token = this.configService.get<string>('CLOVER_API_TOKEN');
    this.printerHost = this.configService.get<string>('PRINTER_HOST');
    this.printerPort = this.configService.get<number>('PRINTER_PORT') ?? 9100;
  }

  private getHeaders() {
    return {
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
  }

  private createPrinter(): ThermalPrinter {
    return new ThermalPrinter({
      type: PrinterTypes.EPSON,
      interface: `tcp://${this.printerHost}:${this.printerPort}`,
      options: { timeout: 5000 },
    });
  }

  private formatKitchenTicket(printer: ThermalPrinter, order: any): void {
    const timestamp = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const shortId = order.id?.slice(-8).toUpperCase() ?? 'UNKNOWN';

    printer.alignCenter();
    printer.bold(true);
    printer.setTextDoubleHeight();
    printer.println('*** KITCHEN ***');
    printer.setTextNormal();
    printer.bold(false);
    printer.println(`Order #${shortId}`);
    printer.println(timestamp);
    printer.drawLine();

    printer.alignLeft();
    const lineItems: any[] = order.lineItems?.elements ?? [];
    for (const item of lineItems) {
      const qty = item.unitQty ? Math.round(item.unitQty / 1000) : 1;
      printer.bold(true);
      printer.println(`${qty}x  ${item.name ?? 'Item'}`);
      printer.bold(false);

      const mods: any[] = item.modifications?.elements ?? [];
      for (const mod of mods) {
        printer.println(`    + ${mod.name}`);
      }

      if (item.note) {
        printer.println(`    ! ${item.note}`);
      }
    }

    printer.drawLine();

    if (order.note) {
      printer.bold(true);
      printer.println('NOTE:');
      printer.bold(false);
      printer.println(order.note);
      printer.drawLine();
    }

    printer.println('');
    printer.cut();
  }

  async printKitchenOrder(orderId: string): Promise<void> {
    if (!this.printerHost) {
      console.warn('PrintingService: PRINTER_HOST not configured — skipping kitchen print');
      return;
    }

    const order = await this.orderService.getOrderById(orderId);
    const printer = this.createPrinter();

    this.formatKitchenTicket(printer, order);

    try {
      await printer.execute();
    } catch (error) {
      // Non-fatal: log but don't fail the caller
      console.error('PrintingService: ESC/POS print failed:', error.message);
    }
  }
}
