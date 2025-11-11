# SmartBudget.AI

## Overview

SmartBudget.AI is a personal finance management application designed to help users track income, expenses, budgets, and subscriptions. It provides AI-powered insights to facilitate better financial decisions and spending habit management. The project is currently undergoing a migration to Supabase for robust multi-user authentication and row-level security. The application features a responsive, data-intensive interface optimized for financial data visualization.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built with React 18 and TypeScript, utilizing Vite for fast development and optimized builds. UI components are derived from `shadcn/ui` (New York style) based on Radix UI primitives, styled with Tailwind CSS following Fluent Design principles. Typography uses Inter and JetBrains Mono. State management relies on TanStack Query for server state and React hooks for UI state. Key design decisions include a custom HSL color system with CSS variables, a component-based architecture, responsive grid layouts, and `react-hook-form` with Zod for type-safe form handling.

### Backend Architecture
The backend uses Express.js with TypeScript and Node.js (ESM). It features a RESTful API with standard HTTP methods, Zod for validation, and robust error handling. The database layer employs Drizzle ORM for type-safe queries and schema management, with a schema-first approach. Core entities include Transactions, Budgets, and Subscriptions, using UUID primary keys. Architectural patterns include a Repository pattern, Zod schema validation at API boundaries, and shared types between client and server.

### Data Model
- **Categories**: Manages customizable income and expense categories with id, userId, name, type, color, isDefault, and createdAt fields. Default system categories use special UUID '00000000-0000-0000-0000-000000000000'. Queries fetch both user-specific and default categories using `.in("user_id", [user.id, '00000000-0000-0000-0000-000000000000'])` pattern. Supports dynamic category creation, editing, and deletion with proper user ownership validation.
- **Transactions**: Stores income and expense records with amount, type, category (references dynamic categories), note, and date. Features user-scoped queries via Supabase RLS, date range filtering, and precise numeric currency values. All update/delete operations include mandatory user_id security filters.
- **Budgets**: Manages monthly budgets with a total amount and dynamic category limits stored as a JSON object. Supports user-scoped queries and budget vs. actual spending comparisons with dynamic expense categories. All update/delete operations include mandatory user_id security filters.
- **Subscriptions**: Tracks recurring payments including name, amount, frequency, next due date, and active status (boolean type). Supports user-scoped queries and enables cost forecasting. All update/delete operations include mandatory user_id security filters.
- **Analytics**: The dashboard aggregates monthly income, expenses, balance, and remaining budget, with real-time calculations and client-side insight generation. The `getInsightsSummary` service provides comprehensive metrics including burn rate, days left, top/overspent categories, and upcoming subscriptions.

### UI/UX Decisions
- **Color Scheme**: Custom color system using HSL with CSS variables for theme support.
- **Typography**: Inter for primary text, JetBrains Mono for numerical displays and amounts.
- **Component Library**: `shadcn/ui` (New York style) with Radix UI primitives.
- **Styling**: Tailwind CSS for utility-first styling.
- **Responsiveness**: Responsive grid layouts (1-column mobile, 2-column tablet, 4-column desktop for dashboard cards).
- **Design Principles**: Fluent Design principles optimized for data-intensive financial applications.
- **Data Visualization**: Optimized for financial data, including progress bars for budgets and badges for transaction types.
- **Forms**: `react-hook-form` with Zod validation for robust and type-safe user input.
- **Date Handling**: Native HTML5 `<input type="date">` for user-friendly date selection and `YYYY-MM-DD` string format for consistency.
- **Amount Input**: String-based input pattern for robust currency handling, with regex and `Number.isFinite` validation.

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