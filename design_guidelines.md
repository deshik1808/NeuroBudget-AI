# SmartBudget.AI Design Guidelines

## Design Approach

**Selected Approach:** Design System (Fluent Design)  
**Rationale:** SmartBudget.AI is a data-intensive financial productivity tool requiring clarity, efficiency, and learnability. Fluent Design excels at information-dense applications with strong visual hierarchy and professional aesthetics.

## Typography

**Font Families:**
- Primary: Inter (via Google Fonts) - excellent legibility for financial data
- Monospace: JetBrains Mono - for numerical displays and transaction amounts

**Hierarchy:**
- Page Title: text-3xl font-bold
- Section Headers: text-xl font-semibold
- Card Titles: text-lg font-medium
- Body Text: text-base font-normal
- Captions/Labels: text-sm font-medium
- Transaction Amounts: text-lg font-mono font-semibold
- Dashboard Metrics: text-4xl font-bold font-mono

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, and 8  
- Component padding: p-6
- Card spacing: gap-4, gap-6
- Section margins: mb-8
- Form fields: space-y-4

**Grid System:**
- Dashboard cards: 4-column grid (grid-cols-1 md:grid-cols-2 xl:grid-cols-4)
- Main content: 2-column grid for larger sections (grid-cols-1 lg:grid-cols-2)
- Container: max-w-7xl mx-auto px-4

## Component Library

### Header
- Fixed top bar with shadow
- Left: App logo + month selector dropdown
- Right: Export CSV button with icon
- Height: h-16
- Use Heroicons for all icons

### Dashboard Cards
- Rounded borders with subtle shadow
- Icon in top-left (from lucide-react: TrendingUp, TrendingDown, Wallet, PiggyBank)
- Label text at top
- Large metric display (font-mono)
- Small comparison indicator below (e.g., "+12% from last month")
- Padding: p-6
- Minimum height for consistency

### AddTransactionForm
- Compact horizontal layout on desktop, stack on mobile
- Fields: Amount (large input), Category (dropdown), Description, Date, Type toggle (Income/Expense)
- Submit button: full-width on mobile, inline on desktop
- Input styling: border with focus ring, rounded corners
- Required field indicators

### TransactionList
- Table layout on desktop, card layout on mobile
- Columns: Date, Description, Category, Amount (right-aligned, font-mono)
- Alternating row backgrounds for readability
- Action icons: Edit, Delete (small, subtle)
- Pagination or infinite scroll for long lists
- Empty state with illustration placeholder

### BudgetEditor
- Category rows with progress bars
- Each row: Category name, allocated amount, spent amount, progress indicator
- Visual indicators when over/under budget (icon, not color-dependent)
- Add Category button at bottom
- Inline editing capability

### Subscriptions
- Card-based layout (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)
- Each subscription card: Service name, amount, billing cycle, next due date
- Status indicators (Active/Paused)
- Quick actions: Edit, Cancel

### AiInsights
- Card-based panel
- Insight cards with icon, title, description, action link
- Priority levels indicated by icon type (Info, Warning, Success)
- "View More" expansion for detailed recommendations
- Loading skeleton states

## Interaction Patterns

**Buttons:**
- Primary: solid background, medium font-weight, px-6 py-2 rounded
- Secondary: border style, same padding
- Icon buttons: p-2, rounded-full on hover
- Disabled state: reduced opacity

**Forms:**
- Labels above inputs
- Helper text below fields
- Error messages inline with icon
- Focus states with ring utility
- Consistent input heights (h-10 for text inputs)

**Cards:**
- Consistent shadow depth (shadow-sm)
- Rounded corners (rounded-lg)
- Hover state: subtle shadow increase on interactive cards

## Accessibility

- All interactive elements have aria-labels
- Form inputs paired with labels (for/id)
- Color-independent status indicators (use icons + text)
- Keyboard navigation support (focus-visible rings)
- Sufficient text contrast ratios
- Screen reader announcements for dynamic updates

## Animations

Use sparingly:
- Smooth transitions on dropdown menus (transition-all duration-200)
- Progress bar fills (transition-width duration-500)
- Card hover elevations (transition-shadow duration-300)
- No decorative animations that distract from data

## Images

**No hero images needed** - this is a functional dashboard application.

**Icon Usage:**
- Use lucide-react throughout (consistent stroke-width)
- Dashboard metric icons: size-8
- Action icons: size-4
- Navigation icons: size-5