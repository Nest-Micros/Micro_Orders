import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";


@Schema()
export class OrderItem {

    @Prop({ required: true })
    productId!: string;

    @Prop({ required: true })
    quantity!: number;

    @Prop({ required: true })
    price!: number;
}



export const OrderItemSchema = SchemaFactory.createForClass(OrderItem);