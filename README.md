# SmartBudget.AI

A personal finance management application for Indian users with AI-powered financial insights.

## Features

- 💰 **Transaction Tracking** - Record income and expenses with categories
- 📊 **Budget Management** - Set monthly budgets across 7 categories
- 🔔 **Subscription Monitoring** - Track recurring payments and upcoming renewals
- 🤖 **AI-Powered Insights** - Get personalized financial advice (requires API key)
- 📈 **Financial Dashboard** - Visual overview of your financial health
- 📤 **CSV Export** - Export transactions for further analysis
- 🔐 **Multi-user Authentication** - Secure login with Supabase
- 💱 **INR Currency** - All amounts in Indian Rupees (₹)

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Replit account (if using Replit)
- Google Gemini API key (optional, for AI insights)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables (see [Configuration](#configuration))

3. Push database schema:
```bash
npm run db:push
```

4. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5000`

## Configuration

### Required Secrets

This application uses Replit Secrets for secure environment variable management.

#### Adding Secrets in Replit

1. Open the **Secrets** tool from the left sidebar (🔒 icon)
2. Click **"+ New Secret"**
3. Add the required secrets below

#### AI Insights (Optional)

To enable AI-powered financial insights, you need a Google Gemini API key:

**Secret Name:** `VITE_GEMINI_API_KEY`

**How to Get a Gemini API Key:**

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click **"Create API key"**
4. Copy the generated API key
5. Add it to Replit Secrets as `VITE_GEMINI_API_KEY`

**Without API Key:**
- The app works perfectly fine without an API key
- You'll see **local insights** based on your spending data
- The fallback system provides helpful budget tips and forecasts

**With API Key:**
- Get **5 personalized AI-generated insights** every time you view the dashboard
- Insights are witty, professional, and tailored to your spending patterns
- Cached for 10 minutes per user/month to reduce API calls

### Supported AI Providers

Currently supported:
- ✅ **Google Gemini** (`gemini-2.0-flash-exp`) - Default and recommended
  - Free tier: 1,500 requests/day
  - Best for: Financial analysis, natural language insights
  - Rate limit: ~1 call/user/minute (with 10-min caching)

Future providers (planned):
- OpenAI GPT-4
- Anthropic Claude

### Usage & Rate Limits

**API Usage Pattern:**
- 1 API call per user when dashboard loads (if cache expired)
- 10-minute cache per user/month combination
- Each call generates 5 insight cards

**Typical Monthly Usage:**
- Light user (checks daily): ~90-120 API calls/month
- Moderate user (checks 2-3x daily): ~180-270 API calls/month
- Heavy user (checks 5x daily): ~450 API calls/month

**Cost Estimate (Gemini Free Tier):**
- Free: Up to 1,500 requests/day (45,000/month)
- Perfect for personal use or small user bases
- Paid tier available if you exceed limits

**Rate Limiting:**
- Built-in 10-minute cache prevents excessive calls
- Even if user refreshes constantly, max 6 calls/hour per user
- No additional rate limiting needed for personal use

### Database Configuration

The app uses PostgreSQL with the following environment variables (auto-configured in Replit):
- `DATABASE_URL` - Connection string
- `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE` - Connection details

## Project Structure

```
smartbudget-ai/
├── client/               # Frontend React application
│   └── src/
│       ├── components/   # Reusable UI components
│       ├── pages/        # Page components
│       ├── lib/          # Utilities and API clients
│       └── services/     # Business logic and data services
├── server/               # Express.js backend
│   ├── routes.ts         # API routes
│   └── storage.ts        # Database layer
├── shared/               # Shared types and schemas
│   └── schema.ts         # Drizzle ORM models
└── README.md            # This file
```

## AI Insights Feature

### How It Works

1. **Data Collection**: Aggregates your transactions, budgets, and subscriptions
2. **Smart Prompt**: Builds a context-aware prompt with your financial summary
3. **AI Generation**: Calls Gemini API to generate 5 personalized insights
4. **Fallback System**: If API key is missing or fails, shows local insights
5. **Caching**: Caches results for 10 minutes to reduce API calls

### Insight Types

- **📈 Forecast** - Budget projections and spending trends
- **🔔 Subscription** - Upcoming renewals and subscription alerts  
- **💡 Tip** - Actionable savings suggestions
- **⚠️ Warning** - Overspending alerts
- **🎯 Alert** - Critical budget violations

### Tone & Guardrails

The AI is configured to be:
- ✅ Witty but professional (like a friendly coach)
- ✅ Encouraging when you're on track
- ✅ Gentle nudges when overspending
- ✅ India-friendly (uses ₹, culturally neutral)
- ❌ Never judgmental or preachy
- ❌ Never invents personal details
- ❌ Never makes assumptions about lifestyle

## Development

### Available Scripts

- `npm run dev` - Start development server (frontend + backend)
- `npm run build` - Build for production
- `npm run db:push` - Push schema changes to database
- `npm run db:push --force` - Force push schema (use with caution)

### Tech Stack

**Frontend:**
- React 18 with TypeScript
- Vite for fast development
- Tailwind CSS + shadcn/ui components
- TanStack Query for data fetching
- Wouter for routing

**Backend:**
- Node.js + Express.js
- Drizzle ORM for database
- PostgreSQL (Neon serverless)
- Supabase for authentication

**AI:**
- Google Gemini API
- Custom prompt engineering
- Robust fallback system

## Troubleshooting

### AI Insights Not Working

1. **Check if secret exists:**
   - Open Secrets tool in Replit
   - Verify `VITE_GEMINI_API_KEY` is present and not empty

2. **Verify API key is valid:**
   - Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
   - Check if your API key is still active
   - Generate a new one if needed

3. **Restart the application:**
   - After adding/changing secrets, restart the workflow
   - Or click "Run" in Replit to restart

4. **Check browser console:**
   - Look for `[Insights] AI generation failed` errors
   - Check the error details for API response codes

### Common Errors

**"AI provider API key not configured"**
- Solution: Add `VITE_GEMINI_API_KEY` to Replit Secrets

**"AI provider error: 400"**
- Solution: Invalid API key, generate a new one

**"AI provider error: 429 - Quota exceeded for metric"**
- **Cause:** Your API key has a quota limit of 0, meaning the free tier isn't enabled yet
- **Solution 1:** Enable the Gemini API:
  1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
  2. Click on your API key
  3. Make sure "Gemini API" is enabled for this key
  4. Accept any terms of service if prompted
  5. Wait 2-5 minutes for quota to activate
- **Solution 2:** Create a new API key:
  1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
  2. Click "Create API key"
  3. **Important:** Select a project that has Gemini API enabled
  4. Copy the new key and update `VITE_GEMINI_API_KEY` in Replit Secrets
  5. Restart the workflow

**"AI provider error: 429" (too many requests)**
- Solution: Rate limit exceeded, wait a few minutes or check your quota at [AI Studio](https://aistudio.google.com/app/usage)

**"No insights available"**
- Solution: Add some transactions first, AI needs data to analyze

## Contributing

This is a personal finance app built on Replit. Contributions are welcome!

## License

MIT License - feel free to use and modify for your needs.

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the browser console for error messages
3. Verify all secrets are properly configured

---

**Built with ❤️ for Indian users managing their finances**
