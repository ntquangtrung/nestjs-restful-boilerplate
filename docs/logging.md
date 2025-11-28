# Logging Flow

This document explains how logging works in the NestJS application and how logs flow to Grafana for visualization.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              LOGGING FLOW                                    │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   NestJS    │────▶│   Docker    │────▶│  Promtail   │────▶│    Loki     │
│  App (Pino) │     │   stdout    │     │ (collector) │     │  (storage)  │
└─────────────┘     └─────────────┘     └─────────────┘     └─────────────┘
                                                                   │
                                                                   ▼
                                                            ┌─────────────┐
                                                            │   Grafana   │
                                                            │    (UI)     │
                                                            └─────────────┘
```

## Components

### 1. NestJS Application (Pino Logger)

**File:** `src/modules/logger/logger.module.ts`

The application uses [nestjs-pino](https://github.com/iamolegga/nestjs-pino) for structured JSON logging.

```typescript
PinoLoggerModule.forRoot({
  pinoHttp: {
    level: config.debug ? 'debug' : 'info',
    // Pretty print in development, JSON in production
    transport: config.env === 'development' ? { target: 'pino-pretty' } : undefined,
  },
})
```

**Log Output Format (Production):**
```json
{
  "level": 30,
  "time": 1764574790152,
  "pid": 1,
  "hostname": "container-id",
  "req": {
    "id": "req-16",
    "method": "GET",
    "url": "/api/users"
  },
  "res": {
    "statusCode": 200
  },
  "responseTime": 11,
  "msg": "request completed"
}
```

**Log Levels:**
| Level | Value | Description |
|-------|-------|-------------|
| fatal | 60 | Application crash |
| error | 50 | Error conditions |
| warn | 40 | Warning conditions |
| info | 30 | Informational messages |
| debug | 20 | Debug messages |
| trace | 10 | Trace messages |

**Filtered Endpoints:**
The following paths are excluded from automatic request logging to reduce noise:
- `/health`
- `/health/ready`
- `/metrics`

### 2. Docker Container Logs

Docker captures all stdout/stderr from the NestJS container and stores them in JSON format on the **host machine** at:
```
/var/lib/docker/containers/<container-id>/<container-id>-json.log
```

Docker wraps each log line:
```json
{
  "log": "{\"level\":30,\"time\":1764574790152,...}\n",
  "stream": "stdout",
  "time": "2025-12-01T07:26:30.152Z"
}
```

**Docker Log Rotation:**

Docker daemon logs are stored separately from Loki and require their own rotation configuration. All containers are configured with log rotation to prevent disk exhaustion:

```yaml
logging:
  driver: 'json-file'
  options:
    max-size: '50m'
    max-file: '5'
```

| Setting | Value | Purpose |
|---------|-------|---------|
| `driver` | json-file | Default Docker logging driver |
| `max-size` | 50m | Maximum size per log file |
| `max-file` | 5 | Number of rotated files to keep |

**Storage per container:** 50MB x 5 files = **250MB max**

This is configured in both `docker-compose.prod.yml` and `docker-compose.monitoring.yml`.

**Why Both Loki and Docker Retention?**

```
┌─────────────────────────────────────────────────────────────────┐
│                    TWO SEPARATE LOG STORES                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Container stdout ──┬──► Docker Daemon ──► /var/lib/docker/...  │
│                     │    (host machine)    Max: 250MB/container │
│                     │                                            │
│                     └──► Promtail ──► Loki ──► /loki/chunks     │
│                          (via socket)   Retention: 14 days       │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

Both need retention configured because they are independent storage systems.

### 3. Promtail (Log Collector)

**File:** `monitoring/promtail/promtail-config.yml`

Promtail collects logs from Docker containers via the Docker socket API.

```yaml
scrape_configs:
  - job_name: docker
    docker_sd_configs:
      - host: unix:///var/run/docker.sock
        refresh_interval: 5s

positions:
  filename: /promtail/positions.yaml  # Persistent position tracking
```

**How it works:**
1. Connects to Docker socket (`/var/run/docker.sock`)
2. Discovers running containers automatically
3. Streams logs from each container
4. Adds labels (container name, service name)
5. Pushes logs to Loki
6. **Stores read positions** in a persistent volume to survive restarts

**Labels added:**
- `container` - Container name (e.g., `nestjs-app-prod`)
- `stream` - Log stream (`stdout` or `stderr`)
- `service` - Docker Compose service name

**Position Tracking:**
Promtail uses a positions file to remember where it stopped reading logs. This is stored in a Docker volume (`promtail-data`) to persist across container restarts. Without this, logs may be lost or duplicated after restarts.

### 4. Loki (Log Storage)

**File:** `monitoring/loki/loki-config.yml`

Loki stores and indexes logs for efficient querying.

```yaml
server:
  http_listen_port: 3100

storage_config:
  filesystem:
    directory: /loki/chunks
```

**Features:**
- Label-based indexing (not full-text)
- Efficient storage with chunks
- LogQL query language
- Automatic log retention and cleanup

**Log Retention:**

Logs are automatically deleted after 14 days to manage disk usage:

```yaml
limits_config:
  retention_period: 336h  # 14 days

compactor:
  retention_enabled: true
  retention_delete_delay: 2h
  compaction_interval: 10m
```

| Setting | Value | Purpose |
|---------|-------|---------|
| `retention_period` | 336h (14 days) | Logs older than this are deleted |
| `retention_enabled` | true | Enables automatic cleanup |
| `retention_delete_delay` | 2h | Wait before physical deletion |
| `compaction_interval` | 10m | How often to check for expired logs |

**Storage Lifecycle:**
```
Log ingested → Stored in chunks → 14 days pass → Marked for deletion → Deleted after 2h delay
```

### 5. Grafana (Visualization)

**Files:**
- `monitoring/grafana/provisioning/datasources/datasources.yml`
- `monitoring/grafana/dashboards/nestjs-dashboard.json`

Grafana queries Loki to display logs.

**Datasource Configuration:**
```yaml
datasources:
  - name: Loki
    type: loki
    url: http://loki:3100
    uid: loki
```

## Querying Logs

### In Grafana Explore

1. Go to `http://localhost:3001`
2. Navigate to **Explore** (compass icon)
3. Select **Loki** datasource

### LogQL Examples

**All application logs:**
```logql
{container="nestjs-app-prod"}
```

**Error logs only:**
```logql
{container="nestjs-app-prod"} |= "error"
```

**Filter by log level:**
```logql
{container="nestjs-app-prod"} | json | level >= 50
```

**Search for specific text:**
```logql
{container="nestjs-app-prod"} |= "user" |= "created"
```

**Logs with response time > 100ms:**
```logql
{container="nestjs-app-prod"} | json | responseTime > 100
```

**Nginx access logs:**
```logql
{container="nginx-prod"}
```

## Network Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    Docker Network: nestjs-app-network           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐                                               │
│  │ nestjs-app   │──── stdout ────┐                              │
│  │   :3000      │                │                              │
│  └──────────────┘                │                              │
│                                  ▼                              │
│                           ┌──────────────┐                      │
│                           │  promtail    │                      │
│                           │   :9080      │                      │
│                           └──────┬───────┘                      │
│                                  │                              │
│                                  │ HTTP POST                    │
│                                  │ /loki/api/v1/push            │
│                                  ▼                              │
│                           ┌──────────────┐                      │
│                           │    loki      │                      │
│                           │   :3100      │                      │
│                           └──────┬───────┘                      │
│                                  │                              │
│                                  │ Query                        │
│                                  ▼                              │
│                           ┌──────────────┐                      │
│                           │   grafana    │◀──── User            │
│                           │   :3001      │                      │
│                           └──────────────┘                      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Configuration Files Summary

| Component | File | Purpose |
|-----------|------|---------|
| NestJS Logger | `src/modules/logger/logger.module.ts` | Pino configuration |
| Promtail | `monitoring/promtail/promtail-config.yml` | Log collection |
| Loki | `monitoring/loki/loki-config.yml` | Log storage |
| Grafana Datasource | `monitoring/grafana/provisioning/datasources/datasources.yml` | Loki connection |
| Grafana Dashboard | `monitoring/grafana/dashboards/nestjs-dashboard.json` | Log visualization |

## Troubleshooting

### Logs not appearing in Grafana

1. **Check Promtail is running:**
   ```bash
   docker logs promtail
   ```

2. **Check Loki is receiving logs:**
   ```bash
   curl http://localhost:3100/ready
   ```

3. **Verify container labels:**
   ```bash
   docker inspect nestjs-app-prod | grep -A 10 Labels
   ```

4. **Check Promtail targets:**
   ```bash
   curl http://localhost:9080/targets
   ```

### Log filtering not working

The `autoLogging.ignore` function in `logger.module.ts` uses `FastifyRequest.originalUrl` to filter paths. If filtering isn't working:

1. Check the request type being passed to the ignore function
2. Verify the path matching logic
3. Ensure the app is rebuilt after changes

### High log volume

To reduce log volume:
1. Add more paths to `IGNORED_PATHS` in `logger.module.ts`
2. Increase log level to `warn` in production
3. Configure Loki retention policies
