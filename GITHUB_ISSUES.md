# FastFeet - GitHub Issues

Este arquivo contém todas as issues para o projeto FastFeet. Use o script `scripts/create-issues.sh` para criá-las automaticamente no GitHub.

## Issues

### #1 - Setup do Mono-repo com GitFlow
**Labels:** `infrastructure`, `priority:high`
**Branch:** `develop`

**Descrição:**
Configurar a estrutura inicial do mono-repo com npm workspaces e GitFlow.

**Tasks:**
- [x] Criar estrutura de diretórios (apps/, packages/)
- [x] Configurar npm workspaces no package.json root
- [x] Criar tsconfig base e por serviço
- [x] Configurar branch develop no GitFlow
- [x] Adicionar .gitignore e .env.example

---

### #2 - Docker Compose - DynamoDB + RabbitMQ
**Labels:** `infrastructure`, `docker`, `priority:high`
**Branch:** `feature/infra-setup`

**Descrição:**
Configurar Docker Compose com DynamoDB Local e RabbitMQ com management UI.

**Tasks:**
- [x] Criar docker-compose.yml com DynamoDB Local
- [x] Adicionar DynamoDB Admin para visualização
- [x] Configurar RabbitMQ com management plugin
- [x] Criar script de inicialização das tabelas
- [x] Configurar volumes persistentes

**Critérios de Aceitação:**
- `docker-compose up -d` sobe todos os serviços
- DynamoDB acessível em localhost:8000
- RabbitMQ management em localhost:15672

---

### #3 - Core Package - Domain Entities e DTOs
**Labels:** `ddd`, `core`, `priority:high`
**Branch:** `feature/core-domain`

**Descrição:**
Criar o package compartilhado com entidades de domínio, DTOs e enums seguindo DDD.

**Tasks:**
- [x] Criar enum UserRole (admin, delivery)
- [x] Criar enum OrderStatus (waiting, picked_up, delivered, returned)
- [x] Criar entidade User
- [x] Criar entidade Order
- [x] Criar entidade Recipient
- [x] Criar DTOs para todas as operações
- [x] Criar interface DomainEvent

---

### #4 - Auth Package - JWT e Password Hashing
**Labels:** `auth`, `security`, `priority:high`
**Branch:** `feature/auth-utils`

**Descrição:**
Criar package compartilhado com utilitários de autenticação.

**Tasks:**
- [x] Implementar hashPassword com bcrypt
- [x] Implementar comparePassword com bcrypt
- [x] Implementar generateToken com JWT
- [x] Implementar verifyToken com JWT
- [x] Configurar tipos JwtPayload

---

### #5 - Users Service - CRUD de Usuários
**Labels:** `users`, `crud`, `priority:high`
**Branch:** `feature/users-service`

**Descrição:**
Implementar o microserviço de usuários com operações CRUD.

**Tasks:**
- [x] Criar módulo NestJS users-service
- [x] Implementar UsersService com CRUD
- [x] Implementar UsersController com rotas
- [x] Validar CPF único
- [x] Hash de senha na criação
- [ ] Integrar com DynamoDB
- [ ] Adicionar testes unitários

**Endpoints:**
- `POST /api/users` - Criar usuário (Admin)
- `GET /api/users` - Listar usuários (Admin)
- `GET /api/users/:id` - Buscar usuário (Admin)
- `PATCH /api/users/:id` - Atualizar usuário (Admin)
- `DELETE /api/users/:id` - Deletar usuário (Admin)

---

### #6 - Autenticação - Login com CPF e Senha
**Labels:** `auth`, `login`, `priority:high`
**Branch:** `feature/auth-login`

**Descrição:**
Implementar endpoint de login com CPF e senha, retornando JWT.

**Tasks:**
- [x] Criar AuthModule
- [x] Criar AuthService com validação
- [x] Criar AuthController com POST /login
- [x] Validar CPF e senha
- [x] Gerar JWT token com payload (sub, cpf, role)
- [ ] Adicionar testes unitários
- [ ] Adicionar testes e2e

**Endpoint:**
- `POST /api/auth/login` - Login com CPF e senha

---

### #7 - RBAC - Guards e Decorators de Autorização
**Labels:** `auth`, `rbac`, `security`, `priority:high`
**Branch:** `feature/rbac`

**Descrição:**
Implementar sistema de autorização baseado em roles (RBAC).

**Tasks:**
- [x] Criar decorator @Roles()
- [x] Criar JwtAuthGuard
- [x] Criar RolesGuard
- [x] Proteger rotas de admin
- [x] Proteger rotas de entregador
- [ ] Adicionar testes unitários

**Regras:**
- Admin: acesso total
- Delivery: acesso apenas às suas entregas

---

### #8 - Orders Service - CRUD de Encomendas
**Labels:** `orders`, `crud`, `priority:high`
**Branch:** `feature/orders-service`

**Descrição:**
Implementar o microserviço de encomendas com operações CRUD.

**Tasks:**
- [x] Criar módulo NestJS orders-service
- [x] Implementar OrdersService com CRUD
- [x] Implementar OrdersController com rotas
- [x] Validar recipientId existente
- [ ] Integrar com DynamoDB
- [ ] Adicionar testes unitários

**Endpoints:**
- `POST /api/orders` - Criar encomenda (Admin)
- `GET /api/orders` - Listar encomendas
- `GET /api/orders/:id` - Buscar encomenda
- `PATCH /api/orders/:id` - Atualizar encomenda (Admin)
- `DELETE /api/orders/:id` - Deletar encomenda (Admin)

---

### #9 - Order Status Flow - Fluxo de Status
**Labels:** `orders`, `business-rules`, `priority:high`
**Branch:** `feature/order-status`

**Descrição:**
Implementar o fluxo de status das encomendas com regras de negócio.

**Tasks:**
- [x] Implementar markAsWaiting (Admin)
- [x] Implementar pickUp (Delivery)
- [x] Implementar markAsDelivered com foto obrigatória
- [x] Implementar markAsReturned (Admin)
- [x] Validar que só entregador que retirou pode entregar
- [x] Validar foto obrigatória na entrega
- [ ] Publicar evento no RabbitMQ a cada mudança
- [ ] Adicionar testes unitários

**Fluxo:**
```
WAITING → PICKED_UP → DELIVERED
                      ↓
                   RETURNED
```

---

### #10 - Recipients Service - CRUD de Destinatários
**Labels:** `recipients`, `crud`, `priority:medium`
**Branch:** `feature/recipients-service`

**Descrição:**
Implementar o microserviço de destinatários com operações CRUD.

**Tasks:**
- [x] Criar módulo NestJS recipients-service
- [x] Implementar RecipientsService com CRUD
- [x] Implementar RecipientsController com rotas
- [x] Validar endereço completo
- [ ] Integrar com DynamoDB
- [ ] Adicionar testes unitários

**Endpoints:**
- `POST /api/recipients` - Criar destinatário (Admin)
- `GET /api/recipients` - Listar destinatários (Admin)
- `GET /api/recipients/:id` - Buscar destinatário (Admin)
- `PATCH /api/recipients/:id` - Atualizar destinatário (Admin)
- `DELETE /api/recipients/:id` - Deletar destinatário (Admin)

---

### #11 - Notifications Service - Eventos RabbitMQ
**Labels:** `notifications`, `rabbitmq`, `events`, `priority:medium`
**Branch:** `feature/notifications`

**Descrição:**
Implementar serviço de notificações que escuta eventos do RabbitMQ.

**Tasks:**
- [x] Criar módulo NestJS notifications-service
- [x] Configurar conexão com RabbitMQ
- [x] Criar consumer para order.status_changed
- [x] Implementar envio de email (mock)
- [x] Implementar envio de SMS (mock)
- [ ] Integrar com serviço real de email
- [ ] Adicionar testes unitários

**Eventos:**
- `order.status_changed` - Notificar destinatário

---

### #12 - Location Based Listing - Listagem por Proximidade
**Labels:** `orders`, `location`, `priority:medium`
**Branch:** `feature/location-listing`

**Descrição:**
Implementar listagem de encomendas próximas ao entregador usando fórmula de Haversine.

**Tasks:**
- [x] Implementar fórmula de Haversine
- [x] Criar endpoint GET /orders/nearby
- [x] Aceitar parâmetros lat/lon
- [x] Filtrar por distância máxima (10km default)
- [ ] Otimizar query para DynamoDB (GSI)
- [ ] Adicionar testes unitários

**Endpoint:**
- `GET /api/orders/nearby?lat=X&lon=Y`

---

### #13 - Password Change - Alteração de Senha
**Labels:** `users`, `security`, `priority:medium`
**Branch:** `feature/password-change`

**Descrição:**
Implementar funcionalidade de alteração de senha (somente admin).

**Tasks:**
- [x] Criar endpoint POST /users/:id/change-password
- [x] Validar que é admin
- [x] Hash da nova senha
- [ ] Validar força da senha
- [ ] Adicionar testes unitários

**Endpoint:**
- `POST /api/users/:id/change-password` (Admin)

---

### #14 - API Gateway - Proxy de Requisições
**Labels:** `gateway`, `proxy`, `priority:medium`
**Branch:** `feature/api-gateway`

**Descrição:**
Implementar API Gateway para rotear requisições aos microserviços.

**Tasks:**
- [x] Criar módulo NestJS api-gateway
- [x] Implementar proxy para users-service
- [x] Implementar proxy para orders-service
- [x] Implementar proxy para recipients-service
- [ ] Adicionar rate limiting
- [ ] Adicionar circuit breaker
- [ ] Adicionar health check
- [ ] Adicionar testes e2e

---

### #15 - Testes Unitários e E2E
**Labels:** `testing`, `priority:medium`
**Branch:** `feature/tests`

**Descrição:**
Implementar testes unitários e end-to-end para todos os serviços.

**Tasks:**
- [ ] Testes unitários para UsersService
- [ ] Testes unitários para AuthService
- [ ] Testes unitários para OrdersService
- [ ] Testes unitários para RecipientsService
- [ ] Testes unitários para NotificationsService
- [ ] Testes e2e para auth flow
- [ ] Testes e2e para order flow
- [ ] Testes e2e para RBAC
- [ ] Configurar CI/CD

---

### #16 - Integração com DynamoDB
**Labels:** `database`, `dynamodb`, `priority:high`
**Branch:** `feature/dynamodb-integration`

**Descrição:**
Integrar todos os serviços com DynamoDB substituindo os repositórios em memória.

**Tasks:**
- [ ] Criar UserRepository com DynamoDB
- [ ] Criar OrderRepository com DynamoDB
- [ ] Criar RecipientRepository com DynamoDB
- [ ] Configurar GSI para queries por CPF
- [ ] Configurar GSI para queries por localização
- [ ] Adicionar testes de integração

---

### #17 - Integração com Serviço Externo de Upload
**Labels:** `upload`, `integration`, `priority:low`
**Branch:** `feature/upload-integration`

**Descrição:**
Integrar com serviço externo (AWS S3) para upload de fotos de entrega.

**Tasks:**
- [ ] Criar UploadService
- [ ] Implementar upload para S3
- [ ] Validar tipo de arquivo
- [ ] Validar tamanho máximo
- [ ] Gerar URL pública da foto

---

### #18 - Documentação da API com Swagger
**Labels:** `documentation`, `swagger`, `priority:low`
**Branch:** `feature/swagger-docs`

**Descrição:**
Adicionar documentação Swagger/OpenAPI para todos os serviços.

**Tasks:**
- [ ] Configurar Swagger no API Gateway
- [ ] Adicionar decorators @ApiTags, @ApiOperation
- [ ] Documentar todos os endpoints
- [ ] Documentar schemas de request/response
- [ ] Adicionar exemplos
