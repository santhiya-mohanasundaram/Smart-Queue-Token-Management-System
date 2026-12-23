# Smart Queue & Token Management System – Hospital Edition

Replaces physical waiting lines with numbered tokens (paper slips, kiosks, or mobile/e-tokens), live displays, and counter-calling software so visitors are served in order with less crowding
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

### Database
- MySQL 8
- MySQL Workbench
- SQL

## Frontend – React.js

### Frontend Features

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

### Frontend Setup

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

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

### Frontend Notes

- The customer-facing pages support English and Tamil.
- Admin and Staff dashboards use English.
- Customers do not need to log in.
- Admin and Staff access the system through the login page.
- LocalStorage can be used for frontend demonstration data.
- Backend API integration will connect the frontend to the Spring Boot application.

## Database – MySQL

### Database Name

```sql
smart_queue_db
```

### Database Tables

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

### Database SQL Files

The database folder contains the following SQL files:

```text
database/
│
├── 01_create_database.sql
├── 02_create_tables.sql
├── 03_foreign_keys.sql
└── 04_indexes.sql
```

### Database Setup Using MySQL Workbench

**Step 1:** Open MySQL Workbench.

**Step 2:** Connect to your local MySQL server.

**Step 3:** Open and execute the SQL files in this order:

1. `01_create_database.sql`
2. `02_create_tables.sql`
3. `03_foreign_keys.sql`
4. `04_indexes.sql`

**Step 4:** Refresh the Schemas panel and check that `smart_queue_db` and its tables have been created.

### Database Notes

- The SQL files create the database structure only.
- No sample or dummy records are inserted.
- Admin can add departments, doctors, counters, and staff through the application after backend integration.
- Patient registration and token details will be stored through backend APIs.
- Primary keys and foreign keys maintain relationships between tables.
- Indexes help improve database query performance.

## Project Workflow

1. Patient opens the hospital website.
2. Patient selects a department.
3. Patient enters their name and mobile number.
4. System generates a digital token.
5. Patient tracks token status.
6. Staff calls the next waiting patient.
7. Staff completes or skips the token.
8. Admin monitors queue activities and reports.

## Project Development Status

- React frontend development.
- Customer-facing pages and dashboards.
- MySQL database structure.
- SQL table and relationship creation.
- Spring Boot backend development and API integration are handled separately.

## Future Enhancements

- Real-time queue updates.
- Automatic waiting-time estimation.
- SMS notifications.
- Doctor availability updates.
- Advanced queue analytics and reports.

## Team Development

This project is developed by two team members:

- **Member 1:** React.js Frontend Development and MySQL Database Design.
- **Member 2:** Java Spring Boot Backend Development and REST API Integration.

## Conclusion

The Smart Queue & Token Management System provides a digital solution for managing hospital patient queues. It helps organize hospital services, improve queue tracking, and reduce unnecessary patient waiting time.
