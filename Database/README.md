# Smart Queue & Token Management System – MySQL 8.0 Database

This folder contains the complete MySQL 8.0 relational database schema, foreign key constraints, performance indexes, and fictional seed data for the **Smart Queue & Token Management System – Hospital Edition**.

- **Database Name:** `smart_queue_db`
- **Engine:** `InnoDB`
- **Character Set:** `utf8mb4` / `utf8mb4_unicode_ci` (supports English and Tamil text cleanly)

---

## Folder Contents & Execution Order

Run the SQL files in the exact numerical order below:

| Order | File | Description |
| :--- | :--- | :--- |
| 1 | `01_create_database.sql` | Creates the `smart_queue_db` database with `utf8mb4` encoding. |
| 2 | `02_create_tables.sql` | Creates all 9 tables with primary keys, `ENUM` constraints, `CHECK` constraints, and unique rules (including max 1 active `SERVING` token per counter). |
| 3 | `03_foreign_keys.sql` | Adds all foreign key constraints with explicit `ON DELETE` and `ON UPDATE` rules. |
| 4 | `04_indexes.sql` | Adds secondary indexes optimized for live queue queries, token searches, and reporting. |
| 5 | `05_seed_data.sql` | Inserts fictional demo data (8 departments, 3 users, 3 doctors, 3 counters, 2 staff, 10 patients, 10 tokens, token settings, and queue history). |

---

## Table Descriptions

1. **`users`** — Admin and Staff login accounts (`ADMIN`, `STAFF`). Patients do not log in.
2. **`departments`** — Hospital outpatient and service departments.
3. **`doctors`** — Doctors linked to departments with availability status.
4. **`counters`** — Physical service counters linked to departments.
5. **`staff`** — Maps `STAFF` user accounts to their assigned department and counter.
6. **`patients`** — Basic patient registration details collected during token creation.
7. **`tokens`** — Core digital queue tokens (`WAITING`, `SERVING`, `COMPLETED`, `SKIPPED`). Enforces:
   - Unique `token_number` per `(department_id, token_date)`.
   - At most **one** active `SERVING` token per `counter_id` via stored generated column `active_serving_counter_id` + `UNIQUE` constraint.
8. **`queue_history`** — Audit log tracking every token status change (`previous_status → new_status`), acting staff member, and timestamp.
9. **`token_settings`** — Per-department token prefixes (e.g. `GC`, `CA`, `OR`), sequence counter, and reset schedule (`DAILY`, `WEEKLY`, `MONTHLY`, `NEVER`).

---

## Entity Relationships

- **Doctors → Departments** (`doctors.department_id → departments.department_id`)
- **Counters → Departments** (`counters.department_id → departments.department_id`)
- **Staff → Users** (`staff.user_id → users.user_id`, unique 1:1)
- **Staff → Counters** (`staff.counter_id → counters.counter_id`)
- **Staff → Departments** (`staff.department_id → departments.department_id`)
- **Tokens → Patients** (`tokens.patient_id → patients.patient_id`)
- **Tokens → Departments** (`tokens.department_id → departments.department_id`)
- **Tokens → Doctors** (`tokens.doctor_id → doctors.doctor_id`, nullable)
- **Tokens → Counters** (`tokens.counter_id → counters.counter_id`, nullable)
- **Queue History → Tokens** (`queue_history.token_id → tokens.token_id`)
- **Queue History → Staff** (`queue_history.staff_id → staff.staff_id`, nullable)
- **Token Settings → Departments** (`token_settings.department_id → departments.department_id`, unique 1:1)

---

## How to Import Using MySQL Workbench

1. Open **MySQL Workbench** and connect to your MySQL 8.0 server instance.
2. Go to **File → Open SQL Script...**
3. Open and execute each file **in order** (click the ⚡ Execute icon):
   1. `01_create_database.sql`
   2. `02_create_tables.sql`
   3. `03_foreign_keys.sql`
   4. `04_indexes.sql`
   5. `05_seed_data.sql`
4. Refresh the **Schemas** panel on the left — you should see `smart_queue_db` with all 9 tables populated.
5. Quick verification query:
   ```sql
   USE smart_queue_db;
   SELECT token_number, token_status, counter_id, queue_position
   FROM tokens
   ORDER BY department_id, token_id;
   ```

---

## Connecting a Future Spring Boot Backend

Add the MySQL Driver and Spring Data JPA dependencies to `pom.xml`, then configure `application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/smart_queue_db?useSSL=false&serverTimezone=Asia/Kolkata&characterEncoding=UTF-8
spring.datasource.username=YOUR_MYSQL_USERNAME
spring.datasource.password=YOUR_MYSQL_PASSWORD
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQL8Dialect
```

> **Security Note:** Never commit real database passwords or production user accounts to version control. Use environment variables and Spring Security BCrypt hashing for real `users.password` values.
