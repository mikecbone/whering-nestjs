import { Module, ValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_PIPE } from '@nestjs/core';
import appConfig, { validate } from './config/app.config';
import { ItemsModule } from './items/items.module';

@Module({
  imports: [ItemsModule, ConfigModule.forRoot({ isGlobal: true, load: [appConfig], validate })],
  providers: [
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    },
  ],
})
export class AppModule {}
