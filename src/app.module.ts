import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import { CloverModule } from './clover/clover.module';

@Module({
  // This module imports the LoggerModule with async configuration based on the environment
  imports: [LoggerModule.forRootAsync({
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
  }), CloverModule],
})
export class AppModule {}
