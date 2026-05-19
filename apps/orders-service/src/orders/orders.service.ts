import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common'
import { v4 as uuidv4 } from 'uuid'
import {
  Order,
  OrderStatus,
  CreateOrderDto,
  UpdateOrderDto,
  UserRole,
} from '@fastfeet/core'

@Injectable()
export class OrdersService {
  private orders: Map<string, Order> = new Map()

  async create(createOrderDto: CreateOrderDto): Promise<Order> {
    const order: Order = {
      id: uuidv4(),
      recipientId: createOrderDto.recipientId,
      title: createOrderDto.title,
      status: OrderStatus.WAITING,
      latitude: createOrderDto.latitude,
      longitude: createOrderDto.longitude,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    this.orders.set(order.id, order)
    return order
  }

  async findAll(): Promise<Order[]> {
    return Array.from(this.orders.values())
  }

  async findOne(id: string): Promise<Order> {
    const order = this.orders.get(id)

    if (!order) {
      throw new NotFoundException('Order not found')
    }

    return order
  }

  async findNearby(latitude: number, longitude: number, maxDistanceKm = 10): Promise<Order[]> {
    const allOrders = Array.from(this.orders.values())

    return allOrders.filter((order) => {
      const distance = this.calculateDistance(latitude, longitude, order.latitude, order.longitude)
      return distance <= maxDistanceKm
    })
  }

  async findByDeliveryPerson(deliveryPersonId: string): Promise<Order[]> {
    return Array.from(this.orders.values()).filter(
      (order) => order.deliveryPersonId === deliveryPersonId,
    )
  }

  async update(id: string, updateOrderDto: UpdateOrderDto): Promise<Order> {
    const order = this.orders.get(id)

    if (!order) {
      throw new NotFoundException('Order not found')
    }

    Object.assign(order, updateOrderDto, { updatedAt: new Date() })
    this.orders.set(id, order)
    return order
  }

  async remove(id: string): Promise<void> {
    if (!this.orders.has(id)) {
      throw new NotFoundException('Order not found')
    }

    this.orders.delete(id)
  }

  async markAsWaiting(id: string): Promise<Order> {
    const order = this.orders.get(id)

    if (!order) {
      throw new NotFoundException('Order not found')
    }

    order.status = OrderStatus.WAITING
    order.deliveryPersonId = undefined
    order.pickedUpAt = undefined
    order.updatedAt = new Date()

    this.orders.set(id, order)
    return order
  }

  async pickUp(id: string, deliveryPersonId: string): Promise<Order> {
    const order = this.orders.get(id)

    if (!order) {
      throw new NotFoundException('Order not found')
    }

    if (order.status !== OrderStatus.WAITING) {
      throw new BadRequestException('Order is not available for pickup')
    }

    order.status = OrderStatus.PICKED_UP
    order.deliveryPersonId = deliveryPersonId
    order.pickedUpAt = new Date()
    order.updatedAt = new Date()

    this.orders.set(id, order)
    return order
  }

  async markAsDelivered(
    id: string,
    deliveryPersonId: string,
    deliveryPhotoUrl: string,
  ): Promise<Order> {
    const order = this.orders.get(id)

    if (!order) {
      throw new NotFoundException('Order not found')
    }

    if (order.deliveryPersonId !== deliveryPersonId) {
      throw new ForbiddenException('Only the delivery person who picked up this order can mark it as delivered')
    }

    if (order.status !== OrderStatus.PICKED_UP) {
      throw new BadRequestException('Order must be picked up before marking as delivered')
    }

    if (!deliveryPhotoUrl) {
      throw new BadRequestException('Delivery photo is required')
    }

    order.status = OrderStatus.DELIVERED
    order.deliveryPhotoUrl = deliveryPhotoUrl
    order.deliveredAt = new Date()
    order.updatedAt = new Date()

    this.orders.set(id, order)
    return order
  }

  async markAsReturned(id: string): Promise<Order> {
    const order = this.orders.get(id)

    if (!order) {
      throw new NotFoundException('Order not found')
    }

    if (order.status !== OrderStatus.PICKED_UP) {
      throw new BadRequestException('Order must be picked up before marking as returned')
    }

    order.status = OrderStatus.RETURNED
    order.returnedAt = new Date()
    order.updatedAt = new Date()

    this.orders.set(id, order)
    return order
  }

  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371
    const dLat = this.toRad(lat2 - lat1)
    const dLon = this.toRad(lon2 - lon1)
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }

  private toRad(value: number): number {
    return (value * Math.PI) / 180
  }
}
