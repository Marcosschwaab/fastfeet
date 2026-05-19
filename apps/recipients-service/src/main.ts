import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  app.enableCors()

  const port = process.env.RECIPIENTS_SERVICE_PORT || 3003
  await app.listen(port)
  console.log(`Recipients Service running on port ${port}`)
}
bootstrap()
