# Grafana Dashboard Guide

This document explains each section and panel in the NestJS Application Dashboard.

## Dashboard Overview

**URL:** `http://localhost:3001`
**Dashboard:** NestJS Application Dashboard
**Refresh Rate:** Every 10 seconds
**Default Time Range:** Last 1 hour

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        NestJS Application Dashboard                          │
├─────────────────────────────────────────────────────────────────────────────┤
│ Section 1: Application Overview                                              │
│ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐                       │
│ │ App  │ │Uptime│ │Memory│ │ Heap │ │Active│ │Active│                       │
│ │Status│ │      │ │Usage │ │ Used │ │Handle│ │ Req  │                       │
│ └──────┘ └──────┘ └──────┘ └──────┘ └──────┘ └──────┘                       │
├─────────────────────────────────────────────────────────────────────────────┤
│ Section 2: Node.js Runtime                                                   │
│ ┌─────────────────────────┐ ┌─────────────────────────┐                     │
│ │    Memory Usage         │ │      CPU Usage          │                     │
│ │    (Time Series)        │ │     (Time Series)       │                     │
│ └─────────────────────────┘ └─────────────────────────┘                     │
├─────────────────────────────────────────────────────────────────────────────┤
│ Section 3: Application Logs                                                  │
│ ┌───────────────────────────────────────────────────────────────────────┐   │
│ │                    NestJS Application Logs                             │   │
│ └───────────────────────────────────────────────────────────────────────┘   │
│ ┌───────────────────────────────────────────────────────────────────────┐   │
│ │                    Nginx Access Logs                                   │   │
│ └───────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Section 1: Application Overview

Quick health indicators showing the current state of your application at a glance.

### 1.1 App Status

| Property        | Value              |
| --------------- | ------------------ |
| **Type**        | Stat               |
| **Query**       | `up{job="nestjs"}` |
| **Data Source** | Prometheus         |

**Purpose:**
Shows whether the NestJS application is reachable by Prometheus.

**Values:**

- `1` (Green) → Application is UP and responding
- `0` (Red) → Application is DOWN or unreachable

**When to worry:**
If this shows red/0, the application has crashed or is not responding to health checks.

---

### 1.2 Uptime

| Property  | Value                                               |
| --------- | --------------------------------------------------- |
| **Type**  | Stat                                                |
| **Query** | `time() - process_start_time_seconds{job="nestjs"}` |
| **Unit**  | Seconds                                             |

**Purpose:**
Shows how long the application has been running since the last restart.

**What it tells you:**

- Short uptime after deployment = normal
- Short uptime without deployment = unexpected restarts (investigate!)
- Long uptime = stable application

---

### 1.3 Memory Usage (RSS)

| Property  | Value                                         |
| --------- | --------------------------------------------- |
| **Type**  | Stat                                          |
| **Query** | `process_resident_memory_bytes{job="nestjs"}` |
| **Unit**  | Bytes                                         |

**Purpose:**
Shows the Resident Set Size (RSS) - the actual physical memory used by the process.

**Thresholds:**

- 🟢 Green: < 100 MB
- 🟡 Yellow: 100-200 MB
- 🔴 Red: > 200 MB

**What it tells you:**

- Increasing over time = potential memory leak
- Stable = healthy application
- Spikes = heavy processing or large requests

---

### 1.4 Heap Used

| Property  | Value                                       |
| --------- | ------------------------------------------- |
| **Type**  | Stat                                        |
| **Query** | `nodejs_heap_size_used_bytes{job="nestjs"}` |
| **Unit**  | Bytes                                       |

**Purpose:**
Shows V8 JavaScript heap memory currently in use.

**Thresholds:**

- 🟢 Green: < 50 MB
- 🟡 Yellow: 50-100 MB
- 🔴 Red: > 100 MB

**What it tells you:**

- This is where JavaScript objects live
- Growing continuously = memory leak in your code
- Sudden drops = garbage collection ran

---

### 1.5 Active Handles

| Property  | Value                                       |
| --------- | ------------------------------------------- |
| **Type**  | Stat                                        |
| **Query** | `nodejs_active_handles_total{job="nestjs"}` |
| **Unit**  | Count                                       |

**Purpose:**
Shows the number of active libuv handles (open resources).

**What are handles?**

- Open sockets (HTTP connections, database)
- Timers (setTimeout, setInterval)
- File descriptors
- Child processes

**What it tells you:**

- High count = many open connections/resources
- Growing without traffic = resource leak
- Normal range: 10-100 depending on your app

---

### 1.6 Active Requests

| Property  | Value                                        |
| --------- | -------------------------------------------- |
| **Type**  | Stat                                         |
| **Query** | `nodejs_active_requests_total{job="nestjs"}` |
| **Unit**  | Count                                        |

**Purpose:**
Shows pending asynchronous operations in the event loop.

**What are requests?**

- Pending I/O operations
- DNS lookups
- File system operations
- Network requests

**What it tells you:**

- High count = many pending async operations
- Spikes during high traffic = normal
- High count with low traffic = slow external services

---

## Section 2: Node.js Runtime

Detailed time-series graphs showing resource usage over time.

### 2.1 Memory Usage (Time Series)

| Property        | Value       |
| --------------- | ----------- |
| **Type**        | Time Series |
| **Data Source** | Prometheus  |

**Queries:**

```promql
nodejs_heap_size_total_bytes{job="nestjs"}  → "Heap Total"
nodejs_heap_size_used_bytes{job="nestjs"}   → "Heap Used"
process_resident_memory_bytes{job="nestjs"} → "RSS"
```

**Purpose:**
Shows memory usage trends over time with three metrics:

| Metric         | Description                           |
| -------------- | ------------------------------------- |
| **Heap Total** | Total heap memory allocated by V8     |
| **Heap Used**  | Heap memory currently in use          |
| **RSS**        | Total physical memory used by process |

**How to read:**

```
RSS
 │
 │   ┌─────────────────────────  RSS includes everything
 │   │
 │   │   ┌───────────────────── Heap Total (allocated by V8)
 │   │   │
 │   │   │   ┌───────────────── Heap Used (actual JS objects)
 │   │   │   │
 └───┴───┴───┴──────────────────
```

**Patterns to watch:**

- 📈 Heap Used growing over time → Memory leak
- 📊 Sawtooth pattern → Normal GC cycles
- 📉 Sudden drop in Heap Used → Garbage collection
- 📈 RSS >> Heap Total → Native memory usage (buffers, etc.)

---

### 2.2 CPU Usage

| Property  | Value                                                     |
| --------- | --------------------------------------------------------- |
| **Type**  | Time Series                                               |
| **Query** | `rate(process_cpu_seconds_total{job="nestjs"}[1m]) * 100` |
| **Unit**  | Percent                                                   |

**Purpose:**
Shows CPU usage as a percentage over time.

**How the query works:**

1. `process_cpu_seconds_total` → Total CPU time used (counter)
2. `rate(...[1m])` → Calculate rate of change per second over 1 minute
3. `* 100` → Convert to percentage

**What it tells you:**

- Spikes during requests = normal
- Constant high usage = CPU-bound processing
- 100%+ = Using multiple cores (Node.js worker threads)

---

## Section 3: Application Logs

Real-time log streaming from containers.

### 3.1 NestJS Application Logs

| Property        | Value                           |
| --------------- | ------------------------------- |
| **Type**        | Logs                            |
| **Query**       | `{container="nestjs-app-prod"}` |
| **Data Source** | Loki                            |

**Purpose:**
Shows all logs from the NestJS application container.

**Log Format (JSON from Pino):**

```json
{
  "level": 30,
  "time": 1764574790152,
  "req": { "method": "GET", "url": "/api/users" },
  "res": { "statusCode": 200 },
  "responseTime": 11,
  "msg": "request completed"
}
```

**Log Levels:**
| Level | Value | Color |
|-------|-------|-------|
| trace | 10 | Gray |
| debug | 20 | Blue |
| info | 30 | Green |
| warn | 40 | Yellow |
| error | 50 | Red |
| fatal | 60 | Purple |

**Filtering logs:**

```logql
# Errors only
{container="nestjs-app-prod"} |= "error"

# By log level
{container="nestjs-app-prod"} | json | level >= 50

# Specific endpoint
{container="nestjs-app-prod"} |= "/api/users"
```

---

### 3.2 Nginx Access Logs

| Property        | Value                      |
| --------------- | -------------------------- |
| **Type**        | Logs                       |
| **Query**       | `{container="nginx-prod"}` |
| **Data Source** | Loki                       |

**Purpose:**
Shows Nginx reverse proxy access logs.

**What you see:**

- All incoming HTTP requests
- Client IP addresses
- Request paths
- Response status codes
- Response times

**Useful for:**

- Debugging routing issues
- Seeing blocked requests
- Monitoring traffic patterns

---

## Quick Reference

### Panel Types Used

| Type            | Purpose              | Data    |
| --------------- | -------------------- | ------- |
| **Stat**        | Single current value | Metrics |
| **Time Series** | Values over time     | Metrics |
| **Logs**        | Log entries          | Logs    |
| **Row**         | Section divider      | N/A     |

### Data Sources

| Source         | URL                      | Purpose           |
| -------------- | ------------------------ | ----------------- |
| **Prometheus** | `http://prometheus:9090` | Metrics (numbers) |
| **Loki**       | `http://loki:3100`       | Logs (text)       |

### Color Indicators

| Color     | Meaning            |
| --------- | ------------------ |
| 🟢 Green  | Healthy / Normal   |
| 🟡 Yellow | Warning / Elevated |
| 🔴 Red    | Critical / Down    |

---

## Troubleshooting

### "No data" in panels

1. Check Prometheus targets: `http://localhost:9090/targets`
2. Verify app exposes metrics: `curl http://localhost:3002/metrics`
3. Check time range (top right) covers when app was running

### Logs not appearing

1. Check Promtail: `docker logs promtail`
2. Verify Loki: `curl http://localhost:3100/ready`
3. Test query in Explore: `{container=~".+"}`

### High memory usage

1. Check for memory leaks in code
2. Look at Heap Used growth pattern
3. Consider increasing container memory limits
