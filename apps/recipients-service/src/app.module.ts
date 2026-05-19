import { Module } from '@nestjs/common'
import { RecipientsModule } from './recipients/recipients.module'

@Module({
  imports: [RecipientsModule],
})
export class AppModule {}
