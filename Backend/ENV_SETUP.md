# Environment Variable Configuration Guide

The Smart Queue & Token Management System backend uses environment variables for all sensitive credentials and deployment-specific settings.

## Required Variables

| Variable | Description | Default / Example |
|---|---|---|
| `DB_URL` | MySQL 8 JDBC connection URL | `jdbc:mysql://localhost:3306/smart_queue_db` |
| `DB_USERNAME` | MySQL database username | `your_mysql_username` |
| `DB_PASSWORD` | MySQL database password | `your_mysql_password` |
| `JWT_SECRET` | Secret key (min 256-bit / 32+ chars) for HS256 JWT signing | Set in production |

## Optional Variables

| Variable | Description | Default |
|---|---|---|
| `JWT_EXPIRATION_MS` | JWT token validity in milliseconds | `86400000` (24 hours) |
| `CORS_ALLOWED_ORIGINS` | Comma-separated frontend origins | `http://localhost:5173,http://127.0.0.1:5173` |
| `TOKEN_SEPARATOR` | Separator between prefix and number (e.g., `-`) | `""` (empty) |
| `TOKEN_DEFAULT_WAIT_MINUTES` | Default estimated wait per patient in minutes | `10` |

## Setup

1. Copy `Backend/.env.example` to `Backend/.env`.
2. Fill in your local MySQL credentials and a strong `JWT_SECRET`.
3. Never commit `Backend/.env` to Git (it is excluded by `Backend/.gitignore`).
