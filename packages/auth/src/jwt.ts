import jwt, { SignOptions } from 'jsonwebtoken'

export interface JwtPayload {
  sub: string
  cpf: string
  role: string
}

const DEFAULT_SECRET = process.env.JWT_SECRET || 'fastfeet-secret'
const DEFAULT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h'

export function generateToken(payload: JwtPayload, secret = DEFAULT_SECRET, expiresIn = DEFAULT_EXPIRES_IN): string {
  return jwt.sign(payload, secret, { expiresIn: expiresIn as any })
}

export function verifyToken(token: string, secret = DEFAULT_SECRET): JwtPayload {
  return jwt.verify(token, secret) as JwtPayload
}
