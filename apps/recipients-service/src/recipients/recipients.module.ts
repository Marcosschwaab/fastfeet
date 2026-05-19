import { Module } from '@nestjs/common'
import { RecipientsService } from './recipients.service'
import { RecipientsController } from './recipients.controller'
import { JwtModule } from '@nestjs/jwt'

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'fastfeet-secret',
      signOptions: { expiresIn: '24h' },
    }),
  ],
  controllers: [RecipientsController],
  providers: [RecipientsService],
  exports: [RecipientsService],
})
export class RecipientsModule {}
