import { Test, TestingModule } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../src/app.module'
import { OrdersService } from '../src/orders/orders.service'
import { OrderStatus } from '../../../packages/core/src'
import { JwtAuthGuard } from '../src/common/guards/jwt-auth.guard'
import { RolesGuard } from '../src/common/guards/roles.guard'
import { MockAuthGuard } from './mock-auth.guard'

describe('Orders (e2e)', () => {
  let app: INestApplication
  let deliveryId: string
  let orderId: string

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideGuard(JwtAuthGuard)
      .useClass(MockAuthGuard)
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile()

    app = moduleFixture.createNestApplication()
    await app.init()

    deliveryId = 'delivery-person-1'

    const ordersService = app.get(OrdersService)
    const order = await ordersService.create({
      recipientId: 'recipient-1',
      title: 'Test Order',
      latitude: -23.5505,
      longitude: -46.6333,
    })

    orderId = order.id
  })

  afterAll(async () => {
    await app.close()
  })

  describe('POST /orders', () => {
    it('should create a new order', () => {
      return request(app.getHttpServer())
        .post('/orders')
        .send({
          recipientId: 'recipient-2',
          title: 'New Order',
          latitude: -23.5605,
          longitude: -46.6433,
        })
        .expect(201)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('id')
          expect(res.body).toHaveProperty('title', 'New Order')
          expect(res.body).toHaveProperty('status', OrderStatus.WAITING)
        })
    })
  })

  describe('GET /orders', () => {
    it('should return all orders', () => {
      return request(app.getHttpServer())
        .get('/orders')
        .expect(200)
        .expect((res: any) => {
          expect(Array.isArray(res.body)).toBe(true)
          expect(res.body.length).toBeGreaterThanOrEqual(1)
        })
    })
  })

  describe('GET /orders/:id', () => {
    it('should return an order by id', () => {
      return request(app.getHttpServer())
        .get(`/orders/${orderId}`)
        .expect(200)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('id', orderId)
        })
    })

    it('should return 404 for non-existent order', () => {
      return request(app.getHttpServer())
        .get('/orders/non-existent-id')
        .expect(404)
    })
  })

  describe('PATCH /orders/:id/waiting', () => {
    it('should mark order as waiting', () => {
      return request(app.getHttpServer())
        .patch(`/orders/${orderId}/waiting`)
        .expect(200)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('status', OrderStatus.WAITING)
        })
    })
  })

  describe('PATCH /orders/:id/pickup', () => {
    it('should allow delivery person to pick up order', () => {
      return request(app.getHttpServer())
        .patch(`/orders/${orderId}/pickup?deliveryPersonId=${deliveryId}`)
        .expect(200)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('status', OrderStatus.PICKED_UP)
          expect(res.body).toHaveProperty('deliveryPersonId', deliveryId)
        })
    })

    it('should return 400 if order is not waiting', () => {
      return request(app.getHttpServer())
        .patch(`/orders/${orderId}/pickup?deliveryPersonId=${deliveryId}`)
        .expect(400)
    })
  })

  describe('PATCH /orders/:id/delivered', () => {
    it('should mark order as delivered with photo', () => {
      return request(app.getHttpServer())
        .patch(`/orders/${orderId}/delivered?deliveryPersonId=${deliveryId}`)
        .send({ deliveryPhotoUrl: 'https://example.com/photo.jpg' })
        .expect(200)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('status', OrderStatus.DELIVERED)
          expect(res.body).toHaveProperty('deliveryPhotoUrl', 'https://example.com/photo.jpg')
        })
    })

    it('should return 400 without delivery photo', async () => {
      const ordersService = app.get(OrdersService)
      const newOrder = await ordersService.create({
        recipientId: 'recipient-3',
        title: 'Photo Test Order',
        latitude: -23.5505,
        longitude: -46.6333,
      })

      await ordersService.pickUp(newOrder.id, deliveryId)

      return request(app.getHttpServer())
        .patch(`/orders/${newOrder.id}/delivered?deliveryPersonId=${deliveryId}`)
        .send({})
        .expect(400)
    })

    it('should return 403 if different delivery person tries to deliver', async () => {
      const ordersService = app.get(OrdersService)
      const newOrder = await ordersService.create({
        recipientId: 'recipient-4',
        title: 'Wrong Delivery Order',
        latitude: -23.5505,
        longitude: -46.6333,
      })

      await ordersService.pickUp(newOrder.id, deliveryId)

      return request(app.getHttpServer())
        .patch(`/orders/${newOrder.id}/delivered?deliveryPersonId=wrong-id`)
        .send({ deliveryPhotoUrl: 'https://example.com/photo.jpg' })
        .expect(403)
    })
  })

  describe('PATCH /orders/:id/returned', () => {
    it('should mark order as returned', async () => {
      const ordersService = app.get(OrdersService)
      const newOrder = await ordersService.create({
        recipientId: 'recipient-5',
        title: 'Return Test Order',
        latitude: -23.5505,
        longitude: -46.6333,
      })

      await ordersService.pickUp(newOrder.id, deliveryId)

      return request(app.getHttpServer())
        .patch(`/orders/${newOrder.id}/returned`)
        .expect(200)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('status', OrderStatus.RETURNED)
        })
    })
  })

  describe('GET /orders/nearby', () => {
    it('should return orders near the given location', () => {
      return request(app.getHttpServer())
        .get('/orders/nearby?lat=-23.5505&lon=-46.6333')
        .expect(200)
        .expect((res: any) => {
          expect(Array.isArray(res.body)).toBe(true)
        })
    })
  })

  describe('DELETE /orders/:id', () => {
    it('should delete an order', async () => {
      const ordersService = app.get(OrdersService)
      const newOrder = await ordersService.create({
        recipientId: 'recipient-6',
        title: 'Delete Test Order',
        latitude: -23.5505,
        longitude: -46.6333,
      })

      return request(app.getHttpServer())
        .delete(`/orders/${newOrder.id}`)
        .expect(200)
    })
  })
})
