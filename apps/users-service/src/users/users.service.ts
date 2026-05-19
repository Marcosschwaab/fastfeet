import { Injectable, NotFoundException, ConflictException } from '@nestjs/common'
import { v4 as uuidv4 } from 'uuid'
import { hashPassword } from '@fastfeet/auth'
import { User, CreateUserDto, UpdateUserDto, ChangePasswordDto, UserRole } from '@fastfeet/core'

@Injectable()
export class UsersService {
  private users: Map<string, User> = new Map()

  async create(createUserDto: CreateUserDto): Promise<Omit<User, 'password'>> {
    const existingUser = Array.from(this.users.values()).find(
      (u) => u.cpf === createUserDto.cpf,
    )

    if (existingUser) {
      throw new ConflictException('User with this CPF already exists')
    }

    const hashedPassword = await hashPassword(createUserDto.password)

    const user: User = {
      id: uuidv4(),
      name: createUserDto.name,
      cpf: createUserDto.cpf,
      password: hashedPassword,
      role: createUserDto.role,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    this.users.set(user.id, user)

    const { password: _, ...result } = user
    return result
  }

  async findAll(): Promise<Omit<User, 'password'>[]> {
    return Array.from(this.users.values()).map(({ password: _, ...user }) => user)
  }

  async findOne(id: string): Promise<Omit<User, 'password'>> {
    const user = this.users.get(id)

    if (!user) {
      throw new NotFoundException('User not found')
    }

    const { password: _, ...result } = user
    return result
  }

  async findByCpf(cpf: string): Promise<User | null> {
    return Array.from(this.users.values()).find((u) => u.cpf === cpf) || null
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<Omit<User, 'password'>> {
    const user = this.users.get(id)

    if (!user) {
      throw new NotFoundException('User not found')
    }

    if (updateUserDto.password) {
      user.password = await hashPassword(updateUserDto.password)
    }

    Object.assign(user, updateUserDto, { updatedAt: new Date() })
    this.users.set(id, user)

    const { password: _, ...result } = user
    return result
  }

  async remove(id: string): Promise<void> {
    if (!this.users.has(id)) {
      throw new NotFoundException('User not found')
    }

    this.users.delete(id)
  }

  async changePassword(changePasswordDto: ChangePasswordDto): Promise<void> {
    const user = this.users.get(changePasswordDto.userId)

    if (!user) {
      throw new NotFoundException('User not found')
    }

    user.password = await hashPassword(changePasswordDto.newPassword)
    user.updatedAt = new Date()
    this.users.set(user.id, user)
  }

  async updateLocation(id: string, latitude: number, longitude: number): Promise<void> {
    const user = this.users.get(id)

    if (!user) {
      throw new NotFoundException('User not found')
    }

    if (user.role !== UserRole.DELIVERY) {
      throw new NotFoundException('Only delivery users can update location')
    }

    ;(user as any).currentLatitude = latitude
    ;(user as any).currentLongitude = longitude
    user.updatedAt = new Date()
    this.users.set(id, user)
  }
}
