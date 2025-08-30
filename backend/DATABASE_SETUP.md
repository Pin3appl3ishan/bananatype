# Database Setup Guide

## PostgreSQL Installation and Configuration

### 1. Install PostgreSQL

**Windows:**

- Download PostgreSQL from https://www.postgresql.org/download/windows/
- Run the installer and follow the setup wizard
- Remember the password you set for the `postgres` user

**macOS:**

```bash
brew install postgresql
brew services start postgresql
```

**Linux (Ubuntu/Debian):**

```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### 2. Create Database and User

Connect to PostgreSQL as the postgres user:

```bash
sudo -u postgres psql
```

Or on Windows, use pgAdmin or psql from the Start menu.

Create the database and user:

```sql
-- Create database
CREATE DATABASE banana_type_db;

-- Create user
CREATE USER banana_user WITH ENCRYPTED PASSWORD 'banana_password';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE banana_type_db TO banana_user;

-- Exit psql
\q
```

### 3. Verify Connection

Test the connection:

```bash
psql -h localhost -p 5432 -U banana_user -d banana_type_db
```

### 4. Configuration Notes

The application is configured with these default settings in `application.properties`:

- **Host:** localhost
- **Port:** 5432
- **Database:** banana_type_db
- **Username:** banana_user
- **Password:** banana_password

### 5. Alternative: Using Docker

If you prefer Docker, create a `docker-compose.yml` file:

```yaml
version: "3.8"
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: banana_type_db
      POSTGRES_USER: banana_user
      POSTGRES_PASSWORD: banana_password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

Run with:

```bash
docker-compose up -d
```

## Next Steps

After setting up PostgreSQL:

1. Start the Spring Boot application
2. JPA will automatically create the tables
3. The application will be available at http://localhost:8080
