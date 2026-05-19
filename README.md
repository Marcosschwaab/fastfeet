# FastFeet - API de Controle de Encomendas

API para controle de encomendas de uma transportadora fictória, construída com **NestJS**, **TypeScript**, **DynamoDB** e **RabbitMQ** em arquitetura de **microserviços** em **mono-repo**.

## Arquitetura

```
fastfeet/
├── apps/
│   ├── api-gateway/           # Gateway principal (porta 3000)
│   ├── users-service/         # Serviço de usuários e autenticação (porta 3001)
│   ├── orders-service/        # Serviço de encomendas (porta 3002)
│   ├── recipients-service/    # Serviço de destinatários (porta 3003)
│   └── notifications-service/ # Serviço de notificações via RabbitMQ
├── packages/
│   ├── core/                  # Domain entities, DTOs, enums
│   ├── auth/                  # JWT e password hashing
│   └── database/              # DynamoDB client utilities
└── docker-compose.yml         # DynamoDB + RabbitMQ
```

## Tecnologias

- **NestJS** - Framework backend
- **TypeScript** - Linguagem
- **DynamoDB** - Banco de dados (via Docker)
- **RabbitMQ** - Message broker para eventos
- **JWT** - Autenticação
- **RBAC** - Autorização baseada em roles

## Pré-requisitos

- Node.js >= 20
- Docker e Docker Compose
- npm >= 10

## Passo a Passo de Desenvolvimento

### Fase 1: Setup Inicial

```bash
# 1. Clonar o repositório
git clone <repo-url>
cd fastfeet

# 2. Instalar dependências
npm install

# 3. Copiar variáveis de ambiente
cp .env.example .env

# 4. Subir infraestrutura
npm run docker:up

# 5. Verificar serviços
docker-compose ps
```

### Fase 2: Desenvolvimento dos Microserviços

```bash
# Rodar todos os serviços em modo dev
npm run dev

# Ou rodar individualmente
cd apps/users-service && npm run dev
cd apps/orders-service && npm run dev
cd apps/recipients-service && npm run dev
cd apps/notifications-service && npm run dev
```

### Fase 3: Testes

```bash
# Rodar todos os testes
npm run test

# Rodar testes e2e
npm run test:e2e
```

## GitFlow - Branches

```
master          # Produção
├── develop     # Desenvolvimento
    ├── feature/auth-login
    ├── feature/user-crud
    ├── feature/order-crud
    ├── feature/recipient-crud
    ├── feature/order-status-flow
    ├── feature/notifications
    ├── feature/location-based-listing
    └── feature/password-change
```

## Issues do Projeto

| # | Issue | Branch | Descrição |
|---|-------|--------|-----------|
| 1 | Setup do mono-repo | `develop` | Estrutura inicial do projeto |
| 2 | Docker Compose | `feature/infra-setup` | DynamoDB + RabbitMQ |
| 3 | Core Package | `feature/core-domain` | Entities, DTOs, Enums |
| 4 | Auth Package | `feature/auth-utils` | JWT + Password hashing |
| 5 | Users Service | `feature/users-service` | CRUD de usuários |
| 6 | Login com CPF | `feature/auth-login` | Autenticação JWT |
| 7 | RBAC | `feature/rbac` | Guards e decorators |
| 8 | Orders Service | `feature/orders-service` | CRUD de encomendas |
| 9 | Order Status Flow | `feature/order-status` | waiting/picked_up/delivered/returned |
| 10 | Recipients Service | `feature/recipients-service` | CRUD de destinatários |
| 11 | Notifications | `feature/notifications` | RabbitMQ events |
| 12 | Location API | `feature/location-listing` | Listagem por proximidade |
| 13 | Password Change | `feature/password-change` | Alteração de senha |
| 14 | API Gateway | `feature/api-gateway` | Proxy de requisições |
| 15 | Testes | `feature/tests` | Unitários e e2e |

## Endpoints da API

### Autenticação

| Method | Endpoint | Descrição | Auth |
|--------|----------|-----------|------|
| POST | `/api/auth/login` | Login com CPF e senha | Não |

### Usuários (Admin only)

| Method | Endpoint | Descrição | Auth |
|--------|----------|-----------|------|
| POST | `/api/users` | Criar usuário | Admin |
| GET | `/api/users` | Listar usuários | Admin |
| GET | `/api/users/:id` | Buscar usuário | Admin |
| PATCH | `/api/users/:id` | Atualizar usuário | Admin |
| DELETE | `/api/users/:id` | Deletar usuário | Admin |
| POST | `/api/users/:id/change-password` | Alterar senha | Admin |

### Encomendas

| Method | Endpoint | Descrição | Auth |
|--------|----------|-----------|------|
| POST | `/api/orders` | Criar encomenda | Admin |
| GET | `/api/orders` | Listar encomendas | Auth |
| GET | `/api/orders/nearby` | Listar por proximidade | Auth |
| GET | `/api/orders/delivery-person/:id` | Listar por entregador | Auth |
| GET | `/api/orders/:id` | Buscar encomenda | Auth |
| PATCH | `/api/orders/:id` | Atualizar encomenda | Admin |
| DELETE | `/api/orders/:id` | Deletar encomenda | Admin |
| PATCH | `/api/orders/:id/waiting` | Marcar como aguardando | Admin |
| PATCH | `/api/orders/:id/pickup` | Retirar encomenda | Delivery |
| PATCH | `/api/orders/:id/delivered` | Marcar como entregue | Delivery |
| PATCH | `/api/orders/:id/returned` | Marcar como devolvida | Admin |

### Destinatários (Admin only)

| Method | Endpoint | Descrição | Auth |
|--------|----------|-----------|------|
| POST | `/api/recipients` | Criar destinatário | Admin |
| GET | `/api/recipients` | Listar destinatários | Admin |
| GET | `/api/recipients/:id` | Buscar destinatário | Admin |
| PATCH | `/api/recipients/:id` | Atualizar destinatário | Admin |
| DELETE | `/api/recipients/:id` | Deletar destinatário | Admin |

## Regras de Negócio

1. **Somente admin** pode realizar CRUD em encomendas, entregadores e destinatários
2. **Foto obrigatória** para marcar encomenda como entregue
3. **Somente o entregador** que retirou pode marcar como entregue
4. **Somente admin** pode alterar senha de usuário
5. **Entregadores** só podem ver suas próprias entregas
6. **Notificações** são enviadas a cada mudança de status

## Fluxo de Status da Encomenda

```
WAITING → PICKED_UP → DELIVERED
                      ↓
                   RETURNED
```

## Eventos do RabbitMQ

| Evento | Descrição |
|--------|-----------|
| `order.status_changed` | Disparado quando status da encomenda muda |

## Como Contribuir

1. Crie uma branch a partir de `develop`
2. Implemente a feature
3. Rode os testes
4. Abra um PR para `develop`

## Licença

MIT
