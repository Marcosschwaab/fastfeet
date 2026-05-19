export interface CreateOrderDto {
  recipientId: string
  title: string
  latitude: number
  longitude: number
}

export interface UpdateOrderDto {
  title?: string
  recipientId?: string
  latitude?: number
  longitude?: number
}

export interface CreateRecipientDto {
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
}

export interface UpdateRecipientDto {
  name?: string
  street?: string
  number?: string
  complement?: string
  neighborhood?: string
  city?: string
  state?: string
  zipCode?: string
  latitude?: number
  longitude?: number
}

export interface CreateUserDto {
  name: string
  cpf: string
  password: string
  role: string
}

export interface UpdateUserDto {
  name?: string
  password?: string
  role?: string
}

export interface ChangePasswordDto {
  userId: string
  newPassword: string
}

export interface LoginDto {
  cpf: string
  password: string
}
