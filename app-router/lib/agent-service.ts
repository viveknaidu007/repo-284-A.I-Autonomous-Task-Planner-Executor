/**
 * Agent Service
 * Handles AI-powered planning and task generation
 */

import { openai } from '@ai-sdk/openai';
import { anthropic } from '@ai-sdk/anthropic';
import { generateObject } from 'ai';
import { z } from 'zod';
import { ExecutionPlan, Task, ToolType } from '@/lib/types';
import { generateId } from '@/lib/utils';

const TaskSchema = z.object({
  description: z.string().describe('Clear description of what this task does'),
  toolType: z
    .enum(['web_search', 'calculator', 'web_scraper', 'api_integration'])
    .describe('The tool to use for this task'),
  dependencies: z.array(z.number()).describe('Array of task indices this task depends on (0-based)'),
  input: z.any().optional().describe('Input parameters for the tool'),
});

const PlanSchema = z.object({
  tasks: z.array(TaskSchema).describe('List of tasks to execute in order'),
  metadata: z
    .object({
      estimatedDuration: z.number().optional(),
      totalSteps: z.number().optional(),
    })
    .optional(),
});

export class AgentService {
  private model: any;

  constructor() {
    const provider = process.env.AI_PROVIDER || 'openai';
    const modelName = process.env.AI_MODEL || 'gpt-4o-mini';

    if (provider === 'anthropic') {
      this.model = anthropic(modelName);
    } else {
      this.model = openai(modelName);
    }
  }

  /**
   * Generate an execution plan from a user goal
   */
  async generatePlan(goal: string): Promise<ExecutionPlan> {
    const { object } = await generateObject({
      model: this.model,
      schema: PlanSchema,
      prompt: this.buildPlanningPrompt(goal),
    });

    // Convert the structured output to ExecutionPlan
    const tasks: Task[] = object.tasks.map((task: any, index: number) => ({
      id: `task-${index + 1}`,
      description: task.description,
      toolType: task.toolType as ToolType,
      dependencies: task.dependencies.map((depIndex: number) => `task-${depIndex + 1}`),
      status: 'queued' as const,
    }));

    const plan: ExecutionPlan = {
      id: generateId(),
      goal,
      tasks,
      createdAt: Date.now(),
      status: 'planning',
      metadata: object.metadata,
    };

    return plan;
  }

  /**
   * Build the planning prompt
   */
  private buildPlanningPrompt(goal: string): string {
    return `You are an AI agent planner. Given a user goal, break it down into a series of actionable tasks.

User Goal: ${goal}

Available Tools:
1. web_search - Search the web for information. Use for finding current data, news, company info, etc.
2. calculator - Perform mathematical calculations including CAGR, growth rates, statistics, unit conversions
3. web_scraper - Extract specific data from web pages
4. api_integration - Make HTTP requests to external APIs

Instructions:
- Break down the goal into clear, specific tasks
- Each task should use ONE tool
- Identify dependencies between tasks (which tasks must complete before others)
- Tasks with no dependencies can run in parallel
- Be specific about what data each task should gather
- Order tasks logically based on dependencies
- For each task, specify dependencies as an array of task indices (0-based)

Example for "Research top 3 AI companies by revenue in 2024":
Task 0: Search for top AI companies by revenue in 2024 (dependencies: [])
Task 1: Extract revenue data from search results (dependencies: [0])
Task 2: Search for market cap of identified companies (dependencies: [1])
Task 3: Calculate and compare the metrics (dependencies: [1, 2])

Now generate a plan for the user's goal.`;
  }

  /**
   * Refine a plan based on execution feedback
   */
  async refinePlan(
    originalPlan: ExecutionPlan,
    feedback: string
  ): Promise<ExecutionPlan> {
    const { object } = await generateObject({
      model: this.model,
      schema: PlanSchema,
      prompt: `Original plan:
${JSON.stringify(originalPlan.tasks, null, 2)}

Feedback: ${feedback}

Adjust the plan based on the feedback. Keep successful tasks, modify or replace failed tasks.`,
    });

    const tasks: Task[] = object.tasks.map((task: any, index: number) => ({
      id: `task-${index + 1}`,
      description: task.description,
      toolType: task.toolType as ToolType,
      dependencies: task.dependencies.map((depIndex: number) => `task-${depIndex + 1}`),
      status: 'queued' as const,
    }));

    return {
      ...originalPlan,
      tasks,
      status: 'planning',
    };
  }
}
