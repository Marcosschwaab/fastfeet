import { Controller, Logger } from '@nestjs/common'
import { EventPattern, Payload } from '@nestjs/microservices'
import { NotificationsService } from './notifications.service'
import { OrderStatus } from '@fastfeet/core'

interface OrderStatusChangeEvent {
  orderId: string
  recipientEmail: string
  newStatus: OrderStatus
}

@Controller()
export class NotificationsController {
  private readonly logger = new Logger(NotificationsController.name)

  constructor(private readonly notificationsService: NotificationsService) {}

  @EventPattern('order.status_changed')
  async handleOrderStatusChange(@Payload() data: OrderStatusChangeEvent) {
    this.logger.log(`Received order status change event: ${JSON.stringify(data)}`)

    await this.notificationsService.notifyOrderStatusChange(
      data.recipientEmail,
      data.orderId,
      data.newStatus,
    )
  }
}
