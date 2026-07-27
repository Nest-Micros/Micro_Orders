import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";


@Schema()
export class OrderItem {

    @Prop({ required: true })
    productId!: number;

    @Prop({ required: true })
    quantity!: number;

    @Prop({ required: true })
    price!: number;
}



export const OrderItemSchema = SchemaFactory.createForClass(OrderItem);