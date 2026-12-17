import { Bakong } from "./bakong";
import { PaymentStore } from "./payment-store";
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Order, OrderSchema } from "./order.schema";
import { OrdersController } from "./orders.controller";
import { OrdersService } from "./orders.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Order.name, schema: OrderSchema },
      { name: "LiveTestOrder", schema: OrderSchema, collection: "live_test_orders" },
      {
        name: "SandboxOrder",
        schema: OrderSchema,
        collection: "sandbox_orders",
      },
    ]),
  ],
  controllers: [OrdersController],
  providers: [OrdersService, Bakong, PaymentStore],
  exports: [OrdersService],
})
export class OrdersModule {}
