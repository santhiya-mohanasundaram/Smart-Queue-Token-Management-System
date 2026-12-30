# Smart Queue & Token Management System – Hospital Edition

Replaces physical waiting lines with numbered tokens (paper slips, kiosks, or mobile/e-tokens), live displays, and counter-calling software so visitors are served in order with less crowding.

## Project Overview

The Smart Queue & Token Management System is a web-based hospital queue management application designed to reduce patient waiting time and organize hospital services using digital tokens.

Patients can register without creating an account, select a department, generate a token, and track their queue status. Admin and Staff users can manage hospital operations and patient queues.

## Technologies Used

### Frontend
- React.js
- HTML5
- CSS3
- JavaScript
- React Router DOM
- Lucide React
- Recharts
- LocalStorage (frontend demo data)

### Backend
- Java 17
- Spring Boot
- Spring Web
- Spring Data JPA
- Hibernate ORM
- Spring Security
- Maven
- REST APIs
- BCrypt Password Encryption

### Database
- MySQL 8
- MySQL Workbench
- SQL

---

# Frontend – React.js

## Frontend Features

1. Customer Home Page
2. Hospital Services and Departments
3. Patient Registration
4. Digital Token Generation
5. Token Ticket Display
6. Token Status Tracking
7. Public Queue Display
8. Admin Login
9. Staff Login
10. Admin Dashboard
11. Staff Dashboard
12. Department Management
13. Doctor Management
14. Counter Management
15. Staff Management
16. Queue Management
17. Waiting Time Reports
18. Settings

## Frontend Setup

**Step 1: Open the project folder**

```bash
cd Frontend
```

**Step 2: Install dependencies**

```bash
npm install
```

**Step 3: Start the development server**

```bash
npm run dev
```

**Step 4: Open the application**

```text
http://localhost:5173
```

## Frontend Notes

- Customer-facing pages support English and Tamil.
- Admin and Staff dashboards use English.
- Customers do not need to log in.
- Admin and Staff access the system through the login page.
- LocalStorage can be used for frontend demonstration data.
- Backend API integration connects the frontend to the Spring Boot application.

---

# Backend – Java Spring Boot

## Backend Architecture

The backend is developed using Java Spring Boot with a structured MVC architecture. It provides REST APIs to connect the React frontend with the MySQL database.

### Backend Features

1. Admin Authentication
2. Staff Authentication
3. Role-Based Access Control
4. Department Management
5. Doctor Management
6. Counter Management
7. Staff Management
8. Patient Registration
9. Automatic Token Generation
10. Queue Management
11. Token Status Tracking
12. Next Patient Calling
13. Token Completion
14. Token Skipping
15. Waiting Time Reports
16. Queue History Management

## Backend Folder Structure

```text
backend/
│
├── src/
│   ├── main/
│   │   ├── java/com/smartqueue/
│   │   │   ├── SmartQueueApplication.java
│   │   │   ├── controller/
│   │   │   ├── service/
│   │   │   ├── repository/
│   │   │   ├── entity/
│   │   │   ├── dto/
│   │   │   ├── config/
│   │   │   ├── exception/
│   │   │   └── security/
│   │   │
│   │   └── resources/
│   │       └── application.properties
│   │
│   └── test/
│
├── .env.example
├── .gitignore
├── pom.xml
└── README.md
```

## Backend REST API Modules

| Module | API Endpoint |
|---|---|
| Authentication | `/api/auth/login` |
| Current User | `/api/auth/me` |
| Departments | `/api/departments` |
| Doctors | `/api/doctors` |
| Counters | `/api/counters` |
| Staff | `/api/staff` |
| Patients | `/api/patients` |
| Tokens | `/api/tokens` |
| Queue | `/api/queue` |
| Daily Reports | `/api/reports/daily` |
| Waiting Time Reports | `/api/reports/waiting-time` |
| Department Reports | `/api/reports/department` |

## Token Management Logic

The backend automatically generates department-wise token numbers.

Example:

```text
GC001
GC002
GC003
```

Features:
- Separate token numbering for each department.
- Unique token generation.
- Database transaction management.
- Protection against duplicate token generation during simultaneous registrations.
- Configurable daily token reset policy.

## Queue Management Logic

Token statuses:

- Waiting
- Serving
- Completed
- Skipped

Queue workflow:

```text
Waiting
   |
   v
Serving
   |
   ├──> Completed
   |
   └──> Skipped
```

Features:
- Call the first eligible waiting patient.
- Assign the appropriate counter.
- Prevent duplicate calling.
- Allow only one active serving token per counter.
- Maintain queue history for status changes.

## Backend Database Configuration

Database Name:

```text
smart_queue_db
```

Environment variables:

```env
DB_USERNAME=your_mysql_username
DB_PASSWORD=your_mysql_password
```

Spring Boot database configuration:

```properties
server.port=8080

spring.datasource.url=${DB_URL:jdbc:mysql://localhost:3306/smart_queue_db}
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}

spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=true
```

**Security Notes:**
- Actual database passwords must not be committed to GitHub.
- `.env` must remain ignored by Git.
- `.env.example` can be committed with placeholder values.
- Spring Boot must receive the environment variables through the operating system or an explicitly configured environment-file loader.

## Backend Setup

**Step 1: Open the backend folder**

```bash
cd backend
```

**Step 2: Configure environment variables**

Set your local MySQL username and password.

**Step 3: Build the backend**

```bash
mvn clean install
```

If Maven Wrapper is available on Windows:

```cmd
mvnw.cmd clean install
```

**Step 4: Run Spring Boot**

```bash
mvn spring-boot:run
```

Or on Windows with Maven Wrapper:

```cmd
mvnw.cmd spring-boot:run
```

**Step 5: Backend Server URL**

```text
http://localhost:8080
```

---

# Database – MySQL

## Database Name

```sql
smart_queue_db
```

## Database Tables

| No. | Table Name | Purpose |
|---|---|---|
| 1 | users | Stores admin and staff login details |
| 2 | departments | Stores hospital departments |
| 3 | doctors | Stores doctor information |
| 4 | counters | Stores hospital counter details |
| 5 | staff | Stores staff information |
| 6 | patients | Stores patient registration details |
| 7 | tokens | Stores generated patient tokens and status |
| 8 | queue_history | Stores token status change history |

## Database SQL Files

```text
database/
│
├── 01_create_database.sql
├── 02_create_tables.sql
├── 03_foreign_keys.sql
└── 04_indexes.sql
```

## Database Setup Using MySQL Workbench

**Step 1:** Open MySQL Workbench.

**Step 2:** Connect to your local MySQL server.

**Step 3:** Open and execute the SQL files in this order:

1. `01_create_database.sql`
2. `02_create_tables.sql`
3. `03_foreign_keys.sql`
4. `04_indexes.sql`

**Step 4:** Refresh the Schemas panel and check that `smart_queue_db` and its tables have been created.

## Database Notes

- The SQL files create the database structure only.
- No sample or dummy records are inserted.
- Admin can add departments, doctors, counters, and staff through the application after backend integration.
- Patient registration and token details are stored through backend APIs.
- Primary keys and foreign keys maintain relationships between tables.
- Indexes help improve database query performance.

---

# Project Workflow

1. Patient opens the hospital website.
2. Patient selects a department.
3. Patient enters their name and mobile number.
4. Backend generates a digital token.
5. Patient tracks token status.
6. Staff calls the next waiting patient.
7. Staff completes or skips the token.
8. Admin monitors queue activities and reports.

# Frontend and Backend Integration

| Component | Development URL |
|---|---|
| React Frontend | `http://localhost:5173` |
| Spring Boot Backend | `http://localhost:8080` |
| MySQL Database | `localhost:3306` |

The React frontend communicates with the Spring Boot backend using REST APIs and JSON request/response formats.

CORS is configured to allow the React development server.

# Project Development Status

- React frontend development.
- Customer-facing pages and dashboards.
- MySQL database structure.
- SQL table and relationship creation.
- Spring Boot backend development.
- REST API development.
- Authentication and authorization.
- Queue and token management logic.
- Frontend and backend integration.

# Future Enhancements

- Real-time queue updates.
- Automatic waiting-time estimation.
- SMS notifications.
- Doctor availability updates.
- Advanced queue analytics and reports.
- Mobile application integration.
- QR-code-based token tracking.



# Conclusion

The Smart Queue & Token Management System provides a digital solution for managing hospital patient queues. It helps organize hospital services, improve queue tracking, reduce unnecessary patient waiting time, and improve the overall patient experience.
