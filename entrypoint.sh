#!/bin/sh
set -e

echo "Starting application in ${NODE_ENV:-development} mode..."

# Add any pre-start tasks here
# For example: database migrations, health checks, etc.

exec "$@"
