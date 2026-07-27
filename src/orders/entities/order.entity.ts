import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { OrderStatus } from '../enum/order.enum';
import { OrderItem, OrderItemSchema } from './order-item.entity';

export type OrderDocument = HydratedDocument<Order>;

@Schema({ timestamps: true })
export class Order {
  @Prop({ required: true, min: 0 })
  totalAmount!: number;

  @Prop({ required: true, min: 0 })
  totalItems!: number;

  @Prop({
    type: String,
    enum: OrderStatus,
    default: OrderStatus.PENDING,
  })
  status!: OrderStatus;

  @Prop({ default: false })
  paid!: boolean;

  @Prop({ type: [OrderItemSchema] })
  items!: OrderItem[];
}

export const OrderSchema = SchemaFactory.createForClass(Order);
