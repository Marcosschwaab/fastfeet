import { Injectable, Logger } from '@nestjs/common'
import { HttpService } from '@nestjs/axios'
import { firstValueFrom } from 'rxjs'

@Injectable()
export class ProxyService {
  private readonly logger = new Logger(ProxyService.name)

  private readonly services = {
    users: process.env.USERS_SERVICE_URL || 'http://localhost:3001',
    orders: process.env.ORDERS_SERVICE_URL || 'http://localhost:3002',
    recipients: process.env.RECIPIENTS_SERVICE_URL || 'http://localhost:3003',
  }

  constructor(private readonly httpService: HttpService) {}

  async proxyRequest(
    service: string,
    path: string,
    method: string,
    body?: unknown,
    headers?: Record<string, string>,
  ) {
    const baseUrl = this.services[service as keyof typeof this.services]

    if (!baseUrl) {
      throw new Error(`Service ${service} not found`)
    }

    const url = `${baseUrl}/api${path}`

    this.logger.log(`Proxying ${method} ${url}`)

    const response = await firstValueFrom(
      this.httpService.request({
        method,
        url,
        data: body,
        headers: {
          ...headers,
          'Content-Type': 'application/json',
        },
      }),
    )

    return response.data
  }
}
