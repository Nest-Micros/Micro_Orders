import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type OrderReceiptDocument = HydratedDocument<OrderReceipt>;

@Schema({ timestamps: true })
export class OrderReceipt {
  @Prop({ required: true })
  stripePaymentId!: string;

  @Prop({ type: Types.ObjectId, ref: 'Order', required: true, unique: true })
  orderId!: Types.ObjectId;

  @Prop({ required: true })
  receiptUrl!: string;
}

export const OrderReceiptSchema = SchemaFactory.createForClass(OrderReceipt);
