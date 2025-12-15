# Yomi - Smart Reminder App

## Overview

Yomi is a smart reminder web application that helps users manage appointments using time, location, and travel distance to send intelligent notifications. The app calculates travel time from a saved home location to appointment destinations and provides "leave now" reminders. Built as a mobile-first progressive web app with a React frontend and Express backend.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state caching and synchronization
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style variant)
- **Build Tool**: Vite with custom plugins for Replit integration

### Backend Architecture
- **Runtime**: Node.js with Express
- **API Design**: RESTful JSON API under `/api` prefix
- **Development**: Hot module replacement via Vite middleware in development mode
- **Production**: Static file serving from `dist/public` directory

### Data Storage
- **Database**: PostgreSQL via Drizzle ORM
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Tables**:
  - `users` - User authentication (id, username, password)
  - `tasks` - Appointments/reminders (title, date, time, location, status, travel info)
  - `savedPlaces` - Frequently visited locations (name, address, type)
  - `settings` - App preferences (home location, early arrival buffer, language)

### Key Design Patterns
- **Shared Schema**: Database schema defined in `shared/` directory, accessible by both client and server
- **Type Safety**: Zod schemas generated from Drizzle tables using drizzle-zod for validation
- **Mobile-First Layout**: `MobileLayout` component wraps all pages with bottom navigation and floating action button
- **API Abstraction**: Client-side API calls centralized in `client/src/lib/api.ts`

### Travel Calculation Logic
- Uses Haversine formula for distance calculation between coordinates
- Estimates travel time based on transport mode (drive: 40km/h, walk: 5km/h, transit: 25km/h)
- Fallback to local calculation when external APIs unavailable

## External Dependencies

### Database
- **PostgreSQL**: Required, connection via `DATABASE_URL` environment variable
- **Drizzle Kit**: Database migrations stored in `/migrations` directory

### UI Components
- **Radix UI**: Headless component primitives for accessibility
- **Lucide React**: Icon library
- **shadcn/ui**: Pre-styled component collection

### Third-Party Services
- **Geolocation API**: Browser's native geolocation for "use current location" features
- No external mapping APIs currently integrated; travel calculations are local estimates

### Session Management
- **connect-pg-simple**: PostgreSQL session store support available
- **express-session**: Session middleware configured

### Build & Development
- **esbuild**: Server bundling for production
- **Vite**: Client bundling with React plugin and Tailwind CSS integration