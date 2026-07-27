import { IsEnum, IsMongoId } from 'class-validator';
import { OrderStatus, OrderStatusList } from '../enum/order.enum';

export class ChangeOrderStatusDto {
  @IsMongoId()
  id!: string;

  @IsEnum(OrderStatusList, {
    message: `Valid status are ${OrderStatusList}`,
  })
  status!: OrderStatus;
}
