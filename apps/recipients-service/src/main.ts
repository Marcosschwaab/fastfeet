import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import { ValidationPipe } from '@nestjs/common'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }))
  app.enableCors()
  app.setGlobalPrefix('api')

  const port = process.env.RECIPIENTS_SERVICE_PORT || 3003
  await app.listen(port)
  console.log(`Recipients Service running on port ${port}`)
}
bootstrap()
