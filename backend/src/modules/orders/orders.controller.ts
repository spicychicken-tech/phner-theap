import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  Param,
  Post,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiProperty, ApiTags } from "@nestjs/swagger";
import { IsIn, IsInt, IsMongoId, Matches, Max, Min } from "class-validator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard, type AuthenticatedUser } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";
import { OrderOriginGuard } from "./order-origin.guard";
import { OrdersService } from "./orders.service";

class AddItem {
  @ApiProperty()
  @IsMongoId()
  invitationId!: string;
}

class OrderId {
  @ApiProperty()
  @IsMongoId()
  id!: string;
}

class ConfirmTransfer {
  @ApiProperty()
  @Matches(/^(?=[_-]*[A-Za-z0-9])[A-Za-z0-9_-]{6,80}$/)
  transactionRef!: string;
  @ApiProperty()
  @IsInt()
  @Min(1)
  @Max(Number.MAX_SAFE_INTEGER)
  amountCents!: number;
  @ApiProperty({ enum: ["USD"] })
  @IsIn(["USD"])
  currency!: string;
}

@ApiTags("Orders")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, OrderOriginGuard)
@Roles("host")
@Controller()
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get("cart/invitations")
  @Header("Cache-Control", "private, no-store")
  invitations(@CurrentUser() user: AuthenticatedUser) {
    return this.orders.invitations(user.id);
  }

  @Post("cart")
  @HttpCode(200)
  add(@CurrentUser() user: AuthenticatedUser, @Body() body: AddItem) {
    return this.orders.add(user.id, body.invitationId);
  }

  @Get("cart")
  @Header("Cache-Control", "private, no-store")
  cart(@CurrentUser() user: AuthenticatedUser) {
    return this.orders.list(user.id, true);
  }

  @Delete("cart/:id")
  @HttpCode(204)
  remove(@CurrentUser() user: AuthenticatedUser, @Param() params: OrderId) {
    return this.orders.remove(user.id, params.id);
  }

  @Post("payments")
  @HttpCode(200)
  checkout(@CurrentUser() user: AuthenticatedUser, @Body() body: OrderId) {
    return this.orders.checkout(user.id, body.id);
  }

  @Post("payments/:id/check")
  @HttpCode(200)
  check(@CurrentUser() user: AuthenticatedUser, @Param() params: OrderId) {
    return this.orders.check(user.id, params.id);
  }

  @Post("payments/:id/simulate")
  @HttpCode(200)
  simulate(@CurrentUser() user: AuthenticatedUser, @Param() params: OrderId) {
    return this.orders.check(user.id, params.id, true);
  }

  @Get("invitations/:id/premium")
  @Header("Cache-Control", "private, no-store")
  premium(@CurrentUser() user: AuthenticatedUser, @Param() params: OrderId) {
    return this.orders.premium(user.id, params.id);
  }

  @Get("orders")
  @Header("Cache-Control", "private, no-store")
  history(@CurrentUser() user: AuthenticatedUser) {
    return this.orders.list(user.id, false);
  }

  @Get("orders/:id")
  @Header("Cache-Control", "private, no-store")
  status(@CurrentUser() user: AuthenticatedUser, @Param() params: OrderId) {
    return this.orders.get(user.id, params.id);
  }

  @Roles("admin")
  @Get("admin/orders/:id")
  @Header("Cache-Control", "private, no-store")
  inspect(@Param() params: OrderId) {
    return this.orders.get(null, params.id);
  }

  @Roles("admin")
  @Post("admin/orders/:id/confirm")
  @HttpCode(200)
  confirm(
    @CurrentUser() user: AuthenticatedUser,
    @Param() params: OrderId,
    @Body() body: ConfirmTransfer
  ) {
    return this.orders.confirm(user.id, params.id, body);
  }
}
