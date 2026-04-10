# AI Autonomous Task Planner & Executor

A sophisticated AI-powered system that autonomously breaks down complex goals into actionable tasks, executes them using various tools, and provides real-time progress updates. Built with Next.js 16, TypeScript, and the AI SDK.

![Next.js](https://img.shields.io/badge/Next.js-16.0.3-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![AI SDK](https://img.shields.io/badge/AI%20SDK-4.0-purple)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.x-cyan)

## 🎯 Features

### Core Capabilities
- **Intelligent Planning**: AI-powered decomposition of complex goals into structured task graphs
- **Dependency Management**: Automatic task ordering with parallel execution where possible
- **Multi-Tool Integration**: Web search, calculations, web scraping, and API integrations
- **Real-Time Streaming**: Live execution updates with Server-Sent Events
- **Error Handling**: Exponential backoff retry logic with graceful degradation
- **State Persistence**: Execution history preserved across sessions
- **Professional UI**: Clean, responsive interface with Tailwind CSS v4

### Available Tools
1. **Web Search** - Find information online using Tavily or SerpAPI
2. **Calculator** - Perform complex calculations including CAGR, statistics, unit conversions
3. **Web Scraper** - Extract structured data from web pages
4. **API Integration** - Make HTTP requests to external APIs

## 🏗️ Architecture

```
app-router/
├── app/
│   ├── api/
│   │   └── agent/
│   │       ├── plan/route.ts      # Plan generation endpoint
│   │       └── execute/route.ts   # Execution streaming endpoint
│   ├── layout.tsx                  # Root layout
│   └── page.tsx                    # Main page
├── components/
│   ├── AgentInterface.tsx          # Main orchestrator component
│   ├── GoalInput.tsx               # Goal input with examples
│   ├── ExecutionPanel.tsx          # Task visualization
│   ├── TaskCard.tsx                # Individual task display
│   └── EventLog.tsx                # Real-time event stream
├── lib/
│   ├── types.ts                    # TypeScript definitions
│   ├── utils.ts                    # Utility functions
│   ├── agent-service.ts            # AI planning service
│   ├── execution-engine.ts         # Task execution orchestrator
│   ├── store.ts                    # Global state management
│   └── tools/
│       ├── index.ts                # Tool registry
│       ├── web-search.ts           # Web search implementation
│       ├── calculator.ts           # Math operations
│       ├── web-scraper.ts          # Web scraping
│       └── api-integration.ts      # HTTP client
└── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js ≥ 20.9
- pnpm (recommended) or npm
- API keys for AI providers

### Installation

1. **Install dependencies**
```bash
pnpm install
# or
npm install
```

2. **Configure environment variables**
```bash
cp .env.example .env.local
```

3. **Add your API keys to `.env.local`**
```env
# Required: Choose one AI provider
AI_PROVIDER=openai
AI_MODEL=gpt-4o-mini
OPENAI_API_KEY=sk-your-key-here

# OR use Anthropic
# AI_PROVIDER=anthropic
# AI_MODEL=claude-3-5-sonnet-20241022
# ANTHROPIC_API_KEY=sk-ant-your-key-here

# Optional: For enhanced web search
TAVILY_API_KEY=tvly-your-key-here
# OR
SERPAPI_API_KEY=your-serpapi-key-here
```

4. **Run the development server**
```bash
pnpm dev
# or
npm run dev
```

5. **Open your browser**
Navigate to [http://localhost:3000](http://localhost:3000)

## 📖 Usage

### Example Goals

#### Example 1: Research & Analysis
```
Research the top 5 AI startups funded in 2024, compare their funding amounts,
and create a summary with key insights
```

#### Example 2: Data Processing
```
Calculate the compound annual growth rate of Apple stock over the last 5 years
and compare it with Microsoft
```

#### Example 3: Multi-Step Workflow
```
Find the weather in Tokyo tomorrow, convert the temperature to Fahrenheit,
and suggest 3 outdoor activities suitable for those conditions
```

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript 5.x
- **AI**: Vercel AI SDK (Core + React)
- **State**: Zustand with persistence
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **HTTP**: Axios
- **Parsing**: Cheerio (web scraping)
- **Validation**: Zod

## 🔧 Configuration

### AI Provider Options

#### OpenAI
```env
AI_PROVIDER=openai
AI_MODEL=gpt-4o-mini  # or gpt-4o, gpt-4-turbo
OPENAI_API_KEY=sk-...
```

#### Anthropic
```env
AI_PROVIDER=anthropic
AI_MODEL=claude-3-5-sonnet-20241022
ANTHROPIC_API_KEY=sk-ant-...
```

## 🚢 Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import in Vercel
3. Add environment variables
4. Deploy

### Build for Production

```bash
pnpm build
pnpm start
```

## 📝 Key Features Implemented

✅ AI-powered task planning with dependency management
✅ Parallel execution of independent tasks
✅ Real-time streaming updates via Server-Sent Events
✅ 4 different tool types (search, calculator, scraper, API)
✅ Exponential backoff retry logic
✅ State persistence with Zustand
✅ Professional UI with Tailwind CSS v4
✅ TypeScript for type safety
✅ Modular, scalable architecture

## 📧 Support

For issues or questions, please open an issue on GitHub.

---

Built with ❤️ using Next.js 16 and AI SDK

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
