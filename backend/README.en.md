<div align="right">
  <a href="./README.md">🇧🇷 Português</a> &nbsp;•&nbsp; 🇺🇸 <b>English</b>
</div>

<div align="center">

# ⚡ Truth or Dare Async Network - Backend

![Truth or Dare Backend](../docs/assets/banner-backend-animated-en.svg)

---
</div>

Backend for the Truth or Dare platform, built with Node.js, Express, Prisma, and PostgreSQL. Responsible for managing authentication, users, challenges, clubs, search, uploads, and notifications.

## 📌 Table of Contents

- [Technical Project Analysis](#technical-project-analysis)
  - [Main Stack](#main-stack)
  - [Architecture Summary](#architecture-summary)
  - [External Dependencies & Connectivity](#external-dependencies--connectivity)
- [Technical Requirements](#technical-requirements)
  - [Local Environment](#local-environment)
  - [Recommended Tools](#recommended-tools)
- [Getting Started](#getting-started)
  - [1. Clone the repository](#1-clone-the-repository)
  - [2. Install dependencies](#2-install-dependencies)
  - [3. Configure environment variables](#3-configure-environment-variables)
  - [4. Prepare the database](#4-prepare-the-database)
  - [5. Start the server](#5-start-the-server)
- [PowerShell Script - Run Backend Locally (Windows)](#-powershell-script---run-backend-locally-windows)
- [Full Script - First Run (Manual)](#-full-script---first-run-manual)
- [Subsequent Runs](#-subsequent-runs)
- [Available Scripts](#available-scripts)
  - [Development](#development)
  - [Database](#database)
  - [Tests](#tests)
  - [Cleanup](#cleanup)
- [Directory Structure](#directory-structure)
- [Main Routes](#main-routes)
  - [Authentication](#-authentication)
  - [Feed](#-feed)
  - [Dares](#-dares)
  - [Truths](#-truths)
  - [Users](#-users)
  - [Search](#-search)
  - [Clubs](#-clubs)
  - [Likes](#-likes)
  - [Uploads](#-uploads)
  - [Notifications](#-notifications)
  - [Support](#-support)
  - [App Info](#-app-info)
- [Test Setup](#test-setup)
- [Development Notes](#development-notes)
  - [Domain Organization](#domain-organization)
  - [Main Features](#main-features)
  - [TypeScript Strict Mode](#typescript-strict-mode)
  - [Migrations](#migrations)
  - [Rate Limiting](#rate-limiting)
  - [Security](#security)
- [Usage Examples](#usage-examples)
  - [Test API Locally with curl](#test-api-locally-with-curl)
  - [Using Postman/Insomnia](#using-postmaninsomnia)
  - [Frontend Integration](#frontend-integration)
- [Deployment](#deployment)
  - [Production Preparation](#production-preparation)
  - [Production Environment Variables](#production-environment-variables)
  - [Monitoring](#monitoring)
- [Performance Testing](#performance-testing)
- [Contributing](#contributing)
  - [Workflow](#workflow)
  - [Code Standards](#code-standards)
  - [Before Submitting PR](#before-submitting-pr)
- [License](#license)

## Technical Project Analysis

### Main Stack

- **Node.js 20+** with TypeScript in `strict` mode
- **Express.js** (v5.2.1) for routing and middleware
- **Prisma** (v7.6.0) as ORM with PostgreSQL support
- **PostgreSQL** as primary database
- **Supabase** for additional storage capabilities
- **JWT** for authentication
- **bcrypt** for password hashing
- **Jest + Supertest** for automated integration tests
- **Nodemailer** for transactional e-mail delivery

### Architecture Summary

- `src/server.ts`: Main application entry point
- `src/app.ts`: Express configuration and middleware registration
- `src/controllers/`: Route controllers organized by domain
- `src/services/`: Business logic organized by domain
- `src/routes/`: Route definitions organized by domain
- `src/middlewares/`: Authentication, validation, and security middleware
- `src/dtos/`: Data transfer objects (request/response)
- `src/utils/`: Utilities and helpers
- `src/lib/`: Third-party integrations and clients
- `prisma/schema.prisma`: Database schema definition
- `tests/`: Automated test suites with Jest + Supertest
- `scripts/`: Utility scripts (seeders, cleanup, inspection)
- `performance/`: Performance tests with Artillery

### External Dependencies & Connectivity

- **PostgreSQL 13+** (local or remote)
- **Supabase** for additional media features
- **Nodemailer** for transactional e-mails
- Environment variables for JWT secrets, passwords, and URLs
- Input validation via DTOs
- Rate limiting on sensitive endpoints

## Technical Requirements

### Local Environment

- **Node.js LTS** (recommended: 20+)
- **npm** (or yarn/pnpm)
- **PostgreSQL 13+** (local or remote)
- **Git** to clone the repository

### Recommended Tools

- **Prisma Studio**: `npm run prisma:studio` to browse and edit database records
- **Postman** or **Insomnia** to test API endpoints
- **VS Code** with TypeScript extensions

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/pedrolabre/truth-or-dare-async-network.git
cd truth-or-dare-async-network/backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

The project uses separate `.env` files depending on the runtime environment:

- **`.env.localdb`** - For local development (use this one!)
- **`.env.test`** - For automated tests
- **`.env`** - For production/deployment

**For local development:**

Edit `.env.localdb` with your settings:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/truth_or_dare?sslmode=disable"
DIRECT_URL="postgresql://USER:PASSWORD@localhost:5432/truth_or_dare?sslmode=disable"
PORT=3333
JWT_SECRET="your-secret-key-here"
JWT_REFRESH_SECRET="your-refresh-secret-here"
NODE_ENV="development"
```

When starting the server, run:
```bash
NODE_ENV=localdb npm run dev
```

**Key environment variables:**

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@localhost:5432/db` |
| `DIRECT_URL` | Direct database URL (used by migrations) | `postgresql://user:pass@localhost:5432/db` |
| `PORT` | HTTP server port | `3333` |
| `JWT_SECRET` | Secret key for access tokens | `super-secret-key` |
| `JWT_REFRESH_SECRET` | Secret key for refresh tokens | `refresh-secret-key` |
| `NODE_ENV` | Runtime environment (`.env.localdb`, `.env.test`, `.env`) | `development`, `test`, `production` |
| `SUPABASE_URL` | Supabase URL (optional) | `https://xxx.supabase.co` |
| `SUPABASE_ANON_KEY` | Supabase anonymous key | `eyJxx...` |
| `RESEND_API_KEY` | API key for transactional e-mail delivery | `re_xxx` |

### 4. Prepare the database

**For local development (using `.env.localdb`):**

On macOS/Linux (Bash):
```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations against the local database
NODE_ENV=localdb npm run prisma:migrate
```

On Windows (PowerShell):
```powershell
# Generate Prisma client
npm run prisma:generate

# Run migrations against the local database
$env:NODE_ENV="localdb"; npm run prisma:migrate
```

### 5. Start the server

On macOS/Linux (Bash):
```bash
NODE_ENV=localdb npm run dev
```

On Windows (PowerShell):
```powershell
$env:NODE_ENV="localdb"; npm run dev
# (or use the automated run-local.ps1 script below)
```

The server will be available at `http://localhost:3333`

## 🚀 PowerShell Script - Run Backend Locally (Windows)

**For Windows**, `run-local.example.ps1` automates the entire setup flow:

### Script Setup (first time)

```powershell
# 0. Make sure dependencies are installed
npm install

# 1. Copy the example script
Copy-Item run-local.example.ps1 -Destination run-local.ps1

# 2. Edit run-local.ps1 with your PostgreSQL credentials
#    - Update USER, PASSWORD, YOUR_DB_NAME
#    - Set JWT_SECRET (use a strong value)
```

### Run the backend

```powershell
# Simply run the script
.\run-local.ps1
```

**What the script handles automatically:**
- ✓ Sets environment variables (`DATABASE_URL`, `PORT`, `JWT_SECRET`)
- ✓ Runs database migrations with `npx prisma migrate deploy`
- ✓ Starts the server with `npm run dev`
- ✓ Aborts execution on failure for safety

**Expected output:**
```
✓ Variáveis de ambiente configuradas
✓ Migrations executadas
✓ Servidor rodando em http://localhost:3333
✓ Pronto para receber requisições!
```

## 🚀 Full Script - First Run (Manual)

If you prefer not to use PowerShell, use this bash/cmd sequence:

```bash
# 1. Install dependencies
npm install

# 2. Generate Prisma client
npm run prisma:generate

# 3. Run migrations
npm run prisma:migrate

# 4. Start server (with hot reload)
NODE_ENV=localdb npm run dev
```

## ⚡ Subsequent Runs

After initial setup:

**Windows (PowerShell):**
```powershell
.\run-local.ps1  # Fully automated
```

**macOS/Linux (Bash):**
```bash
NODE_ENV=localdb npm run dev
```

**Tips:**
- `NODE_ENV=localdb` ensures `.env.localdb` is loaded
- Remember to set `NODE_ENV=localdb` (or `$env:NODE_ENV="localdb";` in PowerShell) for any command interacting with the local database (such as `prisma:migrate`, `prisma:studio`, or `db:populate` scripts)
- Hot reload automatically restarts the server whenever files are saved
- After modifying the Prisma schema, regenerate the client: `npm run prisma:generate`
- To browse database records: `npm run prisma:studio` (e.g., `NODE_ENV=localdb npm run prisma:studio`)

## Available Scripts

### Development

| Script | Description |
|--------|-------------|
| `npm run dev` | Starts development server with hot reload |
| `npm run build` | Compiles TypeScript |
| `npm run start` | Starts compiled production build |

### Database

| Script | Description |
|--------|-------------|
| `npm run prisma:generate` | Generates Prisma client |
| `npm run prisma:migrate` | Runs database migrations |
| `npm run prisma:studio` | Opens Prisma Studio in browser |
| `npm run db:populate` | Seeds initial feed data |
| `npm run db:populate:club-notifications` | Seeds club notification fixtures |
| `npm run db:populate:search` | Seeds search test records |
| `npm run db:inspect-user` | Inspects the user table |

### Tests

| Script | Description |
|--------|-------------|
| `npm test` | Runs full test suite |
| `npm test -- --watch` | Runs tests in watch mode |
| `npm run test:prepare` | Resets test database |
| `npm run test:full` | Resets test database and runs all tests |

### Cleanup

| Script | Description |
|--------|-------------|
| `npm run notifications:cleanup` | Removes expired notifications |

## Directory Structure

```text
backend/
├── prisma/                          # Database configuration (Prisma ORM)
│   ├── migrations/                  # Database migration history (tables and columns)
│   └── schema.prisma                # Database schema and model definitions
├── src/                             # Main server source code
│   ├── controllers/                 # Controllers: handle HTTP requests and send responses
│   │   ├── app-info/                # Returns basic system info and current app version
│   │   ├── auth/                    # Authentication flows: login, signup, and password reset
│   │   ├── clubs/                   # Club management (friend groups): creation, members, and roles
│   │   ├── dares/                   # Dare creation and proof submission handling
│   │   ├── feed/                    # Main social feed assembly
│   │   ├── search/                  # Search queries across users, clubs, and content
│   │   ├── support/                 # Support requests and abuse reporting
│   │   ├── truths/                  # Truth creation and comments/answers
│   │   ├── uploads/                 # Signed URL generation for media uploads
│   │   ├── users/                   # User profiles, active sessions, and preferences
│   │   └── notifications.controller.ts # Controller for fetching and marking notifications read
│   ├── services/                    # Services: business logic and database communication
│   │   ├── app-info/                # Core application metadata logic
│   │   ├── auth/                    # Registration, login, and password recovery logic
│   │   ├── clubs/                   # Group rules, roles, invites, and audit log logic
│   │   ├── dares/                   # Dare and proof response processing logic
│   │   ├── feed/                    # Feed assembly and ranking logic
│   │   ├── likes/                   # Shared like logic across posts, comments, and clubs
│   │   ├── notifications/           # Notification creation, listing, and read status logic
│   │   ├── observability/           # Structured logging, metrics, and server monitoring
│   │   ├── search/                  # Filtered search and pagination queries
│   │   ├── support/                 # Abuse handling and moderation report processing
│   │   ├── truths/                  # Truth questions and comment threads logic
│   │   ├── uploads/                 # Media storage integration (Supabase Storage)
│   │   ├── users/                   # Profile, active session, and preference control logic
│   │   ├── notifications-retention.service.ts # Periodic cleanup of expired notifications
│   │   └── pagination.ts            # Shared pagination helper for list responses
│   ├── routes/                      # Routes: map URL paths (endpoints) to controllers
│   │   ├── app-info/                # Version and application status routes
│   │   ├── auth/                    # Account access and password recovery routes
│   │   ├── clubs/                   # Club endpoints (create, moderate, list members, feed)
│   │   ├── dares/                   # Dare management and proof routes
│   │   ├── feed/                    # Main social feed endpoint
│   │   ├── search/                  # Global search, recommended users, and trending clubs routes
│   │   ├── support/                 # Abuse reporting endpoint
│   │   ├── truths/                  # Truth questions and comments routes
│   │   ├── uploads/                 # Temporary signed upload URL endpoint
│   │   ├── users/                   # Private/public profile, preferences, and sessions routes
│   │   └── notifications.routes.ts  # Notification management routes
│   ├── middlewares/                 # Middlewares: intercept HTTP requests for validation or security
│   │   ├── auth.middleware.ts       # Validates authenticated user via JWT
│   │   └── rate-limit.middleware.ts # Rate-limits sensitive requests against abuse
│   ├── dtos/                        # DTOs: define and validate API payload schemas
│   │   ├── clubs.dto.ts             # Request schemas for club creation and editing
│   │   └── notifications.dto.ts     # Request schemas for notifications
│   ├── utils/                       # Shared codebase utilities
│   │   └── jwt.ts                   # JWT generation and verification helpers
│   ├── lib/                         # External service clients and wrappers
│   │   ├── prisma.ts                # PostgreSQL client setup via Prisma ORM
│   │   └── supabase.ts              # Supabase Storage client initialization
│   ├── test-utils/                  # Mock data factories for testing
│   ├── app.ts                       # Express app bootstrap (CORS, JSON parser, route wiring)
│   └── server.ts                    # HTTP server bootstrap entrypoint
├── tests/                           # Automated integration and service tests (Jest)
├── scripts/                         # Helper development scripts
│   ├── cleanup-notifications.ts     # Manual cleanup script for expired notifications
│   ├── inspect-user-table.ts        # Quick inspection script for registered users
│   ├── populate-club-notifications.ts # Seeds sample club notifications for UI testing
│   ├── populate-feed.ts             # Seeds sample feed users, truths, and dares
│   ├── populate-search.ts           # Seeds search sample records
│   └── run-prisma-test-command.ts   # Helper to run Prisma CLI commands against test DB
├── performance/                     # Load testing configuration (Artillery)
│   └── auth-load.yml                # High-concurrency login load test script
├── .env                             # Production environment variables (gitignored)
├── .env.localdb                     # Local PostgreSQL environment variables
├── .env.test                        # Test database environment variables
├── run-local.example.ps1            # Windows backend bootstrap script template
├── run-local.ps1                    # Active Windows backend startup script (gitignored)
├── tsconfig.json                    # TypeScript compiler configuration
├── package.json                     # Project dependencies and npm scripts
├── README.md                        # Technical backend documentation (PT-BR)
└── README.en.md                     # Technical backend documentation (EN, this file)
```

## Main Routes

### 🔐 Authentication

- `POST /auth/signup` - Register a new user
- `POST /auth/login` - Login
- `POST /auth/change-email` - Change e-mail of the authenticated user
- `POST /auth/change-password` - Change password of the authenticated user
- `POST /auth/forgot-password` - Request password recovery (sends verification code)
- `POST /auth/verify-reset-code` - Verify password reset code
- `POST /auth/reset-password` - Reset password

### 📰 Feed

- `GET /feed` - Main feed with active challenges

### 🎯 Dares

- `POST /dares` - Create a new dare
- `DELETE /dares/:id` - Delete a dare
- `POST /dares/:id/proof` - Submit proof (response) for a dare
- `GET /dares/proofs/:proofId` - Get submitted proof details

### 💬 Truths

- `POST /truths` - Create a new truth
- `DELETE /truths/:id` - Delete a truth
- `GET /truths/:id/comments` - List comments/answers for a truth
- `POST /truths/:id/comments` - Submit comment/answer to a truth
- `PATCH /truths/comments/:id` - Edit a truth comment/answer
- `DELETE /truths/comments/:id` - Delete a truth comment/answer
- `POST /truths/comments/:id/report` - Report a truth comment
- `POST /truths/:id/report` - Report a truth

### 👤 Users

- `GET /users` - Search/list users
- `GET /users/me` - Full profile of the logged-in user
- `PUT /users/me` - Replace profile of the logged-in user
- `PATCH /users/me` - Update account details of the logged-in user
- `DELETE /users/me` - Delete account of the logged-in user
- `GET /users/me/preferences` - Get preferences of the logged-in user
- `PUT /users/me/preferences` - Update preferences of the logged-in user
- `GET /users/me/sessions` - List active sessions of the logged-in user
- `DELETE /users/me/sessions` - Revoke other sessions of the logged-in user
- `DELETE /users/me/sessions/:id` - Revoke a specific session of the logged-in user
- `GET /users/:id/public` - Get another user's public profile

### 🔍 Search

- `GET /search` - Global search across users, clubs, and content
- `GET /search/users` - Search users
- `GET /search/clubs` - Search clubs
- `GET /search/content` - Search challenge content
- `GET /search/recommended/users` - Get recommended users
- `GET /search/trending/clubs` - Get trending clubs

### 👥 Clubs

- `POST /clubs` - Create a new club
- `GET /clubs/my` - List my clubs
- `GET /clubs/discover` - Discover new clubs
- `GET /clubs/search` - Search clubs
- `GET /clubs/:id` - Club details
- `PATCH /clubs/:id` - Update club settings
- `DELETE /clubs/:id` - Archive club
- `POST /clubs/:id/restore` - Restore club
- `GET /clubs/:id/members` - List club members
- `POST /clubs/:id/members/:userId/remove` - Remove member from club
- `POST /clubs/:id/members/:userId/block` - Block member from club
- `POST /clubs/:id/members/:userId/suspend-posting` - Suspend posting for a member
- `PATCH /clubs/:id/members/:userId/role` - Update a member's role
- `POST /clubs/:id/join` - Join a club (when public)
- `POST /clubs/:id/join-requests` - Request to join a club (when private)
- `POST /clubs/:id/leave` - Leave a club
- `POST /clubs/:id/mute` - Mute club notifications
- `POST /clubs/:id/unmute` - Unmute club notifications
- `POST /clubs/:id/invites` - Invite user to club
- `GET /clubs/invites/my` - List my club invites
- `POST /clubs/invites/:id/accept` - Accept club invite
- `POST /clubs/invites/:id/decline` - Decline club invite
- `POST /clubs/join-requests/:id/approve` - Approve join request
- `POST /clubs/join-requests/:id/reject` - Reject join request
- `GET /clubs/:id/audit-logs` - List club audit logs
- `POST /clubs/:id/report` - Report club

#### 📰 Club Feed & Prompts
- `GET /clubs/feed` - Aggregated feed across all my clubs
- `GET /clubs/:id/feed` - Prompt feed for a specific club
- `POST /clubs/:id/feed/seen` - Mark club feed as seen
- `POST /clubs/:id/prompts` - Create a new challenge prompt in the club
- `GET /clubs/:id/prompts/:promptId` - Get club prompt details
- `PATCH /clubs/:id/prompts/:promptId` - Update club prompt
- `DELETE /clubs/:id/prompts/:promptId` - Moderate (delete) club prompt
- `POST /clubs/:id/prompts/:promptId/like` - Like/unlike club prompt
- `POST /clubs/:id/prompts/:promptId/report` - Report club prompt
- `POST /clubs/:id/prompts/:promptId/responses` - Submit proof response to a club prompt
- `GET /clubs/:id/prompts/:promptId/responses` - List prompt responses
- `POST /clubs/:id/prompts/:promptId/responses/:responseId/like` - Like/unlike prompt response
- `POST /clubs/:id/prompts/:promptId/responses/:responseId/report` - Report prompt response
- `POST /clubs/:id/prompts/:promptId/comments` - Post a comment on a prompt
- `POST /clubs/:id/prompts/:promptId/comments/:commentId/report` - Report prompt comment

### ❤️ Likes

- `POST /truths/:id/like` - Like/unlike truth
- `POST /truths/comments/:id/like` - Like/unlike truth answer/comment
- `POST /dares/:id/like` - Like/unlike dare
- `POST /clubs/:id/like` - Like/unlike club

### 📤 Uploads

- `POST /uploads/sign` - Generate signed upload URL for Supabase Storage

### 🔔 Notifications

- `GET /notifications` - List user notifications
- `GET /notifications/unread` - Count unread notifications
- `PUT /notifications/:id/read` - Mark notification as read
- `DELETE /notifications/:id` - Delete notification

### 🆘 Support

- `POST /support/report-abuse` - Report abuse or inappropriate content

### ℹ️ App Info

- `GET /app-info` - Retrieve public application version and runtime metadata

## Test Setup

The project includes automated tests with Jest + Supertest. To run the test suite:

```bash
# Prepare test database (resets migrations)
npm run test:prepare

# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run a specific test file
npm test -- password-reset.routes.test.ts

# Watch mode
npm test -- --watch
```

**Note:** Tests run against a dedicated database (`truth_or_dare_test`) configured automatically. Make sure PostgreSQL is running.

## Development Notes

### Domain Organization

The codebase follows a **domain-driven design** (DDD) layout where each domain is a cohesive module:

| Domain | Responsibility |
|--------|----------------|
| `auth/` | Authentication, signup, password recovery, JWT |
| `feed/` | Main feed, challenge timeline |
| `dares/` | Dare creation and management |
| `truths/` | Truth creation and management |
| `clubs/` | Club creation and member management |
| `search/` | Search across users, challenges, and clubs with pagination |
| `users/` | User profiles and social relationships |
| `notifications/` | Alerts, notifications, and retention cleanup |
| `likes/` | Likes across challenges and responses |
| `uploads/` | Media upload validation and storage |
| `support/` | User reports and feedback |
| `app-info/` | App version and public configuration |

Each domain contains:
- **controller/**: Handles HTTP requests
- **service/**: Implements business logic
- **routes/**: Declares HTTP endpoints
- **dtos/**: Input and output schema validation

### Main Features

#### Notifications with automatic retention
`notifications-retention.service.ts` cleans up old notifications automatically:
```bash
npm run notifications:cleanup
```

#### Pagination
`pagination.ts` standardizes paginated collections with limit, offset, and sorting.

#### Observability
The `observability/` module provides structured logging for monitoring.

#### Performance tests
The `performance/` folder contains Artillery scenarios to measure:
- Server throughput
- Latency of critical endpoints
- Behavior under load

### TypeScript Strict Mode

The project runs with `"strict": true`:

- ✔️ No implicit `any`
- ✔️ Explicit parameter and return types
- ✔️ Null/undefined safety checks
- ✔️ Strict type checking

**Example:**
```typescript
// ✅ Correct
function getUserById(id: number): Promise<User | null> {
  return prisma.user.findUnique({ where: { id } });
}

// ❌ Incorrect
function getUser(id) {  // Missing types!
  return prisma.user.findUnique({ where: { id } });
}
```

### Migrations

Migrations are managed with Prisma:

```bash
# Create a new migration after editing schema.prisma
npm run prisma:migrate
# You will be prompted for a name (e.g. "add_user_avatar")

# Generate migration SQL only (without applying)
prisma migrate dev --name migration_name --create-only

# Production deploy (non-interactive)
npm run test:db:deploy

# View migration status
prisma migrate status

# Reset database (development only)
prisma migrate reset
```

**Best practices:**
- Write small, logical migrations
- Always test migrations locally before pushing
- Do not delete existing migrations; create follow-up migrations for fixes
- Describe schema changes in the migration commit

### Rate Limiting

The backend applies rate limiting to sensitive endpoints:
- **Authentication** (login, register): max 5 attempts per IP/minute
- **Password recovery**: max 3 attempts per e-mail/minute
- **Reset code verification**: max 5 attempts per token

### Security

- ✅ Passwords hashed with bcrypt (10+ rounds)
- ✅ Expiring JWTs + refresh tokens
- ✅ Origin-scoped CORS
- ✅ DTO input validation on all endpoints
- ✅ SQL injection prevention (Prisma ORM)
- ✅ Request payload sanitization
- ✅ Rate limiting on sensitive endpoints
- ✅ Time-limited reset tokens (TTL)
- ✅ E-mail responses do not leak user existence

## Recommended Documentation

- [Prisma Documentation](https://www.prisma.io/docs/)
- [Express.js Documentation](https://expressjs.com/)
- [JWT.io](https://jwt.io/) - Introduction to JSON Web Tokens
- [OWASP](https://owasp.org/www-project-top-ten/) - Security best practices

## Usage Examples

### Test API Locally with curl

```bash
# 1. Register a new user
curl -X POST http://localhost:3333/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "StrongPassword123!",
    "username": "user"
  }'

# Response:
# {
#   "user": { "id": 1, "email": "user@example.com", ... },
#   "tokens": { "accessToken": "eyJxxx...", "refreshToken": "eyJyyy..." }
# }

# 2. Log in
curl -X POST http://localhost:3333/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "StrongPassword123!"
  }'

# 3. Call an authenticated endpoint
curl -X GET http://localhost:3333/auth/me \
  -H "Authorization: Bearer eyJxxx..."
```

### Using Postman/Insomnia

1. Import `insomnia-collection.json` (when available)
2. Set `{{BASE_URL}}` to `http://localhost:3333`
3. Set `{{ACCESS_TOKEN}}` after logging in
4. Run requests from Collections

### Frontend Integration

```typescript
// services/api.ts
const API_BASE = "http://localhost:3333";

export async function register(email: string, password: string) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, username: email.split("@")[0] }),
  });
  return res.json();
}

export async function login(email: string, password: string) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  localStorage.setItem("accessToken", data.tokens.accessToken);
  return data;
}

export async function getFeed(token: string) {
  const res = await fetch(`${API_BASE}/feed`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
}
```

## Deployment

### Production Preparation

```bash
# 1. Build TypeScript
npm run build

# 2. Verify build artifacts
ls -la dist/

# 3. Deploy migrations to production DB
npm run test:db:deploy

# 4. Start server
npm run start
```

### Production Environment Variables

In production, create `.env` in the backend root (do not commit!) containing:

```bash
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@prod-db.example.com:5432/truth_or_dare
DIRECT_URL=postgresql://user:pass@prod-db.example.com:5432/truth_or_dare
JWT_SECRET=<generate-secure-128-bit-key>
JWT_REFRESH_SECRET=<generate-secure-128-bit-key>
PORT=3000
```

### Monitoring

In production, recommended safeguards include:
- Structured logging via the observability module
- Alerts for authentication errors
- Load and latency monitoring with Artillery
- Automated database backups
- Health checks on `/health`

### Database Connection Error

```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solution:** Check that PostgreSQL is running and that `DATABASE_URL` credentials are valid.

### Migration Error

```
Error: P3014 Prisma Migrate could not create the shadow database
```

**Solution:** Ensure the PostgreSQL user has permissions to create databases, or configure `shadowDatabaseUrl` in `prisma/schema.prisma`.

### Port Already in Use

```
Error: listen EADDRINUSE :::3333
```

**Solution:** Change the port in `.env` or terminate the process bound to that port:
```bash
# Windows
netstat -ano | findstr :3333
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:3333 | xargs kill -9
```

### Missing Modules After `npm install`

```bash
npm install
npm run prisma:generate
```

## Performance Testing

Load tests with Artillery validate server throughput and latency:

```bash
# Run load test
cd performance
artillery run load-test.yml
```

**Monitored metrics:**
- Throughput (requests/second)
- Latency (p50, p95, p99)
- Error rate
- Memory usage

## Contributing

To contribute new features or fixes:

### Workflow

1. **Create a descriptive branch:**
   ```bash
   git checkout -b feature/new-feature
   # or
   git checkout -b fix/bug-fix
   ```

2. **Implement the feature/fix:**
   - Follow domain module boundaries
   - Add explicit TypeScript types
   - Create DTOs for input validation
   - Write automated tests

3. **Run tests:**
   ```bash
   npm run test:full
   ```

4. **Commit and Push:**
   ```bash
   git commit -m "feat: clear description of change"
   git push origin feature/new-feature
   ```

5. **Open a Pull Request** describing the changes

### Code Standards

- **Descriptive names**: `createUserWithEmailVerification()` rather than `doStuff()`
- **Explicit types**: Always use TypeScript types
- **DTOs for validation**: Classes/schemas validating incoming payloads
- **Error handling**: Explicit handling with clear error responses
- **Logging**: Use the observability module for structured logs

### Before Submitting PR

- ✅ All tests pass: `npm run test:full`
- ✅ Code compiles cleanly: `npm run build`
- ✅ Type-check passes: `npx tsc --noEmit`
- ✅ Acceptable query performance (no N+1 issues)
- ✅ Adequate test coverage

## License

This project is proprietary property.
