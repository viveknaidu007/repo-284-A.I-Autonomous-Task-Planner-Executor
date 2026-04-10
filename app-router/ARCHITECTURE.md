# Architecture Documentation

## System Overview

The AI Autonomous Task Planner & Executor is built as a modern, scalable web application following best practices for AI-powered systems.

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Client (Browser)                      │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              React Components (UI)                      │ │
│  │  • AgentInterface (Orchestrator)                       │ │
│  │  • GoalInput, ExecutionPanel, TaskCard, EventLog       │ │
│  └────────────────────────────────────────────────────────┘ │
│                           ↕                                  │
│  ┌────────────────────────────────────────────────────────┐ │
│  │          State Management (Zustand)                     │ │
│  │  • Current Plan • Events • History                     │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            ↕ HTTP/SSE
┌─────────────────────────────────────────────────────────────┐
│                    Server (Next.js API Routes)               │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              API Routes                                 │ │
│  │  • /api/agent/plan      (Plan Generation)              │ │
│  │  • /api/agent/execute   (Streaming Execution)          │ │
│  └────────────────────────────────────────────────────────┘ │
│                           ↕                                  │
│  ┌────────────────────────────────────────────────────────┐ │
│  │          Business Logic Layer                           │ │
│  │  • AgentService (AI Planning)                          │ │
│  │  • ExecutionEngine (Task Orchestration)                │ │
│  │  • ToolRegistry (Tool Management)                      │ │
│  └────────────────────────────────────────────────────────┘ │
│                           ↕                                  │
│  ┌────────────────────────────────────────────────────────┐ │
│  │              Tool Layer                                 │ │
│  │  • WebSearchTool • CalculatorTool                      │ │
│  │  • WebScraperTool • APIIntegrationTool                 │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                            ↕
┌─────────────────────────────────────────────────────────────┐
│                    External Services                         │
│  • OpenAI/Anthropic (LLM)                                   │
│  • Tavily/SerpAPI (Search)                                  │
│  • External APIs (User-defined)                             │
└─────────────────────────────────────────────────────────────┘
```

## Core Components

### 1. Agent Service (`lib/agent-service.ts`)

**Responsibility**: AI-powered planning and task generation

**Key Features**:
- Uses AI SDK's `generateObject` for structured output
- Zod schema validation for type safety
- Supports multiple LLM providers (OpenAI, Anthropic)
- Generates task dependency graphs

**Flow**:
```typescript
User Goal → AI Model → Structured Plan → Task Graph
```

**Example**:
```typescript
const plan = await agentService.generatePlan(
  "Calculate CAGR of Apple stock over 5 years"
);
// Returns: ExecutionPlan with tasks and dependencies
```

### 2. Execution Engine (`lib/execution-engine.ts`)

**Responsibility**: Task scheduling and execution orchestration

**Key Features**:
- Dependency resolution via topological sorting
- Parallel execution of independent tasks
- Retry logic with exponential backoff
- Real-time event streaming
- Graceful failure handling

**Algorithm**:
```
1. Build task dependency graph
2. While tasks remain:
   a. Find tasks with satisfied dependencies
   b. Execute ready tasks in parallel
   c. Update task status
   d. Handle errors/retries
   e. Pass results to dependent tasks
3. Emit completion event
```

**Execution States**:
```
queued → running → completed/failed/skipped
```

### 3. Tool Registry (`lib/tools/index.ts`)

**Responsibility**: Centralized tool management

**Pattern**: Registry Pattern with Factory

**Benefits**:
- Single source of truth for available tools
- Easy to add new tools
- Consistent execution interface
- Type-safe tool invocation

**Usage**:
```typescript
const result = await toolRegistry.executeTool(
  'web_search',
  { taskId, input: { query: '...' } }
);
```

### 4. State Management (`lib/store.ts`)

**Technology**: Zustand with persistence middleware

**State Structure**:
```typescript
{
  currentPlan: ExecutionPlan | null,
  currentEvents: ExecutionEvent[],
  isExecuting: boolean,
  history: ExecutionHistory[]
}
```

**Persistence**:
- Uses localStorage for history
- Survives page refreshes
- Keeps last 50 executions

## Data Flow

### Plan Generation Flow

```
┌─────────┐
│  User   │
│  Input  │
└────┬────┘
     │ goal: string
     ↓
┌──────────────────┐
│  AgentInterface  │
└────┬─────────────┘
     │ POST /api/agent/plan
     ↓
┌──────────────────┐
│  API Route       │
│  (plan)          │
└────┬─────────────┘
     │
     ↓
┌──────────────────┐
│  AgentService    │
│  .generatePlan() │
└────┬─────────────┘
     │ structured prompt
     ↓
┌──────────────────┐
│  AI Model        │
│  (OpenAI/Claude) │
└────┬─────────────┘
     │ structured output
     ↓
┌──────────────────┐
│  ExecutionPlan   │
│  + Task[]        │
└────┬─────────────┘
     │ JSON response
     ↓
┌──────────────────┐
│  Client State    │
│  (Zustand)       │
└──────────────────┘
```

### Execution Flow

```
┌──────────────────┐
│  ExecutionPlan   │
└────┬─────────────┘
     │ POST /api/agent/execute
     ↓
┌──────────────────┐
│  API Route       │
│  (execute)       │
└────┬─────────────┘
     │ create ReadableStream
     ↓
┌──────────────────┐
│ ExecutionEngine  │
│  .execute()      │
└────┬─────────────┘
     │ for each task
     ↓
┌──────────────────────────────────────┐
│  Dependency Check                    │
│  • All deps completed?               │
│  • Yes → Execute                     │
│  • No → Wait                         │
└────┬─────────────────────────────────┘
     │ execute in parallel where possible
     ↓
┌──────────────────┐
│  ToolRegistry    │
│  .executeTool()  │
└────┬─────────────┘
     │ tool-specific logic
     ↓
┌──────────────────┐
│  Tool Result     │
└────┬─────────────┘
     │ SSE events
     ↓
┌──────────────────┐
│  Client UI       │
│  (real-time)     │
└──────────────────┘
```

## Tool Architecture

Each tool follows a consistent interface:

```typescript
interface Tool {
  execute(context: ToolContext): Promise<ToolResult>
}
```

### Tool Context
```typescript
{
  taskId: string,
  input: any,
  previousResults?: Map<string, any>
}
```

### Tool Result
```typescript
{
  success: boolean,
  data?: any,
  error?: string,
  metadata?: { duration, retries }
}
```

### Tool Implementations

#### 1. Web Search Tool
- **Purpose**: Search the internet
- **Providers**: Tavily (primary), SerpAPI (fallback), Mock (dev)
- **Input**: `{ query: string }`
- **Output**: `SearchResult[]`

#### 2. Calculator Tool
- **Purpose**: Mathematical operations
- **Operations**: basic_math, percentage, CAGR, statistics, unit_conversion
- **Input**: `{ operation: string, ...params }`
- **Output**: Numeric result or object with calculations

#### 3. Web Scraper Tool
- **Purpose**: Extract data from web pages
- **Library**: Cheerio
- **Input**: `{ url: string, selector?: string, extract?: 'text'|'html' }`
- **Output**: Extracted data

#### 4. API Integration Tool
- **Purpose**: HTTP requests to external APIs
- **Library**: Axios
- **Input**: `APIIntegrationConfig`
- **Output**: API response data

## Error Handling Strategy

### Levels of Error Handling

1. **Tool Level**
   - Try/catch around tool execution
   - Return structured error in ToolResult
   - No retries at this level

2. **Engine Level**
   - Retry logic with exponential backoff
   - Max 3 retries per task
   - Continue execution on non-critical failures
   - Skip dependent tasks on failure

3. **API Level**
   - HTTP error responses
   - Proper status codes
   - Error event streaming

4. **UI Level**
   - Display error messages
   - Show retry attempts
   - Visual error states

### Retry Strategy

```typescript
Attempt 1: Immediate
Attempt 2: Wait 1s (2^0 * 1000ms)
Attempt 3: Wait 2s (2^1 * 1000ms)
Max wait: 30s
```

## Streaming Architecture

### Server-Sent Events (SSE)

**Why SSE?**
- Unidirectional (server → client)
- Built-in reconnection
- Text-based protocol
- Wide browser support

**Format**:
```
data: {"type":"task_started","taskId":"task-1",...}\n\n
data: {"type":"task_completed","taskId":"task-1",...}\n\n
data: [DONE]\n\n
```

**Implementation**:
```typescript
const stream = new ReadableStream({
  start(controller) {
    engine.onEvent = (event) => {
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify(event)}\n\n`)
      );
    };
  }
});
```

## Performance Optimizations

### 1. Parallel Execution
- Independent tasks run concurrently
- Uses `Promise.allSettled()`
- Respects dependency graph

### 2. Streaming Updates
- No polling required
- Real-time feedback
- Low latency

### 3. State Persistence
- LocalStorage for history
- Minimal server state
- Fast page loads

### 4. Code Splitting
- Next.js automatic code splitting
- Component-level lazy loading
- Optimized bundle size

## Security Considerations

### 1. API Keys
- Stored in environment variables
- Never exposed to client
- Server-side only execution

### 2. Input Validation
- Zod schemas for API inputs
- Type checking with TypeScript
- Sanitization in tools

### 3. Rate Limiting
- Handled by external APIs
- Could add application-level limits
- Exponential backoff prevents hammering

### 4. Safe Execution
- Calculator uses Function constructor (limited)
- No eval() usage
- Sanitized expressions

## Scalability

### Current Limitations
- In-memory execution state
- Single-server deployment
- No distributed execution

### Scale Improvements
1. **Add Database**
   - Postgres for execution history
   - Redis for active execution state
   - Queue system for long tasks

2. **Microservices**
   - Separate planning service
   - Separate execution service
   - Tool-specific services

3. **Distributed Execution**
   - Task queue (Bull, BullMQ)
   - Worker processes
   - Horizontal scaling

## Testing Strategy

### Unit Tests
- Tool implementations
- Utility functions
- State management

### Integration Tests
- API routes
- Execution engine
- End-to-end flows

### E2E Tests
- User workflows
- Error scenarios
- Edge cases

## Monitoring & Observability

### Recommended Additions

1. **Logging**
   - Winston or Pino
   - Structured logs
   - Log levels

2. **Metrics**
   - Execution duration
   - Success/failure rates
   - API usage

3. **Tracing**
   - OpenTelemetry
   - Request tracing
   - Performance bottlenecks

4. **Error Tracking**
   - Sentry integration
   - Error aggregation
   - Alerting

## Future Architecture Considerations

### Potential Enhancements

1. **Visual Task Graph**
   - D3.js or Cytoscape for DAG visualization
   - Interactive node selection
   - Real-time status updates

2. **Pause/Resume**
   - Checkpoint state
   - Resume from failure point
   - Edit plan mid-execution

3. **Custom Tools**
   - User-defined tool builder
   - Plugin system
   - Marketplace

4. **Multi-Agent**
   - Specialized agents per domain
   - Agent collaboration
   - Hierarchical task delegation

5. **Advanced Planning**
   - Reinforcement learning
   - Plan optimization
   - Cost estimation

---

For implementation details, see the source code and inline documentation.
