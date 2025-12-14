@echo off
REM Script to run database migrations on Windows

echo Running database migrations...

REM Check if container is running
docker ps | findstr library_db >nul
if errorlevel 1 (
    echo Error: Database container 'library_db' is not running.
    echo Please start it with: docker-compose up -d db
    exit /b 1
)

REM Run migration script
docker exec -i library_db psql -U app -d app < db\migrations\001_add_book_fields.sql

if errorlevel 1 (
    echo Migration failed!
    exit /b 1
) else (
    echo Migration completed successfully!
)



