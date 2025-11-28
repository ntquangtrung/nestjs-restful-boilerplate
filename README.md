# NestJS RESTful Boilerplate

A NestJS boilerplate designed for building RESTful APIs with production-ready logging and monitoring.

## Features

- **RESTful API** - Built with Fastify adapter for high performance
- **Production Logging** - Structured JSON logging with Pino
- **Monitoring Stack** - Prometheus metrics + Grafana dashboards
- **Log Aggregation** - Loki + Promtail for centralized logging
- **Health Checks** - Readiness and liveness endpoints
- **Docker Ready** - Production and monitoring compose files
- **Rate Limiting** - Built-in request throttling
- **CORS** - Configurable cross-origin support

## Quick Start

### Prerequisites

- Node.js >= 22
- Yarn
- Docker & Docker Compose

### Development

```bash
# Install dependencies
yarn install

# Start development server
yarn start:dev
```

### Production (Docker)

```bash
# Start application
docker compose -f docker-compose.prod.yml up -d --build

# Start with monitoring (Prometheus, Grafana, Loki)
docker compose -f docker-compose.prod.yml -f docker-compose.monitoring.yml up -d --build
```

### Access Points

| Service | URL | Description |
|---------|-----|-------------|
| Application | http://localhost:3002 | Main API (via Nginx) |
| Health Check | http://localhost:3002/health | Application health |
| Metrics | http://localhost:3002/metrics | Prometheus metrics |
| Grafana | http://localhost:3001 | Monitoring dashboard |
| Prometheus | http://localhost:9090 | Metrics database |

## Project Structure

```
src/
├── config/           # Configuration files
├── modules/
│   ├── app/          # Main application module
│   ├── health/       # Health check endpoints
│   ├── logger/       # Pino logger configuration
│   └── metrics/      # Prometheus metrics
monitoring/
├── grafana/          # Grafana dashboards & provisioning
├── loki/             # Loki log storage config
├── prometheus/       # Prometheus scrape config
└── promtail/         # Log collector config
docs/
├── logging.md        # Logging architecture
└── grafana-dashboard.md  # Dashboard guide
```

## Documentation

- [Logging Flow](docs/logging.md) - How logs flow from app to Grafana
- [Grafana Dashboard](docs/grafana-dashboard.md) - Dashboard panels explained

## Scripts

```bash
yarn start:dev    # Development with hot reload
yarn start:prod   # Production mode
yarn build        # Build for production
yarn test         # Run tests
yarn lint         # Lint code
```

## Environment Variables

Copy `.env.example` to `.env` or `.env.prod` for production:

```bash
cp .env.example .env.prod
```

## Log Retention

| Storage | Retention | Location |
|---------|-----------|----------|
| Loki | 14 days | Docker volume |
| Docker daemon | 250MB/container | Host machine |

## License

MIT
