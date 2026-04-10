# 🚀 SETUP INSTRUCTIONS

## Welcome to the AI Autonomous Task Planner & Executor!

This guide will get you up and running in **less than 5 minutes**.

---

## 📋 Prerequisites

Before you begin, ensure you have:

- ✅ **Node.js** ≥ 20.9.0 installed ([Download](https://nodejs.org/))
- ✅ **pnpm** installed (recommended) or npm
  ```bash
  npm install -g pnpm
  ```
- ✅ **OpenAI API Key** (or Anthropic API Key)
  - Get one at: https://platform.openai.com/api-keys

---

## 🎯 Quick Start (5 Minutes)

### Step 1: Navigate to Project Directory

```bash
cd app-router
```

### Step 2: Install Dependencies

```bash
pnpm install
```

This will install all required packages:
- Next.js 16
- React 19
- AI SDK (OpenAI + Anthropic providers)
- Tailwind CSS v4
- TypeScript
- Zustand (state management)
- Axios, Cheerio, Lucide Icons, and more

**Expected output**: ~100+ packages installed (takes 1-2 minutes)

### Step 3: Create Environment File

```bash
# Windows Command Prompt
copy .env.example .env.local

# Windows PowerShell
Copy-Item .env.example .env.local

# Mac/Linux
cp .env.example .env.local
```

### Step 4: Add Your API Key

Open `.env.local` in your favorite editor and add your OpenAI API key:

```env
AI_PROVIDER=openai
AI_MODEL=gpt-4o-mini
OPENAI_API_KEY=sk-proj-your-actual-api-key-here
```

**Where to get API keys:**
- 🔑 OpenAI: https://platform.openai.com/api-keys
- 🔑 Anthropic: https://console.anthropic.com/ (optional)
- 🔍 Tavily Search: https://tavily.com/ (optional, for better search)

### Step 5: Start Development Server

```bash
pnpm dev
```

**Expected output:**
```
  ▲ Next.js 16.0.3
  - Local:        http://localhost:3000
  - Ready in 2.5s
```

### Step 6: Open Browser

Navigate to: **http://localhost:3000**

You should see the AI Autonomous Task Planner & Executor interface!

---

## ✅ Verify Installation

### Test 1: Simple Calculation

Enter this goal:
```
Calculate 15% of 2500
```

**Expected result:**
- AI generates a plan with 1 task
- Task executes using calculator tool
- Result: 375

### Test 2: Multi-Step Workflow

Enter this goal:
```
Calculate the result of 100 * 25, then add 500 to it
```

**Expected result:**
- AI generates a plan with 2 tasks
- Tasks execute in sequence
- Result: 3000

### Test 3: Unit Conversion

Enter this goal:
```
Convert 25 degrees Celsius to Fahrenheit
```

**Expected result:**
- AI generates a plan with 1 task
- Calculator performs conversion
- Result: 77°F

---

## 🔧 Configuration Options

### AI Provider Options

#### Option 1: OpenAI (Default, Recommended)

```env
AI_PROVIDER=openai
AI_MODEL=gpt-4o-mini          # Fast and cheap
# AI_MODEL=gpt-4o              # More capable
# AI_MODEL=gpt-4-turbo         # Alternative
OPENAI_API_KEY=sk-...
```

#### Option 2: Anthropic Claude

```env
AI_PROVIDER=anthropic
AI_MODEL=claude-3-5-sonnet-20241022    # Latest Sonnet
# AI_MODEL=claude-3-opus-20240229      # Most capable
ANTHROPIC_API_KEY=sk-ant-...
```

### Search Enhancement (Optional)

For better web search results, add one of these:

```env
# Option 1: Tavily (Recommended)
TAVILY_API_KEY=tvly-...

# Option 2: SerpAPI
SERPAPI_API_KEY=...
```

**Note:** Without a search API key, the system uses mock search results (sufficient for testing).

---

## 📁 Project Structure

```
app-router/
├── app/                    # Next.js App Router
│   ├── api/agent/         # API endpoints
│   │   ├── plan/          # Generate plans
│   │   └── execute/       # Execute with streaming
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Main page
│   └── globals.css        # Global styles
│
├── components/            # React components
│   ├── AgentInterface.tsx # Main UI
│   ├── GoalInput.tsx      # Input form
│   ├── ExecutionPanel.tsx # Task display
│   ├── TaskCard.tsx       # Task item
│   └── EventLog.tsx       # Event stream
│
├── lib/                   # Business logic
│   ├── agent-service.ts   # AI planning
│   ├── execution-engine.ts # Task orchestration
│   ├── store.ts           # State management
│   ├── types.ts           # TypeScript types
│   ├── utils.ts           # Utilities
│   └── tools/             # Tool implementations
│
└── [config files]         # Next.js, TypeScript, etc.
```

---

## 🎯 Example Goals to Try

### Simple Math
```
What is 25% of 4000?
```

### CAGR Calculation
```
Calculate the compound annual growth rate if an investment grows from $10,000 to $15,000 in 3 years
```

### Statistics
```
Calculate the mean, median, and standard deviation of the numbers: 5, 10, 15, 20, 25
```

### Unit Conversions
```
Convert 100 kilometers to miles
```

### Multi-Step
```
Calculate 500 * 20, then add 1000, then find 10% of the result
```

---

## 🐛 Troubleshooting

### Problem: "Cannot find module" errors

**Solution:** Run `pnpm install` to ensure all dependencies are installed.

### Problem: "Failed to generate plan"

**Possible causes:**
1. ❌ API key not set or invalid
2. ❌ Wrong AI_PROVIDER or AI_MODEL in .env.local
3. ❌ No API credits remaining

**Solution:**
- Check your `.env.local` file
- Verify API key at provider's dashboard
- Ensure you have API credits

### Problem: TypeScript errors in IDE

**Solution:** 
- Restart your IDE/editor
- Run `pnpm install` again
- Check that you're in the `app-router` directory

### Problem: Port 3000 already in use

**Solution:**
```bash
# Use a different port
pnpm dev -- -p 3001
```

### Problem: Search not working

**This is normal!** Without a search API key, the system uses mock data. To enable real search:
1. Get a Tavily API key: https://tavily.com/
2. Add to `.env.local`: `TAVILY_API_KEY=tvly-...`
3. Restart the dev server

---

## 📚 Next Steps

1. ✅ **Read Documentation**
   - [README.md](./README.md) - Comprehensive guide
   - [QUICKSTART.md](./QUICKSTART.md) - 5-minute guide
   - [ARCHITECTURE.md](./ARCHITECTURE.md) - Technical details
   - [DEPLOYMENT.md](./DEPLOYMENT.md) - Deploy to production

2. ✅ **Customize**
   - Modify example goals in `components/GoalInput.tsx`
   - Add new tools in `lib/tools/`
   - Adjust UI styling in `app/globals.css`

3. ✅ **Deploy** (Optional)
   - Push to GitHub
   - Deploy to Vercel: https://vercel.com/new
   - See [DEPLOYMENT.md](./DEPLOYMENT.md)

---

## 📊 Available NPM Scripts

```bash
pnpm dev        # Start development server (with hot reload)
pnpm build      # Build for production
pnpm start      # Start production server
pnpm lint       # Run ESLint
```

---

## 🎓 Understanding the System

### How It Works

1. **User Input**: You enter a goal in natural language
2. **AI Planning**: AI analyzes goal and creates task breakdown
3. **Dependency Resolution**: System determines task execution order
4. **Parallel Execution**: Independent tasks run simultaneously
5. **Real-Time Updates**: Progress streams to UI via Server-Sent Events
6. **Result Display**: Final results shown with execution history

### Available Tools

1. **🔍 Web Search** - Search the internet (requires API key)
2. **🔢 Calculator** - Math operations, CAGR, statistics, conversions
3. **🌐 Web Scraper** - Extract data from web pages
4. **🔌 API Integration** - Make HTTP requests to external APIs

---

## 💡 Tips & Best Practices

### Writing Good Goals

✅ **Good:**
```
Calculate the compound interest on $5,000 at 5% annual rate for 10 years
```

❌ **Bad:**
```
do some math
```

✅ **Good:**
```
Convert 212 degrees Fahrenheit to Celsius and Kelvin
```

❌ **Bad:**
```
temperature stuff
```

### Performance Tips

- Use **gpt-4o-mini** for faster responses (default)
- Use **gpt-4o** for more complex goals
- Enable search API for better web search results
- Keep goals specific and clear

---

## 🆘 Getting Help

- 📖 Read [README.md](./README.md) for detailed documentation
- 🏗️ Check [ARCHITECTURE.md](./ARCHITECTURE.md) for technical details
- 🚀 See [DEPLOYMENT.md](./DEPLOYMENT.md) for deployment help
- 💬 Open an issue on GitHub for bugs or questions

---

## ✅ Setup Checklist

- [ ] Node.js ≥ 20.9 installed
- [ ] pnpm installed
- [ ] Navigated to `app-router` directory
- [ ] Ran `pnpm install`
- [ ] Created `.env.local` file
- [ ] Added API key to `.env.local`
- [ ] Ran `pnpm dev`
- [ ] Opened http://localhost:3000
- [ ] Tested with a simple goal
- [ ] Verified real-time updates work

---

## 🎉 You're Ready!

If all steps completed successfully, you're ready to use the AI Autonomous Task Planner & Executor!

Try entering a goal and watch the AI break it down and execute it automatically.

**Enjoy building with AI! 🚀**

---

Built with ❤️ using Next.js 16, TypeScript, and AI SDK
