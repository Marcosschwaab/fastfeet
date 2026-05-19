export interface User {
  id: string
  name: string
  cpf: string
  password: string
  role: string
  createdAt: Date
  updatedAt: Date
}

export interface DeliveryPerson extends User {
  role: 'delivery'
  currentLatitude?: number
  currentLongitude?: number
}

export interface Admin extends User {
  role: 'admin'
}
