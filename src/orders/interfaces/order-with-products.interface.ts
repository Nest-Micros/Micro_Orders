import { Types } from "mongoose";
import { OrderStatus } from "../enum/order.enum";

export interface OrderWithProducts {
    id: Types.ObjectId;
    totalAmount: number;
    totalItems: number;
    status: OrderStatus;
    items: {
        price: number;
        quantity: number;
        name: any;
    }[];
    createdAt: Date;
    updatedAt: Date;
}