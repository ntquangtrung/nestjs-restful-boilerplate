#!/bin/sh
set -e

echo "Starting application in ${NODE_ENV:-development} mode..."

# Run migrations
if [ "$NODE_ENV" = "production" ]; then
  echo "Running database migrations..."
  yarn migration:run:prod
  echo "Migrations completed."
else
  echo "Running database migrations first time..."
  yarn migration:run
  echo "First migrations run completed."

  # Generate migration if there are schema changes (ignore errors if no changes)
  echo "Checking for schema changes..."
  yarn migration:generate || echo "No schema changes detected."

  echo "Running database migrations last time to ensure up-to-date..."
  yarn migration:run
  echo "Migrations finally completed."
fi

exec "$@"
