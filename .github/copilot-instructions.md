# NestJS RESTful Boilerplate - AI Coding Agent Instructions

## Project Overview

Production-ready NestJS API boilerplate using **Fastify** (not Express), with integrated monitoring stack (Prometheus, Grafana).

## Critical Requirements

- **Node.js**: >= 22 (see [package.json](../package.json#L7-L9))
- **Package Manager**: Always use `yarn` (never npm/pnpm)
- **TypeScript**: Strict mode enabled - avoid `any`, use explicit types
- **Platform**: Fastify adapter, NOT Express (all middleware must be Fastify-compatible)

## Architecture Patterns

### Import Path Alias

Use `@/` alias for all imports within `src/`:

```typescript
import { config } from "@/config";
import { Users } from "@/modules/users/entities/user.entity";
```

Configured via [tsconfig.json](../tsconfig.json#L17-L19) `paths: { "@/*": ["src/*"] }`

### Configuration System

- Environment-specific config: [development.config.ts](../src/config/development.config.ts) / [production.config.ts](../src/config/production.config.ts)
- Single `config` export from [src/config/index.ts](../src/config/index.ts) loaded globally
- Access via: `import { config } from "@/config"`
- Type definition: [AppConfig](../src/config/interface.ts)

### Entity Pattern

All entities extend [BaseEntity](../src/database/abstract/baseEntity.ts) providing:

- `id` (UUID primary key)
- `createdAt` / `updatedAt` timestamps

Example: [Users entity](../src/modules/users/entities/user.entity.ts)

### DTO Response Pattern

Use `class-transformer` for response serialization:

- `@Expose()` for fields to include
- `@Exclude()` for fields to hide (passwords, timestamps)
- Example: [UserResponseDto](../src/modules/users/dto/user-response.dto.ts)

Global interceptor in [main.ts](../src/main.ts#L39-L43) applies `ClassSerializerInterceptor` with `excludeExtraneousValues: true`.

### Validation

Global `ValidationPipe` configured in [main.ts](../src/main.ts#L33-L38):

- `transform: true` - auto-transform to DTO classes
- `whitelist: true` - strip unknown fields
- `forbidNonWhitelisted: true` - reject extra fields

### Authentication

JWT-based auth with cookie storage:

- Login sets `access_token` httpOnly cookie (see [auth.controller.ts](../src/modules/auth/auth.controller.ts#L20-L25))
- Guards: `LocalAuthGuard` (login), `JwtAuthGuard` (protected routes)
- Strategies in [src/modules/auth/strategies/](../src/modules/auth/strategies/)

### API Versioning

URI-based versioning enabled (v1 default):

```typescript
@Controller({ path: 'users', version: '1' }) // /api/v1/users
```

### Global Prefix

All routes prefixed with `/api/` **except**: `/health`, `/health/ready`, `/metrics`

## Database & Migrations

### TypeORM Setup

- DataSource: [src/database/data-source.ts](../src/database/data-source.ts)
- Naming strategy: SnakeNamingStrategy (auto-converts camelCase to snake_case)
- Migrations in [src/database/migrations/](../src/database/migrations/)

### Migration Commands

```bash
# Generate migration
yarn migration:generate

# Run migrations (local)
yarn migration:run

# Run migrations (production)
yarn migration:run:prod

# Revert last migration
yarn migration:revert
```

In Docker: `yarn migration:generate:docker`

## Development Workflows

### Local Development

```bash
yarn install              # Install dependencies
yarn start:dev            # Hot reload dev server (port 3000)
yarn build                # Build for production
yarn lint                 # ESLint with auto-fix
```

### Docker Development

```bash
yarn docker:dev           # Start app + MySQL
yarn docker:dev:down      # Stop and cleanup volumes
```

### Docker Production (with monitoring)

```bash
yarn docker:prod          # Full stack: app + Nginx + monitoring
```

**Access points**:

- API: http://localhost:3002
- Grafana: http://localhost:3001
- Prometheus: http://localhost:9090

## Production-Only Features

Conditionally enabled when `config.env === "production"` (see [main.ts](../src/main.ts#L46-L63)):

- Helmet (security headers)
- Compression
- Rate limiting (100 req/min, excludes health/metrics)

## Key Files Reference

- **Entry point**: [src/main.ts](../src/main.ts)
- **App module**: [src/modules/app/app.module.ts](../src/modules/app/app.module.ts)
- **Config**: [src/config/](../src/config/)
- **Entities**: [src/modules/\*/entities/](../src/modules/users/entities/)
- **Monitoring**: [monitoring/](../monitoring/) (Prometheus, Grafana configs)

## Common Gotchas

1. **Fastify not Express**: Use Fastify-specific plugins (`@fastify/*`), not Express middleware
2. **Type augmentation**: Fastify request typing via [global.d.ts](../src/global.d.ts) - use `FastifyRequestWithContext<T>`
3. **Cookie handling**: Use `@fastify/cookie` plugin, access via `req.cookies`
4. **Database queries**: TypeORM with snake_case naming strategy - `userName` becomes `user_name` in DB
5. **Response DTOs**: Must use `@Expose()` explicitly when `excludeExtraneousValues: true`

## Testing

Structure defined but not implemented - follow NestJS testing conventions when adding tests.
