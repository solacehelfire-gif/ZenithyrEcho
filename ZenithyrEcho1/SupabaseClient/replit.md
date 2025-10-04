# Spoon Tracker Application

## Overview

Spoon Tracker is a health and wellness application designed to help users manage their daily energy levels using the "Spoon Theory" concept. The application allows users to track activities, monitor energy expenditure, journal their experiences, and visualize trends over time. Built with a modern React frontend and Express backend, it provides an intuitive interface for managing daily energy budgets.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React 18 with TypeScript for type-safe UI development
- Vite as the build tool and development server
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management and caching
- Shadcn UI component library built on Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens

**Design Patterns:**
- Component-based architecture with clear separation between UI components (`/components/ui`), feature components (`/components/dashboard`, `/components/auth`), and pages
- Custom hooks for reusable logic (`use-mobile`, `use-toast`)
- Form handling with React Hook Form and Zod validation
- Query-based data fetching with automatic cache invalidation
- Custom authentication state management without external auth providers

**Key Architectural Decisions:**
- **Client-side routing**: Uses Wouter instead of React Router for a smaller bundle size
- **UI Components**: Leverages Shadcn UI's copy-paste approach for full component control and customization
- **State Management**: TanStack Query handles all server state, eliminating need for Redux/Context for API data
- **Type Safety**: Shared TypeScript types between client and server via `/shared` directory

### Backend Architecture

**Technology Stack:**
- Node.js with Express framework
- TypeScript for type-safe server code
- Drizzle ORM for database interactions
- PostgreSQL via Neon Database serverless driver
- In-memory storage fallback (MemStorage) for development/testing

**Design Patterns:**
- RESTful API architecture with clear endpoint structure (`/api/auth`, `/api/activities`, `/api/journal`, `/api/analytics`)
- Storage abstraction layer (IStorage interface) allowing swappable implementations
- Middleware-based request processing (authentication, logging, JSON parsing)
- Schema-first approach with Drizzle and Zod validation

**Key Architectural Decisions:**
- **Database Abstraction**: IStorage interface enables easy switching between in-memory and PostgreSQL storage
- **Authentication Strategy**: Simple header-based authentication (`x-user-id`) rather than complex session/JWT systems
- **Schema Sharing**: Database schemas defined once in `/shared/schema.ts` and used across client/server
- **Development Experience**: Vite middleware integration for hot module replacement during development

### Data Model

**Core Entities:**

1. **Users**
   - Stores user credentials and daily spoon allocation
   - Fields: id, email, dailySpoons (default: 12), createdAt

2. **Activities**
   - Tracks individual energy-consuming tasks
   - Fields: id, userId, name, spoonsUsed, category, activityTime, createdAt
   - Categories: self-care, work, social, household, health

3. **Journal Entries**
   - Records daily mood and notes
   - Fields: id, userId, date, mood (happy/neutral/sad), notes, createdAt

4. **Daily Spoon Allocations**
   - Tracks day-specific spoon budgets (overrides default)
   - Fields: id, userId, date, allocatedSpoons, createdAt

**Data Flow:**
- Client components fetch data via TanStack Query
- Mutations automatically invalidate related queries for UI consistency
- Server validates all inputs using Zod schemas before database operations
- Shared TypeScript types ensure type safety across the full stack

### API Structure

**Authentication Endpoints:**
- `POST /api/auth/signup` - User registration
- `POST /api/auth/signin` - User login

**Resource Endpoints:**
- `GET /api/user/profile` - Fetch user profile
- `PUT /api/user/daily-spoons` - Update daily spoon allocation
- `GET /api/activities?date={date}` - Get activities for specific date
- `POST /api/activities` - Log new activity
- `DELETE /api/activities/:id` - Remove activity
- `GET /api/journal?date={date}` - Get journal entries
- `POST /api/journal` - Create/update journal entry
- `GET /api/analytics/weekly?startDate={date}&endDate={date}` - Weekly activity summary

**API Design Principles:**
- RESTful resource-oriented URLs
- Query parameters for filtering (date-based queries)
- Consistent JSON request/response formats
- Authentication via custom header (`x-user-id`)

## External Dependencies

### Database
- **Neon Database**: Serverless PostgreSQL provider
- **Drizzle ORM**: TypeScript ORM for schema definition and queries
- **Connection**: Via `@neondatabase/serverless` driver using `DATABASE_URL` environment variable

### UI Component Libraries
- **Radix UI**: Headless UI primitives for accessible components (dialogs, dropdowns, tooltips, etc.)
- **Shadcn UI**: Pre-styled component collection built on Radix
- **Lucide React**: Icon library for consistent iconography

### Development Tools
- **Replit Plugins**: Custom Vite plugins for development (`@replit/vite-plugin-runtime-error-modal`, `@replit/vite-plugin-cartographer`, `@replit/vite-plugin-dev-banner`)
- **esbuild**: Fast JavaScript bundler for production builds
- **tsx**: TypeScript execution for development server

### Styling
- **Tailwind CSS**: Utility-first CSS framework
- **PostCSS**: CSS processing with Autoprefixer
- **Custom Design System**: Color palette and spacing defined in CSS variables for theme consistency

### Form & Validation
- **React Hook Form**: Form state management with `@hookform/resolvers`
- **Zod**: Schema validation library
- **drizzle-zod**: Integration between Drizzle schemas and Zod validation

### Notable Architecture Notes
- No traditional authentication service (Supabase, Auth0, etc.) - custom implementation
- No global state management library needed - TanStack Query handles server state
- Monorepo structure with shared types between client/server
- Environment-aware builds (development uses Vite middleware, production serves static files)