# Backend — how to run (Windows PowerShell)

This folder contains the Spring Boot backend for YumRush. Use the included Maven wrapper to build and run the app; do not attempt to compile a single Java file with `javac`.

Quick start (PowerShell):

1. Start the backend using the helper script (recommended):

```powershell
cd E:\CMJD113\YumRush\backend
.\start-backend.ps1
```

2. Or run with the Maven wrapper directly:

```powershell
cd E:\CMJD113\YumRush\backend
.\mvnw.cmd spring-boot:run
```

3. Or build the jar and run it:

```powershell
.\mvnw.cmd clean package -DskipTests
java -jar .\target\yumrush-api-1.0.0-SNAPSHOT.jar
```

Why not `javac YumRushApplication.java`?
- A Spring Boot app depends on many libraries (Spring, Jackson, etc.). `javac` on a single file will not pull those dependencies in and will fail with "package org.springframework.boot does not exist". Use Maven or your IDE to run the app.

If you see errors starting the app, check:
- Java version: `java -version` (JDK 17+ recommended)
- That `mvnw.cmd` exists in this folder
- Database availability if you run with the default profile (MySQL) — use the `dev` profile to run with in-memory H2:
  `.\mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=dev`
# YumRush API

Spring Boot backend for online food ordering: **Spring Web**, **Spring Data JPA**, **Spring Security** with **JWT**, and **MySQL**.

## Requirements

- **JDK 21+** (set `JAVA_HOME` to your JDK; the Maven Wrapper script expects it on Windows)
- **Maven 3.9+** *or* use the included **Maven Wrapper** (`mvnw` / `mvnw.cmd`) — no global Maven install required
- **MySQL 8** (server running locally or remotely)

## Database configuration

### Option B — your own MySQL (XAMPP, MySQL Installer, etc.)

1. Start MySQL and ensure it listens on **localhost:3306** (or set `SPRING_DATASOURCE_URL` to match your host/port).
2. Open `backend/src/main/resources/application-local.yml` and replace `CHANGE_ME_TO_YOUR_MYSQL_PASSWORD` with the same password you use for `root` (or change `username` / `url` in that file if you use another account).
3. Run the app from the `backend` folder:

   ```powershell
   .\mvnw.cmd spring-boot:run
   ```

`application-local.yml` is **gitignored** so your password is not committed. If the file is missing, copy `application-local.yml.example` to `application-local.yml` and edit it.

**Alternative:** skip the local file and set only an environment variable (overrides `application-local.yml` if both are set, depending on Spring property order — env usually wins):

```powershell
$env:SPRING_DATASOURCE_PASSWORD="00000"
.\mvnw.cmd spring-boot:run
```

| Variable | Purpose | Default (no env / no local file) |
|----------|---------|----------------------------------|
| `SPRING_DATASOURCE_URL` | JDBC URL | `localhost:3306/yumrush` |
| `SPRING_DATASOURCE_USERNAME` | MySQL user | `root` |
| `SPRING_DATASOURCE_PASSWORD` | MySQL password | `00000` (Docker default) |

If you see `Access denied ... (using password: NO)`, the app sent an empty password — fill in `application-local.yml` or set `SPRING_DATASOURCE_PASSWORD`. If you see `(using password: YES)`, the password is wrong — update it the same way.

On first successful connection, Hibernate `ddl-auto: update` creates tables from JPA entities.

### Option A — Docker MySQL (optional)

From the `backend` folder:

```powershell
docker compose up -d
```

Default app credentials match the container (`root` / `yumrush`). Stop any other service using port **3306** first, or change the port in `docker-compose.yml` and set `SPRING_DATASOURCE_URL`.

## JWT secret (production)

Set a long random secret (at least 32 bytes for HS256), for example:

```powershell
$env:JWT_SECRET="your-very-long-random-secret-string-at-least-256-bits"
mvn spring-boot:run
```

Or add `JWT_SECRET` in your deployment environment. The default in `application.yml` is for **local development only**.

## Run the application

```powershell
cd backend
# Windows (ensure JAVA_HOME points at your JDK, e.g. D:\JDK 21)
.\mvnw.cmd spring-boot:run
# Or, if Maven is installed globally:
# mvn spring-boot:run
```

API base URL: `http://localhost:8080`

## Default admin user (local)

On an empty database, a demo **ADMIN** is created once:

| Field    | Value              |
|----------|--------------------|
| Email    | `admin@yumrush.com` |
| Password | `Admin@123`        |

Change this password or remove the seeder (`DataInitializer`) before production.

New sign-ups via `/api/auth/register` receive the **CUSTOMER** role and an empty **cart**.

## Layered architecture

| Layer        | Package / role |
|-------------|----------------|
| Controllers | `com.yumrush.controller` — HTTP mapping, validation trigger |
| Services    | `com.yumrush.service` — business rules, transactions |
| Repositories| `com.yumrush.repository` — Spring Data JPA |
| Domain      | `com.yumrush.model` — entities and enums |
| Security    | `com.yumrush.security` — JWT filter, user details, entry point |
| DTOs        | `com.yumrush.dto.*` — request/response shapes |

## REST API summary

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | Public | Register customer + cart |
| POST | `/api/auth/login` | Public | Login, returns JWT |
| GET | `/api/categories`, `/api/categories/{id}` | Public | List / get category |
| POST/PUT/DELETE | `/api/categories`… | ADMIN | Manage categories |
| GET | `/api/foods`, `/api/foods?categoryId=`, `/api/foods/{id}` | Public | Menu |
| POST/PUT/DELETE | `/api/foods`… | ADMIN | Manage food items |
| GET | `/api/cart` | JWT | Current user’s cart |
| POST | `/api/cart/items` | JWT | Add line (body: `foodItemId`, `quantity`) |
| PATCH | `/api/cart/items/{cartItemId}` | JWT | Update quantity |
| DELETE | `/api/cart/items/{cartItemId}` | JWT | Remove line |
| DELETE | `/api/cart` | JWT | Clear cart |
| POST | `/api/orders/checkout` | JWT | Place order from cart |
| GET | `/api/orders/mine` | JWT | My orders |
| GET | `/api/orders/{id}` | JWT | Order detail (owner or admin) |
| GET | `/api/orders/admin/all` | ADMIN | All orders |
| PATCH | `/api/orders/{id}/status` | ADMIN | Body: `{ "status": "PREPARING" }` — enum: `PLACED`, `PREPARING`, `DELIVERED`, `CANCELLED` |
| POST | `/api/payments` | JWT | Body: `{ "orderId": 1 }` — create `PENDING` payment |
| GET | `/api/payments/{id}` | JWT | Payment by id |
| GET | `/api/payments/by-order/{orderId}` | JWT | Payment for order |
| POST | `/api/payments/{id}/complete` | JWT | Mark `COMPLETED` (simulate success) |
| POST | `/api/payments/{id}/fail` | JWT | Mark `FAILED` |
| GET | `/api/users/me` | JWT | Profile |
| GET | `/api/users/{id}` | JWT | Self or admin |
| GET | `/api/users` | ADMIN | List users |

Send authenticated requests with header:

```http
Authorization: Bearer <accessToken>
```

## Entity model (high level)

- **User** (role `ADMIN` | `CUSTOMER`) — **1:1** **Cart**
- **Category** — **1:N** **FoodItem** (`AVAILABLE` | `OUT_OF_STOCK`)
- **Cart** — **1:N** **CartItem** — **N:1** **FoodItem**
- **Order** (`PLACED` | `PREPARING` | `DELIVERED` | `CANCELLED`) — **1:N** **OrderItem** — **N:1** **FoodItem**; **1:1** **Payment** (`PENDING` | `COMPLETED` | `FAILED`)

## Logging and errors

- Package `com.yumrush` is logged at **DEBUG** in `application.yml`.
- `GlobalExceptionHandler` maps exceptions to **RFC 7807** `ProblemDetail` JSON where applicable.
- Invalid/expired JWT on protected routes yields **401** via `RestAuthenticationEntryPoint`.

## Build without running tests

```powershell
.\mvnw.cmd -DskipTests package
```

## Bonus: MERN alignment

This API is **REST + JSON + JWT Bearer** tokens, which maps cleanly to a **MERN** front end (axios/fetch + `Authorization` header). A future Node/Express port would mirror the same routes and payloads; entity names and statuses are kept explicit for that reason.

## GitHub submission

After you push this project to your GitHub account, use your repository’s **HTTPS URL** in the submission (for example `https://github.com/<you>/yumrush.git`).
