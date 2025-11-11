# SmartBudget.AI

## Overview

SmartBudget.AI is a personal finance management application designed to help users track income, expenses, budgets, and subscriptions. It provides AI-powered insights to facilitate better financial decisions and spending habit management. The project features multi-user authentication via Supabase with row-level security. Recently underwent a comprehensive premium redesign featuring glass-morphism effects, editorial typography (Inter Tight, Satoshi), and emotional design principles while maintaining all existing functionality.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built with React 18 and TypeScript, utilizing Vite for fast development and optimized builds. UI components are derived from `shadcn/ui` (New York style) based on Radix UI primitives, styled with Tailwind CSS following Fluent Design principles. Typography uses Inter and JetBrains Mono. State management relies on TanStack Query for server state and React hooks for UI state. Key design decisions include a custom HSL color system with CSS variables, a component-based architecture, responsive grid layouts, and `react-hook-form` with Zod for type-safe form handling.

### Backend Architecture
The backend uses Express.js with TypeScript and Node.js (ESM). It features a RESTful API with standard HTTP methods, Zod for validation, and robust error handling. The database layer employs Drizzle ORM for type-safe queries and schema management, with a schema-first approach. Core entities include Transactions, Budgets, and Subscriptions, using UUID primary keys. Architectural patterns include a Repository pattern, Zod schema validation at API boundaries, and shared types between client and server.

### Data Model
- **Transactions**: Stores income and expense records with amount, type, category, note, and date. Features user-scoped queries via Supabase RLS, date range filtering, and precise numeric currency values.
- **Budgets**: Manages monthly budgets with a total amount and fixed 7-category limits stored as a JSON object (Rent, Groceries, Transport, Utilities, Entertainment, Misc, Subscriptions). Supports user-scoped queries and budget vs. actual spending comparisons. Category keys are normalized (trim + lowercase) for consistent matching.
- **Subscriptions**: Tracks recurring payments including name, amount, frequency, next due date, and active status (boolean type). Supports user-scoped queries and enables cost forecasting. Query filters use `.eq("active", true)` for boolean comparison.
- **Analytics**: The dashboard aggregates monthly income, expenses, balance, and remaining budget, with real-time calculations and client-side insight generation. The `getInsightsSummary` service provides comprehensive metrics including burn rate, days left, top/overspent categories, and upcoming subscriptions.

### UI/UX Decisions
- **Color Scheme**: Premium color palette with off-white background (#F8F9FB light, #0A1628 dark), vibrant mint green primary (#16C47F), theme-aware CSS variables for FOUC prevention
- **Typography**: Inter Tight for headings, Satoshi for body text, JetBrains Mono for numerical displays and amounts
- **Component Library**: `shadcn/ui` (New York style) with Radix UI primitives
- **Styling**: Tailwind CSS with extended theme (glass shadows, custom animations)
- **Glass-morphism**: Backdrop blur effects with semi-transparent backgrounds for depth
- **Animations**: Framer-motion spring physics, animated counters, fade-up effects, skeleton loaders
- **Responsiveness**: Responsive grid layouts (1-column mobile, 2-column tablet, 4-column desktop)
- **Design Principles**: Editorial minimalism with emotional design and premium interactions
- **Data Visualization**: Glass-morphic cards with gradient backgrounds, progress bars, status badges
- **Forms**: `react-hook-form` with Zod validation for robust and type-safe user input
- **Date Handling**: Native HTML5 `<input type="date">` for user-friendly date selection
- **Amount Input**: String-based input with precise decimal handling (no truncation)

### Feature Specifications
- **Multi-user Authentication**: Login, Signup, AuthContext, Protected Routes, Logout implemented.
- **Row-Level Security (RLS)**: All data queries are properly filtered by the authenticated user.
- **Schema Transformation**: `snake_case` to `camelCase` transformation for consistency.
- **Transactions Management**: Add, edit, delete transactions with amount validation, type badges, and INR formatting. Includes a dialog for editing transactions. Transaction list shows first 4 items by default with expandable "See All (X more)" toggle for remaining items.
- **Budgets Management**: Fixed 7-category system with inline editing, initialization to ₹0, and validation for category limits <= total budget. Progress bars and overspend alerts. Category normalization (trim + lowercase) ensures accurate budget-vs-spending comparisons. Budget editor shows first 4 categories by default with expandable "See All (X more)" toggle for remaining 3 categories.
- **Subscriptions Management**: Add, edit, delete subscriptions with modal forms, validation, status badges, and INR formatting. Uses boolean `active` field (migrated from text).
- **AI Insights Infrastructure**: Complete service layer with `getInsightsSummary` providing 15+ metrics: totals, balance, remaining budget, burn rate, days left (month-aware for past/current/future), top 5 categories by spending, overspent categories, and upcoming subscriptions (next 30 days). Client-side OpenAI API integration (GPT-4o-mini) with strict JSON parsing:
  - **Unified Service (`insights.ts`)**: `getInsightCards({ userId?, yearMonth })` with 10-minute in-memory caching, honors explicit userId or uses authenticated user
  - **AI Client (`aiClient.ts`)**: OpenAI chat completions API with GPT-4o-mini model, separate system and user prompts, temperature 0.8, max_tokens 500
  - **Prompt Engineering**: Requests exactly 5 insight cards with max 150 char text, enforces forecast and subscription card types
  - **Parser (`insightParser.ts`)**: 3-tier JSON extraction (direct parse, code block regex, array match), field sanitization, length clamping
  - **Validation**: Ensures at least 1 forecast and 1 subscription card when applicable
  - **Fallback Synthesis**: Generates 3 local cards from summary data when API key is missing or AI fails
  - **Type Safety**: All cards validated against `InsightCard` interface with enum checking
  - **Error Resilience**: Multiple fallback layers ensure app never breaks (API key missing → AI error → summary error → minimal error card)
  - **Environment Variable**: Uses `VITE_OPENAI_API_KEY` for API authentication
- **CSV Export**: Client-side export of transactions by month, with typed data access, UTF-8 BOM, proper escaping, and user-friendly UX.
- **Dashboard**: Displays key financial metrics, including an "Over Budget" badge when applicable.
- **Routing**: Explicit `/dashboard` route with root `/` redirecting.
- **Category Synchronization**: Fixed categories (rent, groceries, transport, utilities, entertainment, misc, subscriptions) are synchronized across relevant forms and budget with trim + lowercase normalization.
- **Currency Formatting**: `formatINR()` utility using `Intl.NumberFormat('en-IN')` for consistent INR display across the application.

## External Dependencies

### Database
- **Neon Serverless PostgreSQL**: Cloud-hosted PostgreSQL.

### UI Libraries
- **Radix UI**: Headless UI component primitives.
- **Lucide React**: Icon library.
- **date-fns**: Date manipulation utilities.
- **shadcn/ui**: Component library.
- **cmdk**: Command palette.
- **embla-carousel-react**: Carousel functionality.

### Development Tools
- **TypeScript**: Type checking.
- **Vite**: Development server and bundler.
- **esbuild**: Server-side bundling.
- **PostCSS & Autoprefixer**: CSS processing.

### Validation & Forms
- **Zod**: Schema validation.
- **react-hook-form**: Form state management.
- **@hookform/resolvers**: Zod integration for react-hook-form.
- **drizzle-zod**: Zod schema generation from Drizzle.

### Styling Dependencies
- **Tailwind CSS**: Utility-first CSS framework.
- **tailwindcss-animate**: Animation utilities.
- **class-variance-authority**: Type-safe variant management.
- **clsx & tailwind-merge**: Conditional className composition.