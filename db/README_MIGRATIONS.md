# Миграции базы данных

## Как выполнить миграции

### Вариант 1: Автоматическая миграция (рекомендуется)

#### Windows:
```bash
db\migrate.bat
```

#### Linux/Mac:
```bash
chmod +x db/migrate.sh
./db/migrate.sh
```

### Вариант 2: Ручное выполнение через Docker

1. Убедитесь, что контейнер базы данных запущен:
```bash
docker-compose up -d db
```

2. Выполните миграцию:
```bash
# Windows (PowerShell)
Get-Content db\migrations\001_add_book_fields.sql | docker exec -i library_db psql -U app -d app

# Linux/Mac
cat db/migrations/001_add_book_fields.sql | docker exec -i library_db psql -U app -d app
```

### Вариант 3: Подключение напрямую к базе данных

1. Подключитесь к контейнеру:
```bash
docker exec -it library_db psql -U app -d app
```

2. Выполните SQL команды из файла миграции вручную или:
```sql
\i /path/to/migration.sql
```

## Если база данных еще не создана

Если вы только начинаете проект и база данных еще не создана, миграции не нужны - схема будет создана автоматически при первом запуске контейнера из файлов в `db/init/`.

## Пересоздание базы данных (удалит все данные!)

Если вы хотите пересоздать базу данных с нуля:

```bash
# Остановить контейнеры
docker-compose down

# Удалить volume с данными
docker volume rm projects_db_data

# Запустить заново
docker-compose up -d
```

**Внимание:** Это удалит все данные в базе!

## Проверка текущей схемы

Чтобы проверить, какие поля есть в таблице books:

```bash
docker exec -it library_db psql -U app -d app -c "\d books"
```



