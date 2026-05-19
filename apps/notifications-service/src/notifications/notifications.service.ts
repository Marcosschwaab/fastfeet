import { Injectable, Logger } from '@nestjs/common'
import { OrderStatus } from '@fastfeet/core'

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name)

  async notifyOrderStatusChange(
    recipientEmail: string,
    orderId: string,
    newStatus: OrderStatus,
  ): Promise<void> {
    const statusMessages: Record<OrderStatus, string> = {
      [OrderStatus.WAITING]: 'Your order is now available for pickup',
      [OrderStatus.PICKED_UP]: 'Your order has been picked up for delivery',
      [OrderStatus.DELIVERED]: 'Your order has been delivered successfully',
      [OrderStatus.RETURNED]: 'Your order has been returned',
    }

    const message = `Order ${orderId}: ${statusMessages[newStatus]}`

    this.logger.log(`Sending notification to ${recipientEmail}: ${message}`)

    await this.sendEmail(recipientEmail, `Order ${orderId} Status Update`, message)
    await this.sendSms(recipientEmail, message)
  }

  private async sendEmail(to: string, subject: string, body: string): Promise<void> {
    this.logger.log(`Email sent to ${to} - Subject: ${subject}`)
  }

  private async sendSms(to: string, message: string): Promise<void> {
    this.logger.log(`SMS sent to ${to}: ${message}`)
  }
}
