# FastFeet - Delivery Management API

[English](#english) | [Português](#português)

---

<a name="english"></a>
# 🇺🇸 English

> A microservices-based delivery management API built with NestJS, TypeScript, DynamoDB, and RabbitMQ in a mono-repo architecture.

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Technologies](#technologies)
- [Project Structure](#project-structure)
- [Business Rules](#business-rules)
- [Order Status Flow](#order-status-flow)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [RabbitMQ Events](#rabbitmq-events)
- [Testing](#testing)
- [GitFlow Workflow](#gitflow-workflow)
- [Development Guide](#development-guide)
- [DDD Concepts Applied](#ddd-concepts-applied)
- [Troubleshooting](#troubleshooting)

---

## Overview

FastFeet is a fictional delivery company management system built as a learning project to practice:

- **DDD** (Domain-Driven Design)
- **Clean Architecture**
- **Domain Events**
- **RBAC** (Role-Based Access Control)
- **Microservices in a Mono-repo**
- **Unit and E2E Testing**
- **External Service Integration**

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      API Gateway (:3000)                     │
│                    Request Routing & Proxy                   │
└───────┬──────────────┬──────────────┬───────────────────────┘
        │              │              │
        ▼              ▼              ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────────┐
│ Users Service│ │ Orders Service│ │ Recipients Service│
│    (:3001)   │ │    (:3002)   │ │     (:3003)       │
│              │ │              │ │                   │
│ - Auth       │ │ - CRUD       │ │ - CRUD            │
│ - CRUD Users │ │ - Status Flow│ │ - Addresses       │
│ - RBAC       │ │ - Location   │ │ - Geolocation     │
└──────┬───────┘ └──────┬───────┘ └───────────────────┘
       │                │
       │                ▼
       │         ┌──────────────┐
       │         │  RabbitMQ    │
       │         │  (5672)      │
       │         │              │
       │         │ Events:      │
       │         │ order.status │
       │         │ _changed     │
       │         └──────┬───────┘
       │                │
       │                ▼
       │         ┌──────────────┐
       │         │ Notifications│
       │         │   Service    │
       │         │              │
       │         │ - Email      │
       │         │ - SMS        │
       └─────────┴──────────────┘
                 │
                 ▼
          ┌──────────────┐
          │   DynamoDB   │
          │   (:8000)    │
          └──────────────┘
```

## Technologies

| Category | Technology |
|----------|------------|
| **Runtime** | Node.js 20+ |
| **Framework** | NestJS 10 |
| **Language** | TypeScript 5 |
| **Database** | Amazon DynamoDB (Local) |
| **Message Broker** | RabbitMQ 3 |
| **Package Manager** | npm workspaces |
| **Testing** | Jest + Supertest |
| **Auth** | JWT + bcrypt |
| **Architecture** | Mono-repo with npm workspaces |

## Project Structure

```
fastfeet/
├── apps/                              # Applications (microservices)
│   ├── api-gateway/                   # API Gateway - Request routing
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── app.module.ts
│   │   │   └── proxy/                 # Proxy controllers and services
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── users-service/                 # User management & authentication
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── app.module.ts
│   │   │   ├── auth/                  # Authentication module
│   │   │   ├── users/                 # User CRUD module
│   │   │   └── common/                # Guards, decorators
│   │   ├── test/                      # E2E tests
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── orders-service/                # Order management
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── app.module.ts
│   │   │   ├── orders/                # Order CRUD & status flow
│   │   │   └── common/
│   │   ├── test/
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── recipients-service/            # Recipient management
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── app.module.ts
│   │   │   ├── recipients/            # Recipient CRUD
│   │   │   └── common/
│   │   ├── test/
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── notifications-service/         # Notification service (RabbitMQ consumer)
│       ├── src/
│       │   ├── main.ts
│       │   ├── app.module.ts
│       │   └── notifications/         # Event handlers
│       ├── package.json
│       └── tsconfig.json
├── packages/                          # Shared packages
│   ├── core/                          # Domain entities, DTOs, enums
│   │   ├── src/
│   │   │   ├── entities/              # User, Order, Recipient
│   │   │   ├── enums.ts               # UserRole, OrderStatus
│   │   │   ├── dtos.ts                # Data Transfer Objects
│   │   │   ├── domain-events.ts       # Domain event interfaces
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   ├── auth/                          # Authentication utilities
│   │   ├── src/
│   │   │   ├── password.ts            # bcrypt helpers
│   │   │   ├── jwt.ts                 # JWT helpers
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── database/                      # Database utilities
│       ├── src/
│       │   ├── client.ts              # DynamoDB client
│       │   └── index.ts
│       ├── package.json
│       └── tsconfig.json
├── scripts/                           # Utility scripts
│   ├── create-issues.sh               # Create GitHub issues
│   └── init-dynamodb.sh               # Initialize DynamoDB tables
├── docker-compose.yml                 # Infrastructure services
├── package.json                       # Root workspace config
├── tsconfig.json                      # Root TypeScript config
├── .env.example                       # Environment variables template
└── .gitignore
```

## Business Rules

### User Roles

| Role | Description |
|------|-------------|
| **admin** | Full access to all CRUD operations, can change any user's password |
| **delivery** | Can pick up orders, mark as delivered, view nearby orders, view own deliveries |

### Authorization Rules

1. **Only admins** can perform CRUD operations on:
   - Orders
   - Delivery persons
   - Recipients

2. **Delivery photo is mandatory** when marking an order as delivered

3. **Only the delivery person who picked up** the order can mark it as delivered

4. **Only admins** can change a user's password

5. **Delivery persons cannot** view other delivery persons' orders

6. **Login** is performed with CPF and password

### Order Status Rules

| Transition | Who | Requirements |
|------------|-----|-------------|
| `WAITING → PICKED_UP` | Delivery | Order must be in WAITING status |
| `PICKED_UP → DELIVERED` | Delivery | Must be the same delivery person, photo required |
| `PICKED_UP → RETURNED` | Admin | Order must be in PICKED_UP status |
| Any → `WAITING` | Admin | Resets delivery assignment |

## Order Status Flow

```
                    ┌─────────┐
                    │ WAITING │ ← Admin can reset to this
                    └────┬────┘
                         │
                    (pick up)
                         │
                         ▼
                    ┌───────────┐
                    │ PICKED_UP │
                    └─────┬─────┘
                          │
               ┌──────────┴──────────┐
               │                     │
        (deliver)              (return)
               │                     │
               ▼                     ▼
        ┌───────────┐         ┌──────────┐
        │ DELIVERED │         │ RETURNED │
        └───────────┘         └──────────┘
```

## Getting Started

### Prerequisites

| Tool | Version |
|------|---------|
| Node.js | >= 20.0.0 |
| npm | >= 10.0.0 |
| Docker | >= 24.0.0 |
| Docker Compose | >= 2.20.0 |

### Installation

```bash
# 1. Clone the repository
git clone <repository-url>
cd fastfeet

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env

# 4. Start infrastructure (DynamoDB + RabbitMQ)
npm run docker:up

# 5. Initialize DynamoDB tables
chmod +x scripts/init-dynamodb.sh
./scripts/init-dynamodb.sh

# 6. Verify services are running
docker-compose ps
```

### Running the Services

```bash
# Run all services in development mode
npm run dev

# Or run individual services
cd apps/users-service && npm run dev        # Port 3001
cd apps/orders-service && npm run dev       # Port 3002
cd apps/recipients-service && npm run dev   # Port 3003
cd apps/notifications-service && npm run dev # RabbitMQ consumer
cd apps/api-gateway && npm run dev          # Port 3000
```

### Docker Infrastructure

```bash
# Start all infrastructure services
npm run docker:up

# View logs
npm run docker:logs

# Stop all services
npm run docker:down

# Access DynamoDB Admin UI
open http://localhost:8001

# Access RabbitMQ Management UI
open http://localhost:15672
# Username: fastfeet
# Password: fastfeet123
```

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `JWT_SECRET` | `fastfeet-secret-key-change-in-production` | JWT signing secret |
| `JWT_EXPIRES_IN` | `24h` | JWT token expiration |
| `AWS_ACCESS_KEY_ID` | `fake-access-key` | AWS access key (local) |
| `AWS_SECRET_ACCESS_KEY` | `fake-secret-key` | AWS secret key (local) |
| `AWS_REGION` | `us-east-1` | AWS region |
| `DYNAMODB_ENDPOINT` | `http://localhost:8000` | DynamoDB endpoint |
| `RABBITMQ_URL` | `amqp://fastfeet:fastfeet123@localhost:5672` | RabbitMQ connection URL |
| `API_GATEWAY_PORT` | `3000` | API Gateway port |
| `USERS_SERVICE_PORT` | `3001` | Users service port |
| `ORDERS_SERVICE_PORT` | `3002` | Orders service port |
| `RECIPIENTS_SERVICE_PORT` | `3003` | Recipients service port |

## API Documentation

### Authentication

#### Login

```http
POST /auth/login
Content-Type: application/json

{
  "cpf": "12345678900",
  "password": "admin123"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "name": "Admin User",
    "cpf": "12345678900",
    "role": "admin",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### Users (Admin Only)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/users` | Create a new user |
| `GET` | `/users` | List all users |
| `GET` | `/users/:id` | Get user by ID |
| `PATCH` | `/users/:id` | Update user |
| `DELETE` | `/users/:id` | Delete user |
| `POST` | `/users/:id/change-password` | Change user password |

**Create User:**
```http
POST /users
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Delivery",
  "cpf": "11122233344",
  "password": "delivery123",
  "role": "delivery"
}
```

### Orders

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/orders` | Create order | Admin |
| `GET` | `/orders` | List all orders | Any |
| `GET` | `/orders/nearby?lat=X&lon=Y` | List nearby orders | Any |
| `GET` | `/orders/:id` | Get order by ID | Any |
| `PATCH` | `/orders/:id` | Update order | Admin |
| `DELETE` | `/orders/:id` | Delete order | Admin |
| `PATCH` | `/orders/:id/waiting` | Mark as waiting | Admin |
| `PATCH` | `/orders/:id/pickup?deliveryPersonId=X` | Pick up order | Any |
| `PATCH` | `/orders/:id/delivered` | Mark as delivered | Any |
| `PATCH` | `/orders/:id/returned` | Mark as returned | Admin |

**Create Order:**
```http
POST /orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "recipientId": "recipient-uuid",
  "title": "Package to São Paulo",
  "latitude": -23.5505,
  "longitude": -46.6333
}
```

**Mark as Delivered:**
```http
PATCH /orders/:id/delivered?deliveryPersonId=delivery-uuid
Authorization: Bearer <token>
Content-Type: application/json

{
  "deliveryPhotoUrl": "https://example.com/photo.jpg"
}
```

### Recipients (Admin Only)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/recipients` | Create recipient |
| `GET` | `/recipients` | List all recipients |
| `GET` | `/recipients/:id` | Get recipient by ID |
| `PATCH` | `/recipients/:id` | Update recipient |
| `DELETE` | `/recipients/:id` | Delete recipient |

**Create Recipient:**
```http
POST /recipients
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Jane Doe",
  "street": "Main Street",
  "number": "123",
  "complement": "Apt 4B",
  "neighborhood": "Downtown",
  "city": "São Paulo",
  "state": "SP",
  "zipCode": "01000-000",
  "latitude": -23.5505,
  "longitude": -46.6333
}
```

## RabbitMQ Events

### Published Events

| Event | Queue | Payload |
|-------|-------|---------|
| `order.status_changed` | `notifications_queue` | `{ orderId, recipientEmail, newStatus }` |

### Event Payload Example

```json
{
  "orderId": "order-uuid",
  "recipientEmail": "recipient@example.com",
  "newStatus": "delivered"
}
```

### Notification Service

The notifications service consumes events from RabbitMQ and sends:
- **Email notifications** (mock implementation)
- **SMS notifications** (mock implementation)

To integrate with real services, replace the mock methods in `NotificationsService`.

## Testing

### Run All Tests

```bash
# Run all tests across all services
npm run test

# Run tests with coverage
npm run test:cov
```

### Run E2E Tests by Service

```bash
# Users service (13 tests)
cd apps/users-service && npm run test:e2e

# Orders service (13 tests)
cd apps/orders-service && npm run test:e2e

# Recipients service (6 tests)
cd apps/recipients-service && npm run test:e2e
```

### Test Results Summary

| Service | Tests | Status |
|---------|-------|--------|
| users-service | 13 passed | ✅ |
| orders-service | 13 passed | ✅ |
| recipients-service | 6 passed | ✅ |
| **Total** | **32 passed** | **✅** |

### Test Coverage

The e2e tests cover:

- **Authentication**: Login, token validation, unauthorized access
- **RBAC**: Admin-only routes, delivery-only routes, forbidden access
- **CRUD Operations**: Create, read, update, delete for all entities
- **Business Rules**:
  - CPF uniqueness validation
  - Delivery photo requirement
  - Same delivery person validation
  - Order status flow validation
  - Nearby orders filtering (Haversine formula)

## GitFlow Workflow

### Branch Strategy

```
master (production)
  │
  └── develop (integration)
        │
        ├── feature/auth-login
        ├── feature/user-crud
        ├── feature/order-crud
        ├── feature/recipient-crud
        ├── feature/order-status-flow
        ├── feature/notifications
        ├── feature/location-based-listing
        ├── feature/password-change
        ├── feature/api-gateway
        ├── feature/dynamodb-integration
        ├── feature/tests
        ├── feature/upload-integration
        └── feature/swagger-docs
```

### Creating a Feature Branch

```bash
# Start from develop
git checkout develop
git pull origin develop

# Create feature branch
git checkout -b feature/your-feature-name

# Make changes and commit
git add .
git commit -m "feat: your feature description"

# Push and create PR
git push origin feature/your-feature-name
```

### Merging to Develop

```bash
# After PR approval, merge to develop
git checkout develop
git merge --no-ff feature/your-feature-name
git push origin develop
```

### Release to Production

```bash
# Create release branch
git checkout -b release/1.0.0 develop

# Fix any release issues
git commit -m "chore: prepare release 1.0.0"

# Merge to master and develop
git checkout master
git merge --no-ff release/1.0.0
git tag -a v1.0.0 -m "Release 1.0.0"

git checkout develop
git merge --no-ff release/1.0.0

git push origin master develop --tags
```

### Commit Convention

Follow [Conventional Commits](https://www.conventionalcommits.org/):

| Type | Description |
|------|-------------|
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation changes |
| `style` | Code style (formatting, semicolons) |
| `refactor` | Code refactoring |
| `test` | Adding or updating tests |
| `chore` | Maintenance tasks |

**Examples:**
```
feat: add order status change notifications
fix: validate delivery photo URL format
docs: update API documentation
test: add e2e tests for user CRUD
refactor: extract Haversine formula to utility
chore: update dependencies
```

## Development Guide

### Adding a New Microservice

```bash
# 1. Create service directory
mkdir -p apps/new-service/src

# 2. Create package.json
{
  "name": "@fastfeet/new-service",
  "version": "1.0.0",
  "scripts": {
    "build": "nest build",
    "dev": "nest start --watch",
    "start": "node dist/main",
    "test": "jest",
    "test:e2e": "jest --config ./test/jest-e2e.json --forceExit"
  },
  "dependencies": {
    "@fastfeet/core": "1.0.0",
    "@fastfeet/auth": "1.0.0",
    "@nestjs/common": "^10.3.0",
    "@nestjs/core": "^10.3.0",
    "@nestjs/jwt": "^10.2.0",
    "@nestjs/platform-express": "^10.3.0",
    "reflect-metadata": "^0.2.1",
    "rxjs": "^7.8.1"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.3.0",
    "@nestjs/testing": "^10.3.0",
    "@types/jest": "^29.5.11",
    "@types/node": "^20.11.0",
    "@types/supertest": "^6.0.2",
    "jest": "^29.7.0",
    "supertest": "^6.3.3",
    "ts-jest": "^29.1.1",
    "typescript": "^5.3.3"
  }
}

# 3. Create tsconfig.json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src",
    "baseUrl": "../../",
    "paths": {
      "@fastfeet/core": ["packages/core/src"],
      "@fastfeet/auth": ["packages/auth/src"],
      "@fastfeet/database": ["packages/database/src"]
    }
  },
  "include": ["src/**/*"]
}

# 4. Install dependencies
npm install
```

### Adding a New Shared Package

```bash
# 1. Create package directory
mkdir -p packages/new-package/src

# 2. Create package.json
{
  "name": "@fastfeet/new-package",
  "version": "1.0.0",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "dev": "tsc -w"
  }
}

# 3. Build the package
cd packages/new-package && npm run build
```

### DynamoDB Integration

To replace in-memory storage with DynamoDB:

1. Create a repository class:

```typescript
import { DynamoDBDocumentClient, PutCommand, GetCommand } from '@aws-sdk/lib-dynamodb'
import { createDynamoDBClient } from '@fastfeet/database'

export class UserRepository {
  private client: DynamoDBDocumentClient
  private tableName = 'users'

  constructor() {
    this.client = createDynamoDBClient()
  }

  async create(user: User): Promise<User> {
    await this.client.send(new PutCommand({
      TableName: this.tableName,
      Item: user,
    }))
    return user
  }

  async findById(id: string): Promise<User | null> {
    const result = await this.client.send(new GetCommand({
      TableName: this.tableName,
      Key: { id },
    }))
    return result.Item as User || null
  }
}
```

2. Register as a provider in the module:

```typescript
@Module({
  providers: [UsersService, UserRepository],
})
export class UsersModule {}
```

## DDD Concepts Applied

### Domain Entities

Located in `packages/core/src/entities/`:

- **User** - Aggregate root for user management
- **Order** - Aggregate root for order lifecycle
- **Recipient** - Entity for delivery recipients

### Value Objects

- **Coordinate** - Latitude/longitude pair
- **Address** - Street, number, city, state, zip code

### Domain Events

Located in `packages/core/src/domain-events.ts`:

```typescript
interface DomainEvent {
  eventType: string
  aggregateId: string
  occurredAt: Date
  payload: Record<string, unknown>
}
```

### Repositories

Currently using in-memory Map storage. DynamoDB integration is planned (see Issue #16).

### Services

Application services orchestrate domain logic:

- **AuthService** - Handles authentication flow
- **UsersService** - User lifecycle management
- **OrdersService** - Order status transitions
- **RecipientsService** - Recipient management
- **NotificationsService** - Event-driven notifications

## Troubleshooting

### Common Issues

**1. Port already in use**

```bash
# Check what's using the port
lsof -i :3000

# Kill the process
kill -9 <PID>
```

**2. DynamoDB connection refused**

```bash
# Verify DynamoDB is running
docker-compose ps

# Restart if needed
docker-compose restart dynamodb
```

**3. RabbitMQ connection issues**

```bash
# Check RabbitMQ status
docker-compose ps rabbitmq

# View RabbitMQ logs
docker-compose logs rabbitmq

# Access management UI
open http://localhost:15672
```

**4. Tests failing with 401 Unauthorized**

Ensure the `JwtAuthGuard` is properly mocked in test files:

```typescript
.overrideGuard(JwtAuthGuard)
.useClass(MockAuthGuard)
.overrideGuard(RolesGuard)
.useValue({ canActivate: () => true })
```

**5. Module resolution errors**

Run `npm install` at the root to ensure workspace links are set up:

```bash
npm install
```

### Docker Cleanup

```bash
# Stop and remove all containers
docker-compose down

# Remove volumes (clears data)
docker-compose down -v

# Rebuild images
docker-compose build
```

---

<a name="português"></a>
# 🇧🇷 Português

> Uma API de gerenciamento de entregas baseada em microserviços construída com NestJS, TypeScript, DynamoDB e RabbitMQ em arquitetura mono-repo.

## 📋 Índice

- [Visão Geral](#visão-geral)
- [Arquitetura](#arquitetura-1)
- [Tecnologias](#tecnologias)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Regras de Negócio](#regras-de-negócio)
- [Fluxo de Status da Encomenda](#fluxo-de-status-da-encomenda)
- [Começando](#começando)
- [Documentação da API](#documentação-da-api)
- [Eventos RabbitMQ](#eventos-rabbitmq)
- [Testes](#testes)
- [Workflow GitFlow](#workflow-gitflow)
- [Guia de Desenvolvimento](#guia-de-desenvolvimento)
- [Conceitos DDD Aplicados](#conceitos-ddd-aplicados)
- [Solução de Problemas](#solução-de-problemas)

---

## Visão Geral

FastFeet é um sistema de gerenciamento de uma transportadora fictória, construído como projeto de aprendizado para praticar:

- **DDD** (Domain-Driven Design / Design Orientado ao Domínio)
- **Clean Architecture** (Arquitetura Limpa)
- **Domain Events** (Eventos de Domínio)
- **RBAC** (Controle de Acesso Baseado em Papéis)
- **Microserviços em Mono-repo**
- **Testes Unitários e E2E**
- **Integração com Serviços Externos**

## Arquitetura

*(Ver diagrama na seção em inglês acima)*

## Tecnologias

| Categoria | Tecnologia |
|-----------|------------|
| **Runtime** | Node.js 20+ |
| **Framework** | NestJS 10 |
| **Linguagem** | TypeScript 5 |
| **Banco de Dados** | Amazon DynamoDB (Local) |
| **Message Broker** | RabbitMQ 3 |
| **Gerenciador de Pacotes** | npm workspaces |
| **Testes** | Jest + Supertest |
| **Autenticação** | JWT + bcrypt |
| **Arquitetura** | Mono-repo com npm workspaces |

## Estrutura do Projeto

*(Ver estrutura na seção em inglês acima)*

## Regras de Negócio

### Papéis de Usuário

| Papel | Descrição |
|-------|-----------|
| **admin** | Acesso total a todas as operações CRUD, pode alterar senha de qualquer usuário |
| **delivery** | Pode retirar encomendas, marcar como entregue, ver encomendas próximas, ver suas próprias entregas |

### Regras de Autorização

1. **Somente admins** podem realizar operações CRUD em:
   - Encomendas
   - Entregadores
   - Destinatários

2. **Foto de entrega é obrigatória** ao marcar uma encomenda como entregue

3. **Somente o entregador que retirou** a encomenda pode marcá-la como entregue

4. **Somente admins** podem alterar a senha de um usuário

5. **Entregadores não podem** ver as encomendas de outros entregadores

6. **Login** é realizado com CPF e senha

### Regras de Status da Encomenda

| Transição | Quem | Requisitos |
|-----------|------|------------|
| `WAITING → PICKED_UP` | Entregador | Encomenda deve estar em WAITING |
| `PICKED_UP → DELIVERED` | Entregador | Deve ser o mesmo entregador, foto obrigatória |
| `PICKED_UP → RETURNED` | Admin | Encomenda deve estar em PICKED_UP |
| Qualquer → `WAITING` | Admin | Reseta atribuição de entrega |

## Fluxo de Status da Encomenda

```
                    ┌─────────┐
                    │AGUARDANDO│ ← Admin pode resetar para este
                    └────┬────┘
                         │
                    (retirar)
                         │
                         ▼
                    ┌───────────┐
                    │ RETIRADA  │
                    └─────┬─────┘
                          │
               ┌──────────┴──────────┐
               │                     │
         (entregar)            (devolver)
               │                     │
               ▼                     ▼
        ┌───────────┐         ┌──────────┐
        │ ENTREGUE  │         │ DEVOLVIDA│
        └───────────┘         └──────────┘
```

## Começando

### Pré-requisitos

| Ferramenta | Versão |
|------------|--------|
| Node.js | >= 20.0.0 |
| npm | >= 10.0.0 |
| Docker | >= 24.0.0 |
| Docker Compose | >= 2.20.0 |

### Instalação

```bash
# 1. Clonar o repositório
git clone <url-do-repositorio>
cd fastfeet

# 2. Instalar dependências
npm install

# 3. Configurar variáveis de ambiente
cp .env.example .env

# 4. Subir infraestrutura (DynamoDB + RabbitMQ)
npm run docker:up

# 5. Inicializar tabelas do DynamoDB
chmod +x scripts/init-dynamodb.sh
./scripts/init-dynamodb.sh

# 6. Verificar se os serviços estão rodando
docker-compose ps
```

### Executando os Serviços

```bash
# Executar todos os serviços em modo desenvolvimento
npm run dev

# Ou executar serviços individualmente
cd apps/users-service && npm run dev        # Porta 3001
cd apps/orders-service && npm run dev       # Porta 3002
cd apps/recipients-service && npm run dev   # Porta 3003
cd apps/notifications-service && npm run dev # Consumidor RabbitMQ
cd apps/api-gateway && npm run dev          # Porta 3000
```

### Infraestrutura Docker

```bash
# Iniciar todos os serviços de infraestrutura
npm run docker:up

# Ver logs
npm run docker:logs

# Parar todos os serviços
npm run docker:down

# Acessar UI do DynamoDB Admin
open http://localhost:8001

# Acessar UI de Gerenciamento do RabbitMQ
open http://localhost:15672
# Usuário: fastfeet
# Senha: fastfeet123
```

### Variáveis de Ambiente

| Variável | Padrão | Descrição |
|----------|--------|-----------|
| `JWT_SECRET` | `fastfeet-secret-key-change-in-production` | Segredo de assinatura JWT |
| `JWT_EXPIRES_IN` | `24h` | Expiração do token JWT |
| `AWS_ACCESS_KEY_ID` | `fake-access-key` | Chave de acesso AWS (local) |
| `AWS_SECRET_ACCESS_KEY` | `fake-secret-key` | Chave secreta AWS (local) |
| `AWS_REGION` | `us-east-1` | Região AWS |
| `DYNAMODB_ENDPOINT` | `http://localhost:8000` | Endpoint do DynamoDB |
| `RABBITMQ_URL` | `amqp://fastfeet:fastfeet123@localhost:5672` | URL de conexão RabbitMQ |
| `API_GATEWAY_PORT` | `3000` | Porta do API Gateway |
| `USERS_SERVICE_PORT` | `3001` | Porta do serviço de usuários |
| `ORDERS_SERVICE_PORT` | `3002` | Porta do serviço de encomendas |
| `RECIPIENTS_SERVICE_PORT` | `3003` | Porta do serviço de destinatários |

## Documentação da API

### Autenticação

#### Login

```http
POST /auth/login
Content-Type: application/json

{
  "cpf": "12345678900",
  "password": "admin123"
}
```

**Resposta:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "name": "Admin User",
    "cpf": "12345678900",
    "role": "admin",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### Usuários (Somente Admin)

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `POST` | `/users` | Criar novo usuário |
| `GET` | `/users` | Listar todos os usuários |
| `GET` | `/users/:id` | Buscar usuário por ID |
| `PATCH` | `/users/:id` | Atualizar usuário |
| `DELETE` | `/users/:id` | Deletar usuário |
| `POST` | `/users/:id/change-password` | Alterar senha do usuário |

**Criar Usuário:**
```http
POST /users
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "João Entregador",
  "cpf": "11122233344",
  "password": "entregador123",
  "role": "delivery"
}
```

### Encomendas

| Método | Endpoint | Descrição | Auth |
|--------|----------|-----------|------|
| `POST` | `/orders` | Criar encomenda | Admin |
| `GET` | `/orders` | Listar todas as encomendas | Qualquer |
| `GET` | `/orders/nearby?lat=X&lon=Y` | Listar encomendas próximas | Qualquer |
| `GET` | `/orders/:id` | Buscar encomenda por ID | Qualquer |
| `PATCH` | `/orders/:id` | Atualizar encomenda | Admin |
| `DELETE` | `/orders/:id` | Deletar encomenda | Admin |
| `PATCH` | `/orders/:id/waiting` | Marcar como aguardando | Admin |
| `PATCH` | `/orders/:id/pickup?deliveryPersonId=X` | Retirar encomenda | Qualquer |
| `PATCH` | `/orders/:id/delivered` | Marcar como entregue | Qualquer |
| `PATCH` | `/orders/:id/returned` | Marcar como devolvida | Admin |

**Criar Encomenda:**
```http
POST /orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "recipientId": "uuid-destinatario",
  "title": "Pacote para São Paulo",
  "latitude": -23.5505,
  "longitude": -46.6333
}
```

**Marcar como Entregue:**
```http
PATCH /orders/:id/delivered?deliveryPersonId=uuid-entregador
Authorization: Bearer <token>
Content-Type: application/json

{
  "deliveryPhotoUrl": "https://exemplo.com/foto.jpg"
}
```

### Destinatários (Somente Admin)

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `POST` | `/recipients` | Criar destinatário |
| `GET` | `/recipients` | Listar todos os destinatários |
| `GET` | `/recipients/:id` | Buscar destinatário por ID |
| `PATCH` | `/recipients/:id` | Atualizar destinatário |
| `DELETE` | `/recipients/:id` | Deletar destinatário |

**Criar Destinatário:**
```http
POST /recipients
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Maria Silva",
  "street": "Rua Principal",
  "number": "123",
  "complement": "Apto 4B",
  "neighborhood": "Centro",
  "city": "São Paulo",
  "state": "SP",
  "zipCode": "01000-000",
  "latitude": -23.5505,
  "longitude": -46.6333
}
```

## Eventos RabbitMQ

### Eventos Publicados

| Evento | Fila | Payload |
|--------|------|---------|
| `order.status_changed` | `notifications_queue` | `{ orderId, recipientEmail, newStatus }` |

### Exemplo de Payload

```json
{
  "orderId": "uuid-encomenda",
  "recipientEmail": "destinatario@exemplo.com",
  "newStatus": "delivered"
}
```

### Serviço de Notificações

O serviço de notificações consome eventos do RabbitMQ e envia:
- **Notificações por email** (implementação mock)
- **Notificações por SMS** (implementação mock)

Para integrar com serviços reais, substitua os métodos mock em `NotificationsService`.

## Testes

### Executar Todos os Testes

```bash
# Executar todos os testes em todos os serviços
npm run test

# Executar testes com cobertura
npm run test:cov
```

### Executar Testes E2E por Serviço

```bash
# Serviço de usuários (13 testes)
cd apps/users-service && npm run test:e2e

# Serviço de encomendas (13 testes)
cd apps/orders-service && npm run test:e2e

# Serviço de destinatários (6 testes)
cd apps/recipients-service && npm run test:e2e
```

### Resumo dos Resultados

| Serviço | Testes | Status |
|---------|--------|--------|
| users-service | 13 passed | ✅ |
| orders-service | 13 passed | ✅ |
| recipients-service | 6 passed | ✅ |
| **Total** | **32 passed** | **✅** |

### Cobertura dos Testes

Os testes e2e cobrem:

- **Autenticação**: Login, validação de token, acesso não autorizado
- **RBAC**: Rotas somente admin, rotas somente entregador, acesso proibido
- **Operações CRUD**: Criar, ler, atualizar, deletar para todas as entidades
- **Regras de Negócio**:
  - Validação de CPF único
  - Obrigação de foto de entrega
  - Validação do mesmo entregador
  - Validação do fluxo de status
  - Filtragem de encomendas próximas (fórmula de Haversine)

## Workflow GitFlow

### Estratégia de Branches

```
master (produção)
  │
  └── develop (integração)
        │
        ├── feature/auth-login
        ├── feature/user-crud
        ├── feature/order-crud
        ├── feature/recipient-crud
        ├── feature/order-status-flow
        ├── feature/notifications
        ├── feature/location-based-listing
        ├── feature/password-change
        ├── feature/api-gateway
        ├── feature/dynamodb-integration
        ├── feature/tests
        ├── feature/upload-integration
        └── feature/swagger-docs
```

### Criando uma Branch de Feature

```bash
# Começar a partir de develop
git checkout develop
git pull origin develop

# Criar branch de feature
git checkout -b feature/nome-da-feature

# Fazer alterações e commit
git add .
git commit -m "feat: descrição da feature"

# Push e criar PR
git push origin feature/nome-da-feature
```

### Merge para Develop

```bash
# Após aprovação do PR, merge para develop
git checkout develop
git merge --no-ff feature/nome-da-feature
git push origin develop
```

### Release para Produção

```bash
# Criar branch de release
git checkout -b release/1.0.0 develop

# Corrigir problemas de release
git commit -m "chore: preparar release 1.0.0"

# Merge para master e develop
git checkout master
git merge --no-ff release/1.0.0
git tag -a v1.0.0 -m "Release 1.0.0"

git checkout develop
git merge --no-ff release/1.0.0

git push origin master develop --tags
```

### Convenção de Commits

Siga [Conventional Commits](https://www.conventionalcommits.org/):

| Tipo | Descrição |
|------|-----------|
| `feat` | Nova feature |
| `fix` | Correção de bug |
| `docs` | Mudanças na documentação |
| `style` | Estilo de código (formatação, ponto e vírgula) |
| `refactor` | Refatoração de código |
| `test` | Adição ou atualização de testes |
| `chore` | Tarefas de manutenção |

**Exemplos:**
```
feat: adicionar notificações de mudança de status da encomenda
fix: validar formato da URL da foto de entrega
docs: atualizar documentação da API
test: adicionar testes e2e para CRUD de usuário
refactor: extrair fórmula de Haversine para utilitário
chore: atualizar dependências
```

## Guia de Desenvolvimento

### Adicionando um Novo Microserviço

*(Ver guia na seção em inglês acima)*

### Adicionando um Novo Pacote Compartilhado

*(Ver guia na seção em inglês acima)*

### Integração com DynamoDB

Para substituir o armazenamento em memória pelo DynamoDB:

1. Crie uma classe de repositório:

```typescript
import { DynamoDBDocumentClient, PutCommand, GetCommand } from '@aws-sdk/lib-dynamodb'
import { createDynamoDBClient } from '@fastfeet/database'

export class UserRepository {
  private client: DynamoDBDocumentClient
  private tableName = 'users'

  constructor() {
    this.client = createDynamoDBClient()
  }

  async create(user: User): Promise<User> {
    await this.client.send(new PutCommand({
      TableName: this.tableName,
      Item: user,
    }))
    return user
  }

  async findById(id: string): Promise<User | null> {
    const result = await this.client.send(new GetCommand({
      TableName: this.tableName,
      Key: { id },
    }))
    return result.Item as User || null
  }
}
```

2. Registre como provider no módulo:

```typescript
@Module({
  providers: [UsersService, UserRepository],
})
export class UsersModule {}
```

## Conceitos DDD Aplicados

### Entidades de Domínio

Localizadas em `packages/core/src/entities/`:

- **User** - Aggregate root para gerenciamento de usuários
- **Order** - Aggregate root para ciclo de vida de encomendas
- **Recipient** - Entidade para destinatários de entrega

### Value Objects

- **Coordinate** - Par latitude/longitude
- **Address** - Rua, número, cidade, estado, CEP

### Eventos de Domínio

Localizados em `packages/core/src/domain-events.ts`:

```typescript
interface DomainEvent {
  eventType: string
  aggregateId: string
  occurredAt: Date
  payload: Record<string, unknown>
}
```

### Repositórios

Atualmente usando armazenamento em memória com Map. Integração com DynamoDB está planejada (ver Issue #16).

### Serviços

Serviços de aplicação orquestram lógica de domínio:

- **AuthService** - Gerencia fluxo de autenticação
- **UsersService** - Gerenciamento do ciclo de vida de usuários
- **OrdersService** - Transições de status de encomendas
- **RecipientsService** - Gerenciamento de destinatários
- **NotificationsService** - Notificações baseadas em eventos

## Solução de Problemas

### Problemas Comuns

**1. Porta já em uso**

```bash
# Verificar o que está usando a porta
lsof -i :3000

# Matar o processo
kill -9 <PID>
```

**2. Conexão com DynamoDB recusada**

```bash
# Verificar se o DynamoDB está rodando
docker-compose ps

# Reiniciar se necessário
docker-compose restart dynamodb
```

**3. Problemas de conexão com RabbitMQ**

```bash
# Verificar status do RabbitMQ
docker-compose ps rabbitmq

# Ver logs do RabbitMQ
docker-compose logs rabbitmq

# Acessar UI de gerenciamento
open http://localhost:15672
```

**4. Testes falhando com 401 Unauthorized**

Certifique-se de que o `JwtAuthGuard` está corretamente mockado nos arquivos de teste:

```typescript
.overrideGuard(JwtAuthGuard)
.useClass(MockAuthGuard)
.overrideGuard(RolesGuard)
.useValue({ canActivate: () => true })
```

**5. Erros de resolução de módulos**

Execute `npm install` na raiz para garantir que os links do workspace estão configurados:

```bash
npm install
```

### Limpeza do Docker

```bash
# Parar e remover todos os containers
docker-compose down

# Remover volumes (limpa dados)
docker-compose down -v

# Reconstruir imagens
docker-compose build
```

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

Este projeto está licenciado sob a Licença MIT - veja o arquivo [LICENSE](LICENSE) para detalhes.
