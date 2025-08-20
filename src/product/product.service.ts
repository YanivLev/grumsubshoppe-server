import { Injectable } from '@nestjs/common';
import { get } from 'http';
import { PrismaClient } from '@prisma/client/extension';
import { PrismaService } from '../prisma/prisma.service';
import { Product } from 'generated/prisma';

@Injectable()
export class ProductService {
    constructor(private readonly prismaService: PrismaService) { }

    async getAllProducts(): Promise<Product[]>{
        return this.prismaService.product.findMany()
    }
}