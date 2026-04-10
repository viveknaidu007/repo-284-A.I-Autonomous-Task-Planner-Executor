/**
 * Execution Engine
 * Handles task scheduling, parallel execution, and dependency management
 */

import { Task, ExecutionPlan, ExecutionEvent, ToolContext } from '@/lib/types';
import { toolRegistry } from '@/lib/tools';
import { calculateBackoffDelay, sleep } from '@/lib/utils';

export type EventCallback = (event: ExecutionEvent) => void;

export class ExecutionEngine {
  private onEvent?: EventCallback;
  private aborted = false;

  constructor(onEvent?: EventCallback) {
    this.onEvent = onEvent;
  }

  /**
   * Execute an execution plan
   */
  async execute(plan: ExecutionPlan): Promise<void> {
    this.aborted = false;

    try {
      this.emitEvent({
        type: 'plan_created',
        message: `Starting execution of ${plan.tasks.length} tasks`,
        timestamp: Date.now(),
        data: { plan },
      });

      const taskResults = new Map<string, any>();
      const completedTasks = new Set<string>();
      const failedTasks = new Set<string>();

      // Execute tasks in dependency order
      await this.executeTasks(plan.tasks, taskResults, completedTasks, failedTasks);

      if (failedTasks.size > 0 && completedTasks.size === 0) {
        this.emitEvent({
          type: 'execution_failed',
          message: 'Execution failed - no tasks completed successfully',
          timestamp: Date.now(),
        });
      } else {
        this.emitEvent({
          type: 'execution_completed',
          message: `Execution completed: ${completedTasks.size} succeeded, ${failedTasks.size} failed`,
          timestamp: Date.now(),
          data: { results: Object.fromEntries(taskResults) },
        });
      }
    } catch (error: any) {
      this.emitEvent({
        type: 'execution_failed',
        message: `Execution failed: ${error.message}`,
        timestamp: Date.now(),
      });
    }
  }

  /**
   * Execute tasks respecting dependencies
   */
  private async executeTasks(
    tasks: Task[],
    results: Map<string, any>,
    completed: Set<string>,
    failed: Set<string>
  ): Promise<void> {
    const taskMap = new Map(tasks.map((t) => [t.id, t]));
    const pending = new Set(tasks.map((t) => t.id));

    while (pending.size > 0 && !this.aborted) {
      // Find tasks ready to execute (all dependencies met)
      const readyTasks = Array.from(pending)
        .map((id) => taskMap.get(id)!)
        .filter((task) => {
          return task.dependencies.every((depId) => completed.has(depId) || failed.has(depId));
        });

      if (readyTasks.length === 0) {
        // Check if we're stuck (circular dependencies or all remaining tasks depend on failed tasks)
        const blocked = Array.from(pending).every((id) => {
          const task = taskMap.get(id)!;
          return task.dependencies.some((depId) => failed.has(depId));
        });

        if (blocked) {
          // Skip remaining tasks
          for (const id of pending) {
            const task = taskMap.get(id)!;
            task.status = 'skipped';
            this.emitEvent({
              type: 'task_skipped',
              taskId: id,
              message: `Task skipped due to failed dependencies: ${task.description}`,
              timestamp: Date.now(),
            });
            pending.delete(id);
          }
          break;
        }

        // Wait a bit and retry
        await sleep(100);
        continue;
      }

      // Execute ready tasks in parallel
      await Promise.allSettled(
        readyTasks.map(async (task) => {
          pending.delete(task.id);
          await this.executeTask(task, results, completed, failed);
        })
      );
    }
  }

  /**
   * Execute a single task with retry logic
   */
  private async executeTask(
    task: Task,
    results: Map<string, any>,
    completed: Set<string>,
    failed: Set<string>
  ): Promise<void> {
    task.status = 'running';
    task.startTime = Date.now();
    task.retryCount = 0;

    this.emitEvent({
      type: 'task_started',
      taskId: task.id,
      message: `Starting: ${task.description}`,
      timestamp: Date.now(),
    });

    const maxRetries = 3;

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      if (this.aborted) break;

      try {
        // Gather results from dependencies
        const previousResults = new Map<string, any>();
        for (const depId of task.dependencies) {
          if (results.has(depId)) {
            previousResults.set(depId, results.get(depId));
          }
        }

        // Execute the tool
        const context: ToolContext = {
          taskId: task.id,
          input: this.parseTaskInput(task.description),
          previousResults,
        };

        const result = await toolRegistry.executeTool(task.toolType, context);

        if (result.success) {
          task.status = 'completed';
          task.endTime = Date.now();
          task.result = result.data;
          results.set(task.id, result.data);
          completed.add(task.id);

          this.emitEvent({
            type: 'task_completed',
            taskId: task.id,
            message: `Completed: ${task.description}`,
            timestamp: Date.now(),
            data: result.data,
          });

          return;
        } else {
          throw new Error(result.error || 'Task execution failed');
        }
      } catch (error: any) {
        task.retryCount = attempt + 1;

        if (attempt < maxRetries - 1) {
          const delay = calculateBackoffDelay(attempt);

          this.emitEvent({
            type: 'task_progress',
            taskId: task.id,
            message: `Retry ${attempt + 1}/${maxRetries - 1} after ${delay}ms: ${error.message}`,
            timestamp: Date.now(),
          });

          await sleep(delay);
        } else {
          // Final failure
          task.status = 'failed';
          task.endTime = Date.now();
          task.error = error.message;
          failed.add(task.id);

          this.emitEvent({
            type: 'task_failed',
            taskId: task.id,
            message: `Failed: ${task.description} - ${error.message}`,
            timestamp: Date.now(),
            data: { error: error.message },
          });
        }
      }
    }
  }

  /**
   * Parse task description to extract input parameters
   */
  private parseTaskInput(description: string): any {
    // Simple parsing - in production, this would be more sophisticated
    // or provided by the AI planner
    return { query: description };
  }

  /**
   * Emit an event to the callback
   */
  private emitEvent(event: ExecutionEvent): void {
    if (this.onEvent) {
      this.onEvent(event);
    }
  }

  /**
   * Abort the execution
   */
  abort(): void {
    this.aborted = true;
  }
}
