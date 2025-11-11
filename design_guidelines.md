# SmartBudget.AI Design Guidelines

## Design Approach

**Selected Approach:** Reference-Based (Mogutable, Mintboxx, And Then Jupiter)  
**Rationale:** Premium personal finance requires emotional engagement beyond standard design systems. Editorial minimalism creates trust through sophistication while maintaining financial data clarity.

**Core Principles:** Glass-morphism depth, fluid micro-interactions, editorial typography hierarchy, premium tactile feel

## Color System

**Light Mode (Primary):**
- Background: #F8F9FB (off-white)
- Text Primary: #0E1116 (rich dark)
- Accent Success/Growth: #16C47F (vibrant green)
- Borders/Dividers: #D9D9D9 (muted gray)
- Glass Cards: rgba(255, 255, 255, 0.7) with backdrop-blur-xl

**Dark Mode:**
- Background: #0A1628 (deep blue-gray)
- Text Primary: #F8F9FB
- Accent: #00FFB3 (neon mint)
- Cards: rgba(15, 30, 60, 0.6) with backdrop-blur-xl
- Subtle gradient overlays: linear-gradient(135deg, rgba(0,255,179,0.1) 0%, rgba(22,196,127,0.05) 100%)

**Interaction States:**
- Hover: Neon accent glow (box-shadow: 0 0 20px rgba(22,196,127,0.3))
- Active/Selected: Green accent with 95% opacity
- Shadows: rgba(14,17,22,0.1) to rgba(14,17,22,0.15)

## Typography

**Font Stack:**
- Display/Headings: Inter Tight (700-800 weight) / Satoshi (via Google Fonts)
- Body/UI: Inter (400-600) / General Sans
- Monospace: JetBrains Mono (for amounts)

**Hierarchy:**
- Hero Headline: text-6xl font-bold tracking-tight
- Page Title: text-4xl font-bold
- Section Headers: text-2xl font-semibold tracking-tight
- Card Titles: text-xl font-semibold
- Metric Labels: text-sm font-medium uppercase tracking-wide
- Body: text-base font-normal
- Financial Amounts: text-3xl font-mono font-bold

## Layout System

**Spacing Primitives:** 8pt system - use Tailwind units of 2, 4, 6, 8, 12, 16  
- Card padding: p-8
- Section spacing: gap-8, mb-16
- Component margins: space-y-6
- Grid gaps: gap-6

**Grid System:**
- Dashboard: grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6
- Container: max-w-7xl mx-auto px-6
- Corner radius: rounded-2xl (consistent 2xl throughout)

## Component Library

### Header
Fixed glass-morphic top bar with backdrop-blur-2xl, subtle bottom border. Logo left, navigation center, user profile right. Height: h-20. Smooth scroll-triggered shadow appearance.

### Hero Section (Marketing Pages)
Full-width hero with gradient overlay, centered headline, subheadline, dual CTA buttons (primary solid green, secondary glass-morphic with blur). Background: abstract financial growth visualization or subtle animated gradient mesh. Height: 80vh. Buttons have backdrop-blur-lg backgrounds with hover glow.

### Dashboard Metric Cards
Glass-morphic cards with backdrop-blur-xl, subtle border (border-white/10). Icon top-left with gradient background circle. Large animated metric (count-up effect), small label above, trend indicator below with micro-arrow icon. Padding: p-8. Hover: lift with increased shadow and subtle glow.

### Transaction Cards
Alternating list with glass-morphic containers. Each transaction: left-aligned description with category pill, right-aligned amount in mono font. Smooth fade-up animation on scroll. Swipe gestures for edit/delete on mobile.

### AI Insights Carousel
Floating carousel with auto-slide (easeInOut cubic). Glass-morphic insight cards with icon, bold title, description, action link. Parallax hover effect (slight rotation on mouse move). Navigation dots below with smooth transitions.

### Budget Progress Bars
Pill-style progress bars with rounded-full ends, gradient fills. Each category row shows: icon, category name, allocated/spent amounts (mono font), animated progress bar. Over-budget state: pulsing red glow animation.

### Subscription Cards
Grid layout with glass-morphic cards. Service logo/icon top, service name, amount (large mono), billing cycle pill, next due date. Status badge (Active/Paused) with subtle glow. Quick action icons bottom-right.

## Motion & Animation

**Framer Motion Patterns:**
- Card entrance: fade-up with spring physics (stagger children by 0.1s)
- Number counters: count-up animation on mount (duration: 1.5s, easeOut)
- Carousel: auto-slide every 5s, swipe-enabled, spring transitions
- Hover effects: scale(1.02) with 0.3s ease, parallax rotation on metric cards
- Page transitions: fade with slide-up (duration: 0.4s)
- Progress bars: width transition with spring timing

**Timing:** Use spring presets for organic feel, cubic-bezier(0.4,0,0.2,1) for UI interactions.

## Accessibility

All interactive elements have proper aria-labels and keyboard support. Focus-visible rings in accent green. Color-blind safe indicators (icons + text). Screen reader announcements for count-up animations and carousel changes. Reduced motion respects prefers-reduced-motion.

## Images

**Hero Image (Marketing/Landing):** Abstract financial growth visualization—flowing lines representing data trends, subtle particle effects suggesting AI intelligence, gradient overlays in brand colors. Placement: full-width hero background with overlay for text contrast.

**Dashboard:** Icon-only approach using lucide-react (TrendingUp, Wallet, PieChart, Sparkles for AI). Size-6 to size-8 with gradient backgrounds in circular containers.

## Icon Library

Use lucide-react exclusively. Standard sizes: size-5 (navigation), size-6 (cards), size-4 (inline actions). Apply gradient backgrounds to primary icons using CSS.