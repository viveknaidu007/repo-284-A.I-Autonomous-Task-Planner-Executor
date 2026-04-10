# 🚀 Quick Start Guide

## Setup in 5 Minutes

### 1. Install Dependencies

Navigate to the `app-router` directory and install:

```bash
cd app-router
pnpm install
```

### 2. Configure Environment

Copy the example environment file:

```bash
copy .env.example .env.local
```

### 3. Add Your API Keys

Open `.env.local` and add your OpenAI API key:

```env
AI_PROVIDER=openai
AI_MODEL=gpt-4o-mini
OPENAI_API_KEY=sk-your-actual-key-here
```

**Get API Keys:**
- OpenAI: https://platform.openai.com/api-keys
- Anthropic (optional): https://console.anthropic.com/
- Tavily Search (optional): https://tavily.com/

### 4. Run Development Server

```bash
pnpm dev
```

### 5. Open Browser

Navigate to: http://localhost:3000

## First Test

Try this example goal:

```
Calculate the result of 500 * 20 + 100, then convert the result to Euros (assuming 1 USD = 0.92 EUR)
```

You should see:
1. AI generates a plan with 2 tasks
2. Tasks execute in sequence
3. Real-time updates appear in the Event Log
4. Final result displayed

## Example Goals to Try

### Simple Calculation
```
What is 15% of 2500?
```

### Multi-Step Math
```
Calculate the compound annual growth rate if an investment of $10,000 grows to $15,000 in 3 years
```

### Search + Analysis (requires search API key)
```
Search for the latest AI news and summarize the top 3 stories
```

### Temperature Conversion
```
Convert 25 degrees Celsius to Fahrenheit and Kelvin
```

## Project Structure

```
app-router/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   │   └── agent/
│   │       ├── plan/      # Generate execution plan
│   │       └── execute/   # Execute with streaming
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main page
├── components/            # React components
│   ├── AgentInterface.tsx # Main UI orchestrator
│   ├── GoalInput.tsx      # Input form with examples
│   ├── ExecutionPanel.tsx # Task visualization
│   ├── TaskCard.tsx       # Individual task display
│   └── EventLog.tsx       # Real-time event log
├── lib/                   # Core business logic
│   ├── types.ts          # TypeScript definitions
│   ├── utils.ts          # Utility functions
│   ├── agent-service.ts  # AI planning
│   ├── execution-engine.ts # Task orchestration
│   ├── store.ts          # State management
│   └── tools/            # Tool implementations
│       ├── index.ts      # Tool registry
│       ├── web-search.ts
│       ├── calculator.ts
│       ├── web-scraper.ts
│       └── api-integration.ts
└── package.json
```

## Available NPM Scripts

```bash
pnpm dev       # Start development server
pnpm build     # Build for production
pnpm start     # Start production server
pnpm lint      # Run ESLint
```

## Environment Variables

### Required
- `AI_PROVIDER` - Choose 'openai' or 'anthropic'
- `AI_MODEL` - Model name (e.g., 'gpt-4o-mini')
- `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` - Your API key

### Optional (Enhanced Features)
- `TAVILY_API_KEY` - For better web search
- `SERPAPI_API_KEY` - Alternative search provider

## Troubleshooting

### "Cannot find module" errors
Run `pnpm install` to ensure all dependencies are installed.

### "Failed to generate plan"
- Check your API key is correct
- Verify `AI_PROVIDER` and `AI_MODEL` match
- Ensure you have API credits/quota

### TypeScript errors
These will resolve after running `pnpm install`. The project uses TypeScript 5.x.

### No real search results
Without a search API key (Tavily/SerpAPI), the system uses mock search data. This is normal for development.

## Next Steps

1. **Read the Documentation**
   - [README.md](./README.md) - Full documentation
   - [ARCHITECTURE.md](./ARCHITECTURE.md) - Technical architecture
   - [DEPLOYMENT.md](./DEPLOYMENT.md) - Deployment guide

2. **Customize**
   - Modify example goals in `components/GoalInput.tsx`
   - Adjust styles in `app/globals.css`
   - Add new tools in `lib/tools/`

3. **Deploy**
   - Push to GitHub
   - Deploy to Vercel (recommended)
   - See [DEPLOYMENT.md](./DEPLOYMENT.md) for details

## Support

- 📖 Check the [README.md](./README.md) for detailed information
- 🏗️ Review [ARCHITECTURE.md](./ARCHITECTURE.md) for technical details
- 🚀 See [DEPLOYMENT.md](./DEPLOYMENT.md) for deployment help
- 💬 Open an issue on GitHub for bugs or questions

## Key Features

✅ **AI-Powered Planning** - Automatically breaks down complex goals
✅ **Smart Execution** - Handles dependencies and parallel tasks
✅ **Real-Time Updates** - Live streaming of execution progress
✅ **4 Tool Types** - Search, calculator, scraper, API integration
✅ **Error Recovery** - Automatic retries with exponential backoff
✅ **State Persistence** - History saved across sessions
✅ **Professional UI** - Clean, responsive design with Tailwind CSS
✅ **Type Safety** - Full TypeScript implementation
✅ **Modular Design** - Easy to extend and customize

---

Built with ❤️ using Next.js 16, TypeScript, and AI SDK

**Happy coding! 🎉**
