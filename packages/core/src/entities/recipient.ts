export interface Recipient {
  id: string
  name: string
  street: string
  number: string
  complement?: string
  neighborhood: string
  city: string
  state: string
  zipCode: string
  latitude: number
  longitude: number
  createdAt: Date
  updatedAt: Date
}
