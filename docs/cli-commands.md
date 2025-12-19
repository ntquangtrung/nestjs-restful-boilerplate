# CLI Commands Reference

## Docker Commands

### Development Mode

```bash
# Start all services (app + MySQL) in development mode
yarn docker:dev

# Or using docker compose directly
docker compose up -d --build

# Start with logs visible in terminal
docker compose up --build

# View logs of all services
docker compose logs -f

# View logs of specific service
docker compose logs -f nestjs-app
docker compose logs -f mysql

# Stop all services
yarn docker:dev:down

# Or using docker compose directly
docker compose down

# Stop and remove volumes (clean database)
docker compose down -v
```

### Production Mode

```bash
# Start production services (app + nginx + monitoring)
yarn docker:prod

# Or using docker compose directly
docker compose -f docker-compose.prod.yml -f docker-compose.monitoring.yml up -d --build

# Start with logs visible
docker compose -f docker-compose.prod.yml -f docker-compose.monitoring.yml up --build

# View logs
docker compose -f docker-compose.prod.yml -f docker-compose.monitoring.yml logs -f

# View logs of specific service
docker compose -f docker-compose.prod.yml -f docker-compose.monitoring.yml logs -f nestjs-app
docker compose -f docker-compose.prod.yml -f docker-compose.monitoring.yml logs -f nginx

# Stop production services
yarn docker:prod:down

# Or using docker compose directly
docker compose -f docker-compose.prod.yml -f docker-compose.monitoring.yml down
```

### Docker Utility Commands

```bash
# Execute command inside running container
docker compose exec nestjs-app sh

# Run migrations inside container
docker compose exec nestjs-app yarn migration:run

# Generate migration inside container
yarn migration:generate:docker

# Check container status
docker compose ps

# Restart a specific service
docker compose restart nestjs-app

# Rebuild a specific service
docker compose up -d --build nestjs-app

# View container resource usage
docker stats
```

---

## NestJS CLI Commands

### Generate Resources

```bash
# Generate a complete CRUD resource (module, controller, service, DTOs, entities)
nest g resource <name>
# Example: nest g resource users

# Generate resource without spec files
nest g resource <name> --no-spec
```

### Generate Individual Components

```bash
# Generate a module
nest g module <name>
# Example: nest g module users

# Generate a controller
nest g controller <name>
# Example: nest g controller users

# Generate a service (provider)
nest g service <name>
# Example: nest g service users

# Generate a provider
nest g provider <name>
# Example: nest g provider auth

# Generate a middleware
nest g middleware <name>
# Example: nest g middleware logger

# Generate a guard
nest g guard <name>
# Example: nest g guard auth

# Generate an interceptor
nest g interceptor <name>
# Example: nest g interceptor transform

# Generate a filter (exception filter)
nest g filter <name>
# Example: nest g filter http-exception

# Generate a pipe
nest g pipe <name>
# Example: nest g pipe validation

# Generate a decorator
nest g decorator <name>
# Example: nest g decorator user

# Generate a gateway (WebSocket)
nest g gateway <name>
# Example: nest g gateway events

# Generate a class
nest g class <name>
# Example: nest g class user.entity

# Generate an interface
nest g interface <name>
# Example: nest g interface user
```

### Generator Options

```bash
# Skip generating spec/test files
nest g <schematic> <name> --no-spec

# Generate in a specific directory
nest g controller users --path modules

# Dry run (preview without creating files)
nest g <schematic> <name> --dry-run

# Flat structure (no subdirectory)
nest g <schematic> <name> --flat
```

---

## TypeORM Migration Commands

### Local Development

```bash
# Generate a new migration based on entity changes
yarn migration:generate

# Run pending migrations
yarn migration:run

# Revert last migration
yarn migration:revert

# Show migration status
yarn migration:show
```

### Production

```bash
# Run migrations in production
yarn migration:run:prod

# Revert migration in production
yarn migration:revert:prod

# Show migration status in production
yarn migration:show:prod
```

### Inside Docker Container

```bash
# Generate migration inside container
yarn migration:generate:docker

# Or manually
docker compose exec nestjs-app yarn migration:generate
docker compose exec nestjs-app yarn migration:run
```

---

## Development Commands

```bash
# Install dependencies
yarn

# Start in development mode (with hot reload)
yarn start:dev

# Start in debug mode
yarn start:debug

# Build the project
yarn build

# Build for production
yarn build:prod

# Start in production mode (requires build first)
yarn start:prod

# Run linter
yarn lint

# Format code
yarn format

# Run tests
yarn test
```
