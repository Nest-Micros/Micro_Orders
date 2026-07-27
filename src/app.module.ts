import { Module } from '@nestjs/common';
import { OrdersModule } from './orders/orders.module';
import { MongooseModule } from '@nestjs/mongoose';
import { envs } from './config/envs';

@Module({
  imports: [
    MongooseModule.forRoot(envs.mongo),
    OrdersModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
