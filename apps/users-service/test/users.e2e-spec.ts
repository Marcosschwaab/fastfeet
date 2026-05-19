import { Test, TestingModule } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import request from 'supertest'
import { AppModule } from '../src/app.module'
import { UsersService } from '../src/users/users.service'
import { hashPassword } from '../../../packages/auth/src'

describe('Users (e2e)', () => {
  let app: INestApplication
  let adminToken: string
  let adminId: string

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile()

    app = moduleFixture.createNestApplication()
    await app.init()

    const usersService = app.get(UsersService)
    await hashPassword('admin123')
    const admin = await usersService.create({
      name: 'Admin User',
      cpf: '12345678900',
      password: 'admin123',
      role: 'admin',
    })
    adminId = admin.id

    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ cpf: '12345678900', password: 'admin123' })

    adminToken = loginResponse.body.accessToken
  })

  afterAll(async () => {
    await app.close()
  })

  describe('POST /api/users', () => {
    it('should create a new user when admin', () => {
      return request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Delivery Person',
          cpf: '11122233344',
          password: 'delivery123',
          role: 'delivery',
        })
        .expect(201)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('id')
          expect(res.body).toHaveProperty('name', 'Delivery Person')
          expect(res.body).toHaveProperty('cpf', '11122233344')
          expect(res.body).toHaveProperty('role', 'delivery')
          expect(res.body).not.toHaveProperty('password')
        })
    })

    it('should return 409 when CPF already exists', () => {
      return request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Duplicate User',
          cpf: '11122233344',
          password: 'test123',
          role: 'delivery',
        })
        .expect(409)
    })

    it('should return 403 when not admin', async () => {
      const deliveryLogin = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ cpf: '11122233344', password: 'delivery123' })

      const deliveryToken = deliveryLogin.body.accessToken

      return request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${deliveryToken}`)
        .send({
          name: 'Another User',
          cpf: '55566677788',
          password: 'test123',
          role: 'delivery',
        })
        .expect(403)
    })

    it('should return 401 without token', () => {
      return request(app.getHttpServer())
        .post('/users')
        .send({
          name: 'Test User',
          cpf: '99988877766',
          password: 'test123',
          role: 'delivery',
        })
        .expect(401)
    })
  })

  describe('GET /api/users', () => {
    it('should return all users when admin', () => {
      return request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200)
        .expect((res: any) => {
          expect(Array.isArray(res.body)).toBe(true)
          expect(res.body.length).toBeGreaterThanOrEqual(2)
        })
    })
  })

  describe('GET /api/users/:id', () => {
    it('should return a user by id when admin', () => {
      return request(app.getHttpServer())
        .get(`/users/${adminId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('id', adminId)
          expect(res.body).toHaveProperty('name', 'Admin User')
        })
    })

    it('should return 404 for non-existent user', () => {
      return request(app.getHttpServer())
        .get('/users/non-existent-id')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404)
    })
  })

  describe('PATCH /api/users/:id', () => {
    it('should update a user when admin', () => {
      return request(app.getHttpServer())
        .patch(`/users/${adminId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Updated Admin' })
        .expect(200)
        .expect((res: any) => {
          expect(res.body).toHaveProperty('name', 'Updated Admin')
        })
    })
  })

  describe('POST /api/users/:id/change-password', () => {
    it('should change password when admin', () => {
      return request(app.getHttpServer())
        .post(`/users/${adminId}/change-password`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ newPassword: 'newpassword123' })
        .expect(201)
    })

    it('should return 403 when not admin', async () => {
      const deliveryLogin = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ cpf: '11122233344', password: 'delivery123' })

      const deliveryToken = deliveryLogin.body.accessToken

      return request(app.getHttpServer())
        .post(`/users/${adminId}/change-password`)
        .set('Authorization', `Bearer ${deliveryToken}`)
        .send({ newPassword: 'hacked123' })
        .expect(403)
    })
  })

  describe('DELETE /api/users/:id', () => {
    it('should delete a user when admin', async () => {
      const createResponse = await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'To Delete',
          cpf: '99900011122',
          password: 'delete123',
          role: 'delivery',
        })

      const userId = createResponse.body.id

      return request(app.getHttpServer())
        .delete(`/users/${userId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200)
    })
  })
})
