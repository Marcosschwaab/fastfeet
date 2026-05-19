import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  app.enableCors()

  const port = process.env.ORDERS_SERVICE_PORT || 3002
  await app.listen(port)
  console.log(`Orders Service running on port ${port}`)
}
bootstrap()
