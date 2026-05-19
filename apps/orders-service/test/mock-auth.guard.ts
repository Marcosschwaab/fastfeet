import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common'

@Injectable()
export class MockAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest()
    request.user = { sub: 'test-user', cpf: '12345678900', role: 'admin' }
    return true
  }
}
