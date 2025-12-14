#!/bin/bash
# Script to run database migrations

echo "Running database migrations..."

# Check if container is running
if ! docker ps | grep -q library_db; then
    echo "Error: Database container 'library_db' is not running."
    echo "Please start it with: docker-compose up -d db"
    exit 1
fi

# Run migration script
docker exec -i library_db psql -U app -d app < db/migrations/001_add_book_fields.sql

if [ $? -eq 0 ]; then
    echo "Migration completed successfully!"
else
    echo "Migration failed!"
    exit 1
fi



