import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common'
import { OrdersService } from './orders.service'
import { CreateOrderDto, UpdateOrderDto, UserRole } from '@fastfeet/core'
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard'
import { RolesGuard } from '../common/guards/roles.guard'
import { Roles } from '../common/decorators/roles.decorator'

@Controller('orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(createOrderDto)
  }

  @Get()
  findAll(@Query('lat') lat?: string, @Query('lon') lon?: string) {
    if (lat && lon) {
      return this.ordersService.findNearby(parseFloat(lat), parseFloat(lon))
    }
    return this.ordersService.findAll()
  }

  @Get('nearby')
  findNearby(@Query('lat') lat: string, @Query('lon') lon: string) {
    return this.ordersService.findNearby(parseFloat(lat), parseFloat(lon))
  }

  @Get('delivery-person/:deliveryPersonId')
  findByDeliveryPerson(@Param('deliveryPersonId') deliveryPersonId: string) {
    return this.ordersService.findByDeliveryPerson(deliveryPersonId)
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id)
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  update(@Param('id') id: string, @Body() updateOrderDto: UpdateOrderDto) {
    return this.ordersService.update(id, updateOrderDto)
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.ordersService.remove(id)
  }

  @Patch(':id/waiting')
  @Roles(UserRole.ADMIN)
  markAsWaiting(@Param('id') id: string) {
    return this.ordersService.markAsWaiting(id)
  }

  @Patch(':id/pickup')
  pickUp(@Param('id') id: string, @Query('deliveryPersonId') deliveryPersonId: string) {
    return this.ordersService.pickUp(id, deliveryPersonId)
  }

  @Patch(':id/delivered')
  markAsDelivered(
    @Param('id') id: string,
    @Query('deliveryPersonId') deliveryPersonId: string,
    @Body('deliveryPhotoUrl') deliveryPhotoUrl: string,
  ) {
    return this.ordersService.markAsDelivered(id, deliveryPersonId, deliveryPhotoUrl)
  }

  @Patch(':id/returned')
  @Roles(UserRole.ADMIN)
  markAsReturned(@Param('id') id: string) {
    return this.ordersService.markAsReturned(id)
  }
}
