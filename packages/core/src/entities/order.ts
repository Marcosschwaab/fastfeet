export interface Order {
  id: string
  recipientId: string
  deliveryPersonId?: string
  title: string
  status: string
  latitude: number
  longitude: number
  deliveryPhotoUrl?: string
  deliveredAt?: Date
  returnedAt?: Date
  pickedUpAt?: Date
  createdAt: Date
  updatedAt: Date
}
