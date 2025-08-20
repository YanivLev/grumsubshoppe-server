import { Module } from '@nestjs/common';
import { CategoryModule } from './category/category.module';
import { PrismaService } from './prisma/prisma.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';

@Module({
  // This module imports the LoggerModule with async configuration based on the environment
  imports: [LoggerModule.forRootAsync({
    imports: [ConfigModule],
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
inject: [ConfigService],
  }),
  ConfigModule.forRoot()
  ,CategoryModule,],
  controllers: [],
  providers: [PrismaService],
})
export class AppModule {}
