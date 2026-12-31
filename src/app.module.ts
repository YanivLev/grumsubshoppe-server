import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import { CloverModule } from './clover/clover.module';
import { CacheModule } from "@nestjs/cache-manager"
import { EmailModule } from './email/email.module';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './clover/auth/auth.module';

@Module({
  // This module imports the LoggerModule with async configuration based on the environment
  imports: [
    CacheModule.register({
      isGlobal: true,
      ttl: 60 * 60 * 1000, // 1 hour in milliseconds
    }),
    LoggerModule.forRootAsync({
    imports: [ConfigModule.forRoot()],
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
inject: [ConfigService]
  }), CloverModule, EmailModule, PrismaModule, AuthModule],
})
export class AppModule {}
