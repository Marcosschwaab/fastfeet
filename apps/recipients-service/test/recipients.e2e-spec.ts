import { Test, TestingModule } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../src/app.module'
import { RecipientsService } from '../src/recipients/recipients.service'
import { JwtAuthGuard } from '../src/common/guards/jwt-auth.guard'
import { RolesGuard } from '../src/common/guards/roles.guard'
import { MockAuthGuard } from './mock-auth.guard'

describe('Recipients (e2e)', () => {
  let app: INestApplication
  let recipientId: string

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

    const recipientsService = app.get(RecipientsService)
    const recipient = await recipientsService.create({
      name: 'John Doe',
      street: 'Main Street',
      number: '123',
      neighborhood: 'Downtown',
      city: 'São Paulo',
      state: 'SP',
      zipCode: '01000-000',
      latitude: -23.5505,
      longitude: -46.6333,
    })

    recipientId = recipient.id
  })

  afterAll(async () => {
    await app.close()
  })

  describe('POST /recipients', () => {
    it('should create a new recipient', () => {
      return request(app.getHttpServer())
        .post('/recipients')
        .send({
          name: 'Jane Doe',
          street: 'Oak Avenue',
          number: '456',
          neighborhood: 'Uptown',
          city: 'Rio de Janeiro',
          state: 'RJ',
          zipCode: '20000-000',
          latitude: -22.9068,
          longitude: -43.1729,
        })
        .expect(201)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('id')
          expect(res.body).toHaveProperty('name', 'Jane Doe')
        })
    })
  })

  describe('GET /recipients', () => {
    it('should return all recipients', () => {
      return request(app.getHttpServer())
        .get('/recipients')
        .expect(200)
        .expect((res: any) => {
          expect(Array.isArray(res.body)).toBe(true)
          expect(res.body.length).toBeGreaterThanOrEqual(1)
        })
    })
  })

  describe('GET /recipients/:id', () => {
    it('should return a recipient by id', () => {
      return request(app.getHttpServer())
        .get(`/recipients/${recipientId}`)
        .expect(200)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('id', recipientId)
          expect(res.body).toHaveProperty('name', 'John Doe')
        })
    })

    it('should return 404 for non-existent recipient', () => {
      return request(app.getHttpServer())
        .get('/recipients/non-existent-id')
        .expect(404)
    })
  })

  describe('PATCH /recipients/:id', () => {
    it('should update a recipient', () => {
      return request(app.getHttpServer())
        .patch(`/recipients/${recipientId}`)
        .send({ name: 'Updated Name' })
        .expect(200)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('name', 'Updated Name')
        })
    })
  })

  describe('DELETE /recipients/:id', () => {
    it('should delete a recipient', async () => {
      const recipientsService = app.get(RecipientsService)
      const newRecipient = await recipientsService.create({
        name: 'To Delete',
        street: 'Delete Street',
        number: '999',
        neighborhood: 'Delete',
        city: 'Delete',
        state: 'SP',
        zipCode: '00000-000',
        latitude: 0,
        longitude: 0,
      })

      return request(app.getHttpServer())
        .delete(`/recipients/${newRecipient.id}`)
        .expect(200)
    })
  })
})
