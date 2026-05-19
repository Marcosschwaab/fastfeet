export enum UserRole {
  ADMIN = 'admin',
  DELIVERY = 'delivery',
}

export enum OrderStatus {
  WAITING = 'waiting',
  PICKED_UP = 'picked_up',
  DELIVERED = 'delivered',
  RETURNED = 'returned',
}

export interface Coordinate {
  latitude: number
  longitude: number
}
