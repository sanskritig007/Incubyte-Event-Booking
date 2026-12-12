# System Design & End-to-End Flow

This document illustrates the complete backend architecture and request lifecycle of the **Event Ticket Booking System** in a single end-to-end flow diagram—from server bootstrap and incoming HTTP requests through routing, middleware, controllers, services, utilities, Prisma ORM, PostgreSQL, and centralized error handling.

```mermaid
flowchart TD
    %% ==========================================
    %% 1. ENTRY & SERVER BOOTSTRAP
    %% ==========================================
    subgraph Entry["1. Entry & Server Bootstrap"]
        Client["HTTP Client / Supertest"]
        Server["backend/src/server.ts\ndotenv.config() + app.listen(PORT || 5000)"]
        App["backend/src/app.ts\nExpress App: cors() -> express.json()"]
        Client -->|"HTTP Request"| App
        Server -.->|"boots & listens"| App
    end

    %% ==========================================
    %% 2. ROUTING LAYER
    %% ==========================================
    subgraph Routing["2. Routing Layer"]
        HealthRoute["GET /api/health"]
        AuthRouter["/api/auth\nauth.routes.ts"]
        RegRoute["POST /api/auth/register"]
        LoginRoute["POST /api/auth/login"]
        EventsRoute["/api/events (TDD / Planned in events.test.ts)\nGET, POST, PUT /:id, DELETE /:id"]

        App --> HealthRoute
        App --> AuthRouter
        App -.->|"not yet mounted"| EventsRoute
        AuthRouter --> RegRoute
        AuthRouter --> LoginRoute
    end

    HealthRoute -->|"200 { status: 'ok' }"| Client

    %% ==========================================
    %% 3. AUTH & RBAC MIDDLEWARES
    %% ==========================================
    subgraph AuthMW["3. Auth & RBAC Middleware (auth.middleware.ts)"]
        Authenticate["authenticate()\nExtract Authorization Bearer token"]
        VerifyJWT["utils/jwt.ts: verifyToken()\nAttach req.user = { userId, role }"]
        RequireAdmin["requireAdmin()\nCheck req.user.role === 'ADMIN'"]

        EventsRoute -.->|"all /api/events"| Authenticate
        Authenticate -->|"token present"| VerifyJWT
        VerifyJWT -->|"GET /api/events"| EventsAllowed["Protected Handler"]
        VerifyJWT -->|"POST / PUT / DELETE"| RequireAdmin
        RequireAdmin -->|"role === ADMIN"| EventsAllowed
    end

    %% ==========================================
    %% 4. CONTROLLERS
    %% ==========================================
    subgraph Controllers["4. Controllers (auth.controller.ts)"]
        RegCtrl["register(req, res, next)\ntry/catch -> next(err)"]
        LoginCtrl["login(req, res, next)\ntry/catch -> next(err)"]

        RegRoute --> RegCtrl
        LoginRoute --> LoginCtrl
    end

    %% ==========================================
    %% 5. SERVICES & UTILITIES
    %% ==========================================
    subgraph Services["5. Services & Utilities (auth.service.ts + utils/)"]
        RegSvc["registerUser(input)\nValidate name, EMAIL_REGEX, password (>= 6 chars)"]
        RegDupCheck["Check existingUser !== null"]
        HashPwd["utils/password.ts: hashPassword()\nbcrypt.hash(password, 10)"]
        SignJWTReg["utils/jwt.ts: signToken({ userId, role })\nJWT expiresIn: '7d'"]

        LoginSvc["loginUser(input)\nValidate email and password are strings"]
        LoginUserCheck["Check user !== null"]
        ComparePwd["utils/password.ts: comparePassword()\nbcrypt.compare(plain, user.password)"]
        SignJWTLogin["utils/jwt.ts: signToken({ userId, role })\nJWT expiresIn: '7d'"]

        RegCtrl --> RegSvc
        RegSvc -->|"valid input"| RegRepoFind
        RegDupCheck -->|"not found"| HashPwd
        HashPwd --> RegRepoCreate
        RegRepoCreate -->|"created user"| SignJWTReg
        SignJWTReg -->|"201 { user, token }"| Client

        LoginCtrl --> LoginSvc
        LoginSvc -->|"valid input"| LoginRepoFind
        LoginUserCheck -->|"user found"| ComparePwd
        ComparePwd -->|"password valid"| SignJWTLogin
        SignJWTLogin -->|"200 { user, token }"| Client
    end

    %% ==========================================
    %% 6. REPOSITORY & DATABASE
    %% ==========================================
    subgraph DataLayer["6. Repository & Database"]
        RegRepoFind["auth.repository.ts: findUserByEmail(email)"]
        RegRepoCreate["auth.repository.ts: createUser({ name, email, password })\nrole: 'USER', select: id, name, email, role"]
        LoginRepoFind["auth.repository.ts: findUserByEmail(email)"]
        Prisma["config/db.ts: PrismaClient"]
        Postgres["PostgreSQL 16 (docker-compose.yml:5432)\nDB: event_booking | Table: User\n(id, name, email, password, role, createdAt, updatedAt)"]

        RegRepoFind --> Prisma
        RegRepoCreate --> Prisma
        LoginRepoFind --> Prisma
        Prisma <-->|"SQL / Prisma Queries"| Postgres
        RegRepoFind -->|"result"| RegDupCheck
        LoginRepoFind -->|"result"| LoginUserCheck
    end

    %% ==========================================
    %% 7. ERROR HANDLING
    %% ==========================================
    subgraph ErrorFlow["7. Centralized Error Handling"]
        AppErr["utils/AppError.ts\nAppError(message, statusCode)"]
        ErrMW["middlewares/error.middleware.ts: errorHandler()"]

        RegSvc -->|"400 invalid input"| AppErr
        RegDupCheck -->|"409 email exists"| AppErr
        LoginSvc -->|"400 missing fields"| AppErr
        LoginUserCheck -->|"401 invalid creds"| AppErr
        ComparePwd -->|"401 invalid creds"| AppErr
        Authenticate -->|"401 missing Bearer token"| AppErr
        VerifyJWT -->|"401 invalid/expired token"| AppErr
        RequireAdmin -->|"403 non-admin user"| AppErr

        AppErr -->|"next(err)"| ErrMW
        RegCtrl -.->|"unexpected error"| ErrMW
        LoginCtrl -.->|"unexpected error"| ErrMW
        ErrMW -->|"AppError -> statusCode + { message }\nOther -> 500 { message: 'Internal server error' }"| Client
    end
```
