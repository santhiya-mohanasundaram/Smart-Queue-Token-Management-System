# Smart Queue & Token Management System – Hospital Edition (Backend)

Spring Boot 3 (Java 17) REST API backend for the **Smart Queue & Token Management System – Hospital Edition**. Connects directly to the existing MySQL 8 database (`smart_queue_db`) with `spring.jpa.hibernate.ddl-auto=validate` so existing tables and constraints are never altered automatically.

---

## Tech Stack

- Java 17+
- Spring Boot 3.4.5
- Spring Web (REST APIs)
- Spring Data JPA / Hibernate
- Spring Security (Stateless JWT + BCrypt)
- MySQL 8
- Maven

---

## Architecture (MVC)

```text
Backend/
├── .env                    # Local DB credentials (gitignored, NEVER commit)
├── .env.example            # Safe template committed to GitHub
├── .gitignore
├── pom.xml
├── README.md
└── src/main/java/com/smartqueue/
    ├── SmartQueueApplication.java
    ├── config/             # SecurityConfig, CorsConfig
    ├── controller/         # REST Controllers (/api/**)
    ├── dto/                # Validated Java record Request/Response DTOs
    ├── entity/             # JPA entities matching smart_queue_db
    │   └── enums/          # MySQL ENUM mappings
    ├── exception/          # GlobalExceptionHandler & custom exceptions
    ├── repository/         # Spring Data JPA repositories with locks
    ├── security/           # JWT filter, service, UserDetailsService
    └── service/            # Transactional business logic
```

---

## Environment Configuration

Spring Boot does not load `.env` automatically. Set the required environment variables in your terminal or IDE Run Configuration before starting:

### Copy template
```bash
cp .env.example .env
```

### Variables
| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `DB_USERNAME` | Yes | — | MySQL username |
| `DB_PASSWORD` | Yes | — | MySQL password |
| `DB_URL` | No | `jdbc:mysql://localhost:3306/smart_queue_db` | JDBC URL |
| `JWT_SECRET` | Recommended | dev fallback | 32+ char HMAC-SHA256 signing secret |
| `CORS_ALLOWED_ORIGINS` | No | `http://localhost:5173,http://127.0.0.1:5173` | Allowed React frontend origins |

### PowerShell Run Example
```powershell
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
cd Backend
mvn spring-boot:run
```

Server starts at: `http://localhost:8080`

---

## REST API Reference

### Authentication
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | Public | Admin/Staff login (returns JWT + profile) |
| `GET` | `/api/auth/me` | ADMIN, STAFF | Get authenticated user profile |

**POST `/api/auth/login` Request:**
```json
{
  "email": "admin@verdantcare.example",
  "password": "your_password"
}
```

### Departments (`/api/departments`)
| Method | Endpoint | Access |
| --- | --- | --- |
| `GET` | `/api/departments` | Public |
| `POST` | `/api/departments` | ADMIN |
| `PUT` | `/api/departments/{id}` | ADMIN |
| `DELETE` | `/api/departments/{id}` | ADMIN |

### Doctors (`/api/doctors`)
| Method | Endpoint | Access |
| --- | --- | --- |
| `GET` | `/api/doctors` (`?departmentId=1`) | Public |
| `POST` | `/api/doctors` | ADMIN |
| `PUT` | `/api/doctors/{id}` | ADMIN |
| `DELETE` | `/api/doctors/{id}` | ADMIN |

### Counters (`/api/counters`)
| Method | Endpoint | Access |
| --- | --- | --- |
| `GET` | `/api/counters` (`?departmentId=1`) | Public |
| `POST` | `/api/counters` | ADMIN |
| `PUT` | `/api/counters/{id}` | ADMIN |
| `DELETE` | `/api/counters/{id}` | ADMIN |

### Staff (`/api/staff`)
| Method | Endpoint | Access |
| --- | --- | --- |
| `GET` | `/api/staff` (`?departmentId=1`) | ADMIN |
| `POST` | `/api/staff` | ADMIN |
| `PUT` | `/api/staff/{id}` | ADMIN |
| `DELETE` | `/api/staff/{id}` | ADMIN |

### Patients (`/api/patients`)
| Method | Endpoint | Access |
| --- | --- | --- |
| `POST` | `/api/patients` | Public |
| `GET` | `/api/patients` (`?mobileNumber=...`) | ADMIN, STAFF |

### Tokens (`/api/tokens`)
| Method | Endpoint | Access |
| --- | --- | --- |
| `POST` | `/api/tokens` | Public |
| `GET` | `/api/tokens` (`?date=YYYY-MM-DD&departmentId=1`) | ADMIN, STAFF |
| `GET` | `/api/tokens/{id}` | Public |
| `GET` | `/api/tokens/status/{tokenNumber}` | Public |

**POST `/api/tokens` Request (inline registration):**
```json
{
  "patientName": "Arjun Kumar",
  "mobileNumber": "9876543210",
  "departmentId": 1,
  "doctorId": 1,
  "appointmentType": "WALK_IN"
}
```

### Queue (`/api/queue`)
| Method | Endpoint | Access |
| --- | --- | --- |
| `GET` | `/api/queue` | Public |
| `GET` | `/api/queue/department/{departmentId}` | Public |
| `POST` | `/api/queue/call-next` | ADMIN, STAFF |
| `PUT` | `/api/queue/{tokenId}/complete` | ADMIN, STAFF |
| `PUT` | `/api/queue/{tokenId}/skip` | ADMIN, STAFF |

**POST `/api/queue/call-next` Request:**
```json
{
  "departmentId": 1,
  "counterId": 1
}
```

### Reports (`/api/reports`)
| Method | Endpoint | Access |
| --- | --- | --- |
| `GET` | `/api/reports/daily` (`?date=YYYY-MM-DD`) | ADMIN, STAFF |
| `GET` | `/api/reports/waiting-time` (`?date=YYYY-MM-DD`) | ADMIN, STAFF |
| `GET` | `/api/reports/department` (`?date=YYYY-MM-DD`) | ADMIN, STAFF |

---

## Testing

```powershell
cd Backend
mvn test
```

Unit tests cover:
- Sequential department token generation & duplicate prevention
- Next patient calling (`WAITING` -> `SERVING`)
- Single active `SERVING` token per counter enforcement
- Staff counter/department authorization
- Complete (`SERVING` -> `COMPLETED`) and Skip (`SERVING` -> `SKIPPED`) transitions
- BCrypt password hashing & JWT generation/validation
- DTO Jakarta Bean Validation constraints & token number formatting

---

## Interactive API Documentation (OpenAPI / Swagger UI)

When the backend is running on `http://localhost:8080`:

- **Swagger UI:** `http://localhost:8080/swagger-ui/index.html`
- **OpenAPI 3 JSON Spec:** `http://localhost:8080/v3/api-docs`
