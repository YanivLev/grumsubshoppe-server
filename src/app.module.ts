import { Module } from '@nestjs/common';
import { CategoryModule } from './category/category.module';
import { ProductModule } from './product/product.module';
import { PrismaService } from './prisma/prisma.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';

@Module({
  imports: [LoggerModule.forRootAsync({
    useFactory: (configService: ConfigService) => {
      const isProduction = configService.get('NODE_ENV') === 'production';
      return{
        pinoHttp: {
          transport: isProduction ? undefined : {
            target: 'pino-pretty',
            options: {
              singleLine:true,
        },
      },
      level: isProduction ? 'info' : 'debug',
    },
  };
},
  }),
  ConfigModule.forRoot()
  ,CategoryModule, ProductModule],
  controllers: [],
  providers: [PrismaService],
})
export class AppModule {}
