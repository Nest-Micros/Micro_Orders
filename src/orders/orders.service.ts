import { HttpStatus, Inject, Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderPaginationDto } from './dto/order-pagination.dto';
import { ChangeOrderStatusDto } from './dto';
import { Order, OrderDocument } from './entities/order.entity';
import { NATS_SERVICES } from '../config/services';
import { firstValueFrom } from 'rxjs';
import { OrderStatus } from './enum/order.enum';
import { OrderWithProducts } from './interfaces/order-with-products.interface';
import { PaidOrderDto } from './dto/paid-order.dto';
import { OrderReceipt, OrderReceiptDocument } from './entities/order-receipt.entity';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger('OrdersService');

  constructor(
    @InjectModel(Order.name)
    private readonly orderModel: Model<OrderDocument>,
    @InjectModel(OrderReceipt.name)
    private readonly orderReceiptModel: Model<OrderReceiptDocument>,
    @Inject(NATS_SERVICES)
    private readonly client: ClientProxy,
  ) {
    this.logger.log('OrdersService initialized');
  }

  async create(createOrderDto: CreateOrderDto) {
    try {
      const productsIds = createOrderDto.items.map(item => item.productId);
      const products = await firstValueFrom(this.client.send({ cmd: 'validate-products' }, productsIds));

      //2 calculo de valores

      const totalAmount = createOrderDto.items.reduce((acc, item) => {
        const product = products.find(p => p.id === item.productId);
        return acc + (product?.price || 0) * item.quantity;
      }, 0);

      const totalItems = createOrderDto.items.reduce((acc, item) => {
        return acc + item.quantity;
      }, 0);


      //3 crear una transaccion de base de datos

      const order = await this.orderModel.create({
        totalAmount,
        totalItems,
        status: OrderStatus.PENDING,
        items: createOrderDto.items,
      })


      return {
        id: order._id,
        totalAmount,
        totalItems,
        status: order.status,
        items: order.items.map((item) => {
          return {
            price: item.price,
            quantity: item.quantity,
            name: products.find(product => product.id === item.productId).name
          }
        })
      }
    } catch (error) {
      throw new RpcException({
        status: HttpStatus.BAD_REQUEST,
        message: 'Some products are not available',
      });
    }
  }

  async findAll(orderPaginationDto: OrderPaginationDto) {
    const { page = 1, limit = 10, status } = orderPaginationDto;

    const filter = status ? { status } : {};

    const totalPages = await this.orderModel.countDocuments(filter);

    return {
      data: await this.orderModel
        .find(filter)
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      meta: {
        total: totalPages,
        page,
        lastPage: Math.ceil(totalPages / limit) || 1,
      },
    };
  }

  async findOne(id: string) {
    const order = await this.orderModel.findById(id).exec();

    if (!order) {
      throw new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: `Order with id ${id} not found`,
      });
    }

    // trasnformar el order

    const orderObject = order.toObject()


    const productsId = orderObject.items.map(item => item.productId)

    const products = await firstValueFrom(this.client.send({ cmd: 'validate-products' }, productsId))
    return {
      ...orderObject,
      items: orderObject.items.map(item => {
        const product = products.find(p => p.id === item.productId);

        return {
          price: item.price,
          quantity: item.quantity,
          name: product?.name,
        };
      }),
    };
  }

  async changeStatus(changeOrderStatusDto: ChangeOrderStatusDto) {
    const { id, status } = changeOrderStatusDto;

    const order = await this.findOne(id);

    if (order.status === status) {
      return order;
    }

    return this.orderModel
      .findByIdAndUpdate(id, { status }, { new: true })
      .exec();
  }


  async createPaymentSession(order: OrderWithProducts) {

    const paymentSessionPayload = {
      orderId: order.id,
      currency: 'usd',
      items: order.items.map(item => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price
      })),
    };

    const paymentSession = await firstValueFrom(this.client.send('create.payment.session', paymentSessionPayload));
    return paymentSession;
  }



  async paidOrder(paidOrderDto: PaidOrderDto) {
    this.logger.log('Paid order');
    this.logger.log({ paidOrderDto });


    await this.orderModel.findByIdAndUpdate(paidOrderDto.orderId, { $set: { stripeChargeId: paidOrderDto.stripePaymentId, status: OrderStatus.PAID } }).exec();

    await this.orderReceiptModel.create({
      orderId: paidOrderDto.orderId,
      stripePaymentId: paidOrderDto.stripePaymentId,
      receiptUrl: paidOrderDto.receiptUrl,
    });

    return {
      message: 'Order paid successfully',
    };
  }
}
