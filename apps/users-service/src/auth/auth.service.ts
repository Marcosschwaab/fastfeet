import { Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { comparePassword } from '@fastfeet/auth'
import { UsersService } from '../users/users.service'
import { User } from '@fastfeet/core'

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(cpf: string, password: string): Promise<User> {
    const user = await this.usersService.findByCpf(cpf)

    if (!user) {
      throw new UnauthorizedException('Invalid credentials')
    }

    const isPasswordValid = await comparePassword(password, user.password)

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials')
    }

    return user
  }

  async login(cpf: string, password: string): Promise<{ accessToken: string; user: Omit<User, 'password'> }> {
    const user = await this.validateUser(cpf, password)

    const payload = { sub: user.id, cpf: user.cpf, role: user.role }

    return {
      accessToken: this.jwtService.sign(payload),
      user: {
        id: user.id,
        name: user.name,
        cpf: user.cpf,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    }
  }
}
