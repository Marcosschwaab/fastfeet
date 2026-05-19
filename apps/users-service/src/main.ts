import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import { ValidationPipe } from '@nestjs/common'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }))
  app.enableCors()
  app.setGlobalPrefix('api')

  const port = process.env.USERS_SERVICE_PORT || 3001
  await app.listen(port)
  console.log(`Users Service running on port ${port}`)
}
bootstrap()
