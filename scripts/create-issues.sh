#!/bin/bash

# Script para criar issues no GitHub usando gh CLI
# Uso: ./scripts/create-issues.sh

echo "Creating GitHub issues for FastFeet project..."

# Issue 1
gh issue create \
  --title "Setup do Mono-repo com GitFlow" \
  --label "infrastructure,priority:high" \
  --body "Configurar a estrutura inicial do mono-repo com npm workspaces e GitFlow.

**Tasks:**
- [x] Criar estrutura de diretórios (apps/, packages/)
- [x] Configurar npm workspaces no package.json root
- [x] Criar tsconfig base e por serviço
- [x] Configurar branch develop no GitFlow
- [x] Adicionar .gitignore e .env.example"

# Issue 2
gh issue create \
  --title "Docker Compose - DynamoDB + RabbitMQ" \
  --label "infrastructure,docker,priority:high" \
  --body "Configurar Docker Compose com DynamoDB Local e RabbitMQ com management UI.

**Tasks:**
- [x] Criar docker-compose.yml com DynamoDB Local
- [x] Adicionar DynamoDB Admin para visualização
- [x] Configurar RabbitMQ com management plugin
- [x] Criar script de inicialização das tabelas
- [x] Configurar volumes persistentes

**Critérios de Aceitação:**
- \`docker-compose up -d\` sobe todos os serviços
- DynamoDB acessível em localhost:8000
- RabbitMQ management em localhost:15672"

# Issue 3
gh issue create \
  --title "Core Package - Domain Entities e DTOs" \
  --label "ddd,core,priority:high" \
  --body "Criar o package compartilhado com entidades de domínio, DTOs e enums seguindo DDD.

**Tasks:**
- [x] Criar enum UserRole (admin, delivery)
- [x] Criar enum OrderStatus (waiting, picked_up, delivered, returned)
- [x] Criar entidade User
- [x] Criar entidade Order
- [x] Criar entidade Recipient
- [x] Criar DTOs para todas as operações
- [x] Criar interface DomainEvent"

# Issue 4
gh issue create \
  --title "Auth Package - JWT e Password Hashing" \
  --label "auth,security,priority:high" \
  --body "Criar package compartilhado com utilitários de autenticação.

**Tasks:**
- [x] Implementar hashPassword com bcrypt
- [x] Implementar comparePassword com bcrypt
- [x] Implementar generateToken com JWT
- [x] Implementar verifyToken com JWT
- [x] Configurar tipos JwtPayload"

# Issue 5
gh issue create \
  --title "Users Service - CRUD de Usuários" \
  --label "users,crud,priority:high" \
  --body "Implementar o microserviço de usuários com operações CRUD.

**Tasks:**
- [x] Criar módulo NestJS users-service
- [x] Implementar UsersService com CRUD
- [x] Implementar UsersController com rotas
- [x] Validar CPF único
- [x] Hash de senha na criação
- [ ] Integrar com DynamoDB
- [ ] Adicionar testes unitários

**Endpoints:**
- \`POST /api/users\` - Criar usuário (Admin)
- \`GET /api/users\` - Listar usuários (Admin)
- \`GET /api/users/:id\` - Buscar usuário (Admin)
- \`PATCH /api/users/:id\` - Atualizar usuário (Admin)
- \`DELETE /api/users/:id\` - Deletar usuário (Admin)"

# Issue 6
gh issue create \
  --title "Autenticação - Login com CPF e Senha" \
  --label "auth,login,priority:high" \
  --body "Implementar endpoint de login com CPF e senha, retornando JWT.

**Tasks:**
- [x] Criar AuthModule
- [x] Criar AuthService com validação
- [x] Criar AuthController com POST /login
- [x] Validar CPF e senha
- [x] Gerar JWT token com payload (sub, cpf, role)
- [ ] Adicionar testes unitários
- [ ] Adicionar testes e2e

**Endpoint:**
- \`POST /api/auth/login\` - Login com CPF e senha"

# Issue 7
gh issue create \
  --title "RBAC - Guards e Decorators de Autorização" \
  --label "auth,rbac,security,priority:high" \
  --body "Implementar sistema de autorização baseado em roles (RBAC).

**Tasks:**
- [x] Criar decorator @Roles()
- [x] Criar JwtAuthGuard
- [x] Criar RolesGuard
- [x] Proteger rotas de admin
- [x] Proteger rotas de entregador
- [ ] Adicionar testes unitários

**Regras:**
- Admin: acesso total
- Delivery: acesso apenas às suas entregas"

# Issue 8
gh issue create \
  --title "Orders Service - CRUD de Encomendas" \
  --label "orders,crud,priority:high" \
  --body "Implementar o microserviço de encomendas com operações CRUD.

**Tasks:**
- [x] Criar módulo NestJS orders-service
- [x] Implementar OrdersService com CRUD
- [x] Implementar OrdersController com rotas
- [x] Validar recipientId existente
- [ ] Integrar com DynamoDB
- [ ] Adicionar testes unitários

**Endpoints:**
- \`POST /api/orders\` - Criar encomenda (Admin)
- \`GET /api/orders\` - Listar encomendas
- \`GET /api/orders/:id\` - Buscar encomenda
- \`PATCH /api/orders/:id\` - Atualizar encomenda (Admin)
- \`DELETE /api/orders/:id\` - Deletar encomenda (Admin)"

# Issue 9
gh issue create \
  --title "Order Status Flow - Fluxo de Status" \
  --label "orders,business-rules,priority:high" \
  --body "Implementar o fluxo de status das encomendas com regras de negócio.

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
\`\`\`
WAITING → PICKED_UP → DELIVERED
                      ↓
                   RETURNED
\`\`\`"

# Issue 10
gh issue create \
  --title "Recipients Service - CRUD de Destinatários" \
  --label "recipients,crud,priority:medium" \
  --body "Implementar o microserviço de destinatários com operações CRUD.

**Tasks:**
- [x] Criar módulo NestJS recipients-service
- [x] Implementar RecipientsService com CRUD
- [x] Implementar RecipientsController com rotas
- [x] Validar endereço completo
- [ ] Integrar com DynamoDB
- [ ] Adicionar testes unitários

**Endpoints:**
- \`POST /api/recipients\` - Criar destinatário (Admin)
- \`GET /api/recipients\` - Listar destinatários (Admin)
- \`GET /api/recipients/:id\` - Buscar destinatário (Admin)
- \`PATCH /api/recipients/:id\` - Atualizar destinatário (Admin)
- \`DELETE /api/recipients/:id\` - Deletar destinatário (Admin)"

# Issue 11
gh issue create \
  --title "Notifications Service - Eventos RabbitMQ" \
  --label "notifications,rabbitmq,events,priority:medium" \
  --body "Implementar serviço de notificações que escuta eventos do RabbitMQ.

**Tasks:**
- [x] Criar módulo NestJS notifications-service
- [x] Configurar conexão com RabbitMQ
- [x] Criar consumer para order.status_changed
- [x] Implementar envio de email (mock)
- [x] Implementar envio de SMS (mock)
- [ ] Integrar com serviço real de email
- [ ] Adicionar testes unitários

**Eventos:**
- \`order.status_changed\` - Notificar destinatário"

# Issue 12
gh issue create \
  --title "Location Based Listing - Listagem por Proximidade" \
  --label "orders,location,priority:medium" \
  --body "Implementar listagem de encomendas próximas ao entregador usando fórmula de Haversine.

**Tasks:**
- [x] Implementar fórmula de Haversine
- [x] Criar endpoint GET /orders/nearby
- [x] Aceitar parâmetros lat/lon
- [x] Filtrar por distância máxima (10km default)
- [ ] Otimizar query para DynamoDB (GSI)
- [ ] Adicionar testes unitários

**Endpoint:**
- \`GET /api/orders/nearby?lat=X&lon=Y\`"

# Issue 13
gh issue create \
  --title "Password Change - Alteração de Senha" \
  --label "users,security,priority:medium" \
  --body "Implementar funcionalidade de alteração de senha (somente admin).

**Tasks:**
- [x] Criar endpoint POST /users/:id/change-password
- [x] Validar que é admin
- [x] Hash da nova senha
- [ ] Validar força da senha
- [ ] Adicionar testes unitários

**Endpoint:**
- \`POST /api/users/:id/change-password\` (Admin)"

# Issue 14
gh issue create \
  --title "API Gateway - Proxy de Requisições" \
  --label "gateway,proxy,priority:medium" \
  --body "Implementar API Gateway para rotear requisições aos microserviços.

**Tasks:**
- [x] Criar módulo NestJS api-gateway
- [x] Implementar proxy para users-service
- [x] Implementar proxy para orders-service
- [x] Implementar proxy para recipients-service
- [ ] Adicionar rate limiting
- [ ] Adicionar circuit breaker
- [ ] Adicionar health check
- [ ] Adicionar testes e2e"

# Issue 15
gh issue create \
  --title "Testes Unitários e E2E" \
  --label "testing,priority:medium" \
  --body "Implementar testes unitários e end-to-end para todos os serviços.

**Tasks:**
- [ ] Testes unitários para UsersService
- [ ] Testes unitários para AuthService
- [ ] Testes unitários para OrdersService
- [ ] Testes unitários para RecipientsService
- [ ] Testes unitários para NotificationsService
- [ ] Testes e2e para auth flow
- [ ] Testes e2e para order flow
- [ ] Testes e2e para RBAC
- [ ] Configurar CI/CD"

# Issue 16
gh issue create \
  --title "Integração com DynamoDB" \
  --label "database,dynamodb,priority:high" \
  --body "Integrar todos os serviços com DynamoDB substituindo os repositórios em memória.

**Tasks:**
- [ ] Criar UserRepository com DynamoDB
- [ ] Criar OrderRepository com DynamoDB
- [ ] Criar RecipientRepository com DynamoDB
- [ ] Configurar GSI para queries por CPF
- [ ] Configurar GSI para queries por localização
- [ ] Adicionar testes de integração"

# Issue 17
gh issue create \
  --title "Integração com Serviço Externo de Upload" \
  --label "upload,integration,priority:low" \
  --body "Integrar com serviço externo (AWS S3) para upload de fotos de entrega.

**Tasks:**
- [ ] Criar UploadService
- [ ] Implementar upload para S3
- [ ] Validar tipo de arquivo
- [ ] Validar tamanho máximo
- [ ] Gerar URL pública da foto"

# Issue 18
gh issue create \
  --title "Documentação da API com Swagger" \
  --label "documentation,swagger,priority:low" \
  --body "Adicionar documentação Swagger/OpenAPI para todos os serviços.

**Tasks:**
- [ ] Configurar Swagger no API Gateway
- [ ] Adicionar decorators @ApiTags, @ApiOperation
- [ ] Documentar todos os endpoints
- [ ] Documentar schemas de request/response
- [ ] Adicionar exemplos"

echo "All issues created successfully!"
