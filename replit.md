# SmartBudget.AI

## Overview

SmartBudget.AI is a personal finance management application that helps users track income, expenses, budgets, and subscriptions. The application provides AI-powered insights to help users make better financial decisions and stay on top of their spending habits. Built with a modern tech stack, it offers a responsive, data-intensive interface optimized for financial data visualization and management.

**MIGRATION IN PROGRESS:** The application is being migrated from local PostgreSQL to Supabase with multi-user authentication and row-level security (RLS).

## User Preferences

Preferred communication style: Simple, everyday language.

## Current Migration Status

**Completed:**
✅ Supabase client library installed and configured
✅ Authentication system (Login, Signup, AuthContext, Protected Routes, Logout)
✅ Database schema updated with user_id fields  
✅ Supabase data access layer created with proper user scoping and RLS support
✅ Dashboard, AddTransactionForm, and TransactionList migrated to Supabase client
✅ All data queries properly filtered by authenticated user (prevents data leaks)
✅ Schema transformation (snake_case → camelCase) implemented
✅ **Transactions feature completed:**
  - Date utilities (monthKey, startOfMonth, endOfMonth) for consistent month handling
  - AddTransactionForm with amount validation (>0, no NaN/zero/negative values)
  - TransactionList with type badges (income/expense), INR formatting, soft-fail error UI
  - **TransactionFormDialog for editing** (modal dialog with react-hook-form + Zod validation)
  - Edit/Delete buttons fully functional with proper mutations and cache invalidation
  - Form reset on dialog open ensures fresh data for each transaction
  - Dashboard uses date utilities for month calculations
  - All components tested with architect approval
✅ **Budgets feature completed:**
  - BudgetEditor rewritten for fixed 7-category system: Rent, Groceries, Transport, Utilities, Entertainment, Misc, Subscriptions
  - All 7 categories initialized to ₹0 on budget creation (totalBudget + JSON categoryLimits)
  - Inline editing per category with individual save/cancel buttons
  - Validates sum of category limits <= total budget (non-blocking warning via toast)
  - Shows progress bars per category with overspend alerts (red AlertCircle icon when spent > limit)
  - Case-insensitive transaction category matching for spend aggregation
  - INR currency formatting throughout
  - Architect approved
✅ **Subscriptions feature completed:**
  - Updated to use new field names (active, frequency, nextDue)
  - Full add/edit functionality with modal dialog form (SubscriptionFormDialog)
  - Form uses react-hook-form with Zod validation
  - **String-based amount input pattern** for robust currency handling:
    - Input uses type="text" with inputMode="numeric" for cross-browser compatibility
    - Allows free typing with no onChange manipulation (users can type "0222", clear field, etc.)
    - Two-step submit validation:
      1. Regex check `/^\d+(\.\d+)?$/` ensures clean numeric format
      2. Parse and validate `Number.isFinite(amt) && amt > 0`
    - User-friendly error messages via form.setError
  - **Native date input pattern** for simple date handling:
    - Uses native HTML5 `<input type="date">` (better mobile UX)
    - todayYMD() utility for timezone-aware default dates
    - Keeps date as YYYY-MM-DD string throughout (no Date object conversions)
    - Normalizes ISO timestamps from backend (e.g., "2025-11-18T00:00:00.000Z" → "2025-11-18")
    - Direct compatibility with Supabase date columns
  - Boolean ↔ "true"/"false" string conversion for active field
  - Shows subscription status with active/inactive badges (correct string comparison)
  - INR currency formatting for amounts
  - Create/update/delete mutations with proper cache invalidation
  - Toast notifications for success/error states
  - Architect approved

✅ **Schema transformation (camelCase ↔ snake_case) fixed:**
  - All create/update functions now properly transform field names before sending to Supabase
  - Transactions, Budgets, and Subscriptions all working correctly
  - No more "column not found" errors

✅ **Dashboard "Over Budget" Badge:**
  - Remaining Budget card shows red "Over budget" badge when remaining < 0
  - Badge conditionally rendered only when metrics.remaining is negative
  - Uses destructive variant for visual prominence
  - Calculation: Remaining = total_budget - sum(expenses for current month)
  - E2E tested and architect approved

✅ **Category Synchronization:**
  - Fixed categories synchronized across BudgetEditor, AddTransactionForm, and TransactionFormDialog
  - All expense transaction categories: rent, groceries, transport, utilities, entertainment, misc, subscriptions (lowercase values)
  - Category matching uses case-insensitive comparison
  - E2E tested and verified

✅ **Routing Enhancement:**
  - Added explicit `/dashboard` route for better semantics
  - Root `/` path redirects to `/dashboard`
  - Maintains ProtectedRoute authentication wrapper

✅ **CSV Export Feature:**
  - Client-side CSV export for transactions by month
  - **Typed Data Access Layer** (`exportTransactionsByDateRange` in supabase-db.ts):
    - Returns `Pick<Transaction, 'date' | 'type' | 'category' | 'amount' | 'note'>[]`
    - Handles authentication, RLS filtering, and pagination (1000 rows/batch)
    - Efficiently fetches large datasets (5k+ rows) without memory issues
  - **CSV Utility** (`client/src/utils/csv.ts`):
    - UTF-8 BOM for Excel compatibility with Unicode characters
    - Proper escaping of special characters (commas, quotes, newlines)
    - Headers: Date,Type,Category,Amount (INR),Note
    - Handles Drizzle numeric types (string) correctly
  - **Export UX** (Header component):
    - Loading state: Button shows "Exporting..." and is disabled during export
    - Month-aware: Only exports transactions from selected month
    - Toast notifications: Success (with count), No data, Errors
    - Download filename: `transactions-YYYY-MM.csv`
  - E2E tested and architect approved

**Remaining Work:**
🔨 Update AiInsights component for new budget schema
🔨 Test end-to-end authentication and data isolation
🔨 (Optional) Extract shared category constants to shared/constants.ts to prevent future drift
🔨 (Optional) Add unit tests for exportTransactionsByDateRange pagination and auth handling

**Schema Changes:**
- Budgets: Changed from per-category rows to monthly budget + JSON category limits with 7 fixed categories
- Subscriptions: Field renames (billingCycle→frequency, nextDueDate→nextDue, status→active)
- Transactions: Added note field (renamed from description), expense categories fixed to match budget categories
- **Fixed Categories:** ['Rent','Groceries','Transport','Utilities','Entertainment','Misc','Subscriptions']

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server for fast HMR and optimized production builds
- Wouter for lightweight client-side routing

**UI Component Strategy**
- shadcn/ui component library (New York style) with Radix UI primitives for accessible, customizable components
- Tailwind CSS for utility-first styling with custom design tokens
- Design system follows Fluent Design principles optimized for data-intensive financial applications
- Typography: Inter for primary text, JetBrains Mono for numerical displays and amounts

**State Management**
- TanStack Query (React Query) for server state management, data fetching, and caching
- Local component state with React hooks for UI state
- Query invalidation strategy ensures data consistency across related views (transactions, budgets, dashboard metrics)

**Key Design Decisions**
- Custom color system using HSL with CSS variables for theme support
- Component-based architecture with separation of concerns (presentational vs. container components)
- Responsive grid layouts (1-column mobile, 2-column tablet, 4-column desktop for dashboard cards)
- Forms use react-hook-form with Zod validation for type-safe form handling

### Backend Architecture

**Server Framework**
- Express.js with TypeScript running on Node.js
- ESM module system for modern JavaScript features
- Custom middleware for request logging and JSON parsing with raw body capture

**API Design**
- RESTful API structure with resource-based endpoints
- Standard HTTP methods (GET, POST, PATCH, DELETE) for CRUD operations
- Validation using Zod schemas shared between client and server
- Error handling with appropriate HTTP status codes and JSON error responses

**Database Layer**
- Drizzle ORM for type-safe database queries and schema management
- Schema-first approach with TypeScript inference
- Three main entities: Transactions, Budgets, and Subscriptions
- UUID primary keys generated at database level using `gen_random_uuid()`
- Date-based filtering for time-scoped queries (monthly views)

**Key Architectural Patterns**
- Repository pattern via storage abstraction layer (IStorage interface)
- Schema validation at API boundary using Zod schemas generated from Drizzle schemas
- Shared types between client and server via `shared/schema.ts`
- Separation of concerns: routes handle HTTP, storage handles data access

### Data Model

**Transactions Table**
- Stores income and expense records with amount, type, category, note, and date
- User-scoped queries via Supabase RLS (all transactions filtered by user_id)
- Supports date range queries for monthly/custom period filtering (using startOfMonth/endOfMonth utilities)
- Numeric precision: 10 digits with 2 decimal places for currency values
- Amount validation: Must be > 0, enforced on client with toast error feedback
- Display features: Type badges (income=primary, expense=secondary), INR currency formatting
- Soft-fail UI: Shows user-friendly error message if query fails

**Budgets Table**
- Monthly budget with total amount and category-specific limits
- Month stored as "YYYY-MM" format for easy filtering
- Structure: `{ month: "2025-01", totalBudget: 50000, categoryLimits: {"groceries": 15000, "utilities": 5000} }`
- Category limits stored as JSON object (flat key-value pairs)
- User-scoped queries via Supabase RLS (all budgets filtered by user_id)
- Supports budget vs. actual spending comparisons with progress bars
- Validates sum of category limits <= total budget

**Subscriptions Table**
- Recurring payment tracking with active/inactive status
- Fields: name, amount, frequency (monthly/yearly), nextDue (date), active (boolean)
- User-scoped queries via Supabase RLS (all subscriptions filtered by user_id)
- INR currency formatting for amounts
- Enables subscription cost forecasting and management

**Analytics**
- Dashboard metrics endpoint aggregates income, expenses, balance, and remaining budget by month
- Real-time calculations based on transaction data within specified date ranges
- Client-side insight generation based on budget utilization and spending patterns

## External Dependencies

### Database
- **Neon Serverless PostgreSQL**: Cloud-hosted PostgreSQL database accessed via HTTP
- Connection managed through `@neondatabase/serverless` driver
- Environment variable `DATABASE_URL` required for database connectivity
- Drizzle Kit used for schema migrations and push operations

### UI Libraries
- **Radix UI**: Headless UI component primitives (20+ component packages)
- **Lucide React**: Icon library for consistent iconography
- **date-fns**: Date manipulation and formatting utilities
- **cmdk**: Command palette component for keyboard-driven interactions
- **embla-carousel-react**: Carousel/slider functionality
- **recharts**: Charting library for data visualization (imported but usage pending)

### Development Tools
- **TypeScript**: Type checking and enhanced developer experience
- **Vite**: Development server with HMR and production bundler
- **esbuild**: Server-side bundling for production builds
- **PostCSS & Autoprefixer**: CSS processing pipeline
- **Replit plugins**: Development banner, error overlay, and cartographer for Replit environment

### Validation & Forms
- **Zod**: Schema validation library used across client and server
- **react-hook-form**: Form state management and validation
- **@hookform/resolvers**: Bridge between react-hook-form and Zod
- **drizzle-zod**: Generate Zod schemas from Drizzle table definitions

### Session Management
- **connect-pg-simple**: PostgreSQL session store (dependency present but implementation pending)
- Future authentication/session handling architecture

### Styling Dependencies
- **Tailwind CSS**: Utility-first CSS framework
- **tailwindcss-animate**: Animation utilities
- **class-variance-authority**: Type-safe variant management for components
- **clsx & tailwind-merge**: Utility for conditional className composition