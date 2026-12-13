# Care for Pastoralists Organization (CFPO) — NGO Website

A full-stack NGO website for Care for Pastoralists Organization (CFPO) with a unified single-port architecture. Features a React + TypeScript frontend covering Home, About Us, Our Work (six programs + gallery), Get Involved (Donate, Partner), Blog, Events, and Contact, plus an Express + TypeScript + MySQL backend that powers admin login and public news publishing.

## Architecture

This project uses a modern, unified single-port architecture for simplicity and production efficiency:

```
CFPO/
├── src/
│   ├── server/           # Backend (Express + TypeScript)
│   │   ├── config/      # Database and auth configuration
│   │   ├── middleware/  # Advanced middleware (security, logging, error handling)
│   │   ├── routes/      # API route handlers
│   │   └── services/    # Business logic layer
│   ├── client/          # Frontend (React + TypeScript + Vite)
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Page components
│   │   ├── lib/         # API clients and utilities
│   │   └── data/        # Static content data
│   └── shared/          # Shared types and utilities
├── public/              # Static assets
└── scripts/             # Database migration and seeding scripts
```

**Development Mode:**
- Frontend runs on port 3000 (Vite dev server)
- Backend API runs on port 4000 (Express)
- Vite proxies `/api` requests to the backend
- Single entry point: `http://localhost:3000`

**Production Mode:**
- Unified server on port 3000 (Express)
- Serves both static frontend and API routes
- Single entry point: `http://localhost:3000`

## Quick Start

```bash
# Install all dependencies
npm install

# Setup environment variables (edit .env with your database and auth configuration)
# The .env file is already configured for port 3000

# Run development mode (both frontend and backend)
npm run dev
# Access at: http://localhost:3000

# Build for production
npm run build

# Start production server
npm start
# Access at: http://localhost:3000
```

## Current State

- **Frontend**: Fully designed and built with React + TypeScript + Tailwind CSS. All pages, navigation, and content are real and working, driven by typed data files in `src/client/data/`.
- **Backend**: Express + TypeScript with MySQL, featuring:
  - Advanced middleware for security (rate limiting, security headers)
  - Business-grade logging system
  - Centralized error handling
  - Service layer for business logic separation
  - Health check endpoint
  - Authentication with JWT
  - Admin dashboard for content management
- **Architecture**: Clean separation of concerns with service layer, middleware pipeline, and type-safe APIs.

## Features

### Advanced Backend Features
- **Security Middleware**: Rate limiting, security headers, request validation
- **Logging System**: Structured logging with different log levels (INFO, WARN, ERROR, DEBUG)
- **Error Handling**: Centralized error handling with custom error classes
- **Service Layer**: Business logic separated from route handlers
- **Type Safety**: Full TypeScript coverage with shared types

### Frontend Features
- **Modern React**: Using React 18 with hooks and functional components
- **Routing**: React Router for client-side navigation
- **Styling**: Tailwind CSS for utility-first styling
- **Animations**: Framer Motion for smooth transitions
- **Type Safety**: Full TypeScript coverage

## Available Scripts

- `npm run dev` - Start development server (frontend + backend)
- `npm run dev:server` - Start only the backend server
- `npm run dev:client` - Start only the frontend with Vite
- `npm run build` - Build both frontend and backend for production
- `npm run build:server` - Build only the backend
- `npm run build:client` - Build only the frontend
- `npm start` - Start production server (unified)
- `npm run preview` - Preview production build
- `npm run db:migrate` - Run database migrations
- `npm run db:seed-admin` - Seed the initial admin account
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking

## Environment Configuration

Edit `.env` file to configure:

```env
# Server
PORT=3000
CLIENT_ORIGIN=http://localhost:3000

# MySQL Database
DATABASE_URL=mysql://user:password@localhost:3306/cfpo
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_DATABASE=cfpo
MYSQL_USER=root
MYSQL_PASSWORD=your_password

# Authentication
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=8h

# Admin Account
ADMIN_EMAIL=admin@cfpoethiopia.org
ADMIN_PASSWORD=Demo@12345CFPO
ADMIN_FULL_NAME=CFPO Administrator
DEMO_LOGIN_ENABLED=true
```

## Next Steps

1. Configure your environment in `.env`
2. Stand up a MySQL database and run: `npm run db:migrate`
3. Seed your first admin account: `npm run db:seed-admin`
4. Swap the placeholder copy and images in `src/client/data/` for your real content
5. Wire Contact and Newsletter forms to the backend routes
6. Deploy the unified server to a Node hosting platform with MySQL access

## Deployment

The unified architecture makes deployment simple:

1. Build the project: `npm run build`
2. Set environment variables on your hosting platform
3. Ensure MySQL database is accessible
4. Run: `npm start`

The server will serve both the frontend and API from a single port (3000).
