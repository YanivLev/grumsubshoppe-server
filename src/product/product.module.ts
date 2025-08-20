import { Module } from '@nestjs/common';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';
import { PrismaModule } from '../prisma/prisma.module';
import { Product } from 'generated/prisma';
@Module({
  controllers: [ProductController, PrismaModule],
  providers: [ProductService]
})
export class ProductModule {}
