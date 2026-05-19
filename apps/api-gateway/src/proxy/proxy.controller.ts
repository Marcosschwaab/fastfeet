import {
  Controller,
  All,
  Req,
  Res,
  Body,
  Logger,
} from '@nestjs/common'
import { Request, Response } from 'express'
import { ProxyService } from './proxy.service'

@Controller()
export class ProxyController {
  private readonly logger = new Logger(ProxyController.name)

  constructor(private readonly proxyService: ProxyService) {}

  @All('users/*')
  async proxyUsers(@Req() req: Request, @Res() res: Response, @Body() body: unknown) {
    try {
      const data = await this.proxyService.proxyRequest(
        'users',
        req.path,
        req.method,
        body,
        req.headers as Record<string, string>,
      )
      return res.json(data)
    } catch (error: any) {
      this.logger.error(`Error proxying to users service: ${error.message}`)
      return res.status(error.response?.status || 500).json(error.response?.data || { message: 'Internal server error' })
    }
  }

  @All('orders/*')
  async proxyOrders(@Req() req: Request, @Res() res: Response, @Body() body: unknown) {
    try {
      const data = await this.proxyService.proxyRequest(
        'orders',
        req.path,
        req.method,
        body,
        req.headers as Record<string, string>,
      )
      return res.json(data)
    } catch (error: any) {
      this.logger.error(`Error proxying to orders service: ${error.message}`)
      return res.status(error.response?.status || 500).json(error.response?.data || { message: 'Internal server error' })
    }
  }

  @All('recipients/*')
  async proxyRecipients(@Req() req: Request, @Res() res: Response, @Body() body: unknown) {
    try {
      const data = await this.proxyService.proxyRequest(
        'recipients',
        req.path,
        req.method,
        body,
        req.headers as Record<string, string>,
      )
      return res.json(data)
    } catch (error: any) {
      this.logger.error(`Error proxying to recipients service: ${error.message}`)
      return res.status(error.response?.status || 500).json(error.response?.data || { message: 'Internal server error' })
    }
  }
}
