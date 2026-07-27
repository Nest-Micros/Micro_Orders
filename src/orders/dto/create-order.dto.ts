import { IsArray, IsBoolean, IsEnum, IsNumber, IsOptional, IsPositive, ValidateNested } from 'class-validator';
import { OrderStatus, OrderStatusList } from '../enum/order.enum';
import { Type } from 'class-transformer';
import { OrderItemDto } from './order-item.dto';

export class CreateOrderDto {

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items!: OrderItemDto[];


  // @IsNumber()
  // @IsPositive()
  // totalAmount!: number;

  // @IsNumber()
  // @IsPositive()
  // totalItems!: number;

  // @IsEnum(OrderStatusList, {
  //   message: `Possible status values are ${OrderStatusList}`,
  // })
  // @IsOptional()
  // status: OrderStatus = OrderStatus.PENDING;

  // @IsBoolean()
  // @IsOptional()
  // paid: boolean = false;
}
