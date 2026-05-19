import { Injectable, NotFoundException } from '@nestjs/common'
import { v4 as uuidv4 } from 'uuid'
import { Recipient, CreateRecipientDto, UpdateRecipientDto } from '@fastfeet/core'

@Injectable()
export class RecipientsService {
  private recipients: Map<string, Recipient> = new Map()

  async create(createRecipientDto: CreateRecipientDto): Promise<Recipient> {
    const recipient: Recipient = {
      id: uuidv4(),
      name: createRecipientDto.name,
      street: createRecipientDto.street,
      number: createRecipientDto.number,
      complement: createRecipientDto.complement,
      neighborhood: createRecipientDto.neighborhood,
      city: createRecipientDto.city,
      state: createRecipientDto.state,
      zipCode: createRecipientDto.zipCode,
      latitude: createRecipientDto.latitude,
      longitude: createRecipientDto.longitude,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    this.recipients.set(recipient.id, recipient)
    return recipient
  }

  async findAll(): Promise<Recipient[]> {
    return Array.from(this.recipients.values())
  }

  async findOne(id: string): Promise<Recipient> {
    const recipient = this.recipients.get(id)

    if (!recipient) {
      throw new NotFoundException('Recipient not found')
    }

    return recipient
  }

  async update(id: string, updateRecipientDto: UpdateRecipientDto): Promise<Recipient> {
    const recipient = this.recipients.get(id)

    if (!recipient) {
      throw new NotFoundException('Recipient not found')
    }

    Object.assign(recipient, updateRecipientDto, { updatedAt: new Date() })
    this.recipients.set(id, recipient)
    return recipient
  }

  async remove(id: string): Promise<void> {
    if (!this.recipients.has(id)) {
      throw new NotFoundException('Recipient not found')
    }

    this.recipients.delete(id)
  }
}
