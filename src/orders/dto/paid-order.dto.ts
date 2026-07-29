import { IsMongoId, IsNotEmpty, IsString } from "class-validator";
import { Types } from "mongoose";

export class PaidOrderDto {

    @IsString()
    @IsNotEmpty()
    stripePaymentId!: string;
    
    @IsMongoId()
    @IsNotEmpty()
    orderId!: Types.ObjectId;
    
    @IsString()
    @IsNotEmpty()
    receiptUrl!: string; 
}