/**
 * Main Agent Interface Component
 * Orchestrates the entire agent workflow
 */

'use client';

import { useState, useCallback } from 'react';
import { ExecutionPlan, ExecutionEvent } from '@/lib/types';
import { useAppStore } from '@/lib/store';
import { GoalInput } from '@/components/GoalInput';
import { ExecutionPanel } from '@/components/ExecutionPanel';
import { EventLog } from '@/components/EventLog';
import { Activity } from 'lucide-react';

export function AgentInterface() {
  const [isPlanning, setIsPlanning] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const { currentPlan, currentEvents, setCurrentPlan, addEvent, clearEvents } = useAppStore();

  const handleGoalSubmit = useCallback(
    async (goal: string) => {
      setIsPlanning(true);
      clearEvents();

      try {
        // Generate plan
        const response = await fetch('/api/agent/plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ goal }),
        });

        if (!response.ok) {
          throw new Error('Failed to generate plan');
        }

        const { plan } = await response.json();
        setCurrentPlan(plan);

        addEvent({
          type: 'plan_created',
          message: `Created execution plan with ${plan.tasks.length} tasks`,
          timestamp: Date.now(),
        });

        // Start execution
        setIsPlanning(false);
        setIsExecuting(true);
        await executePlan(plan);
      } catch (error: any) {
        addEvent({
          type: 'execution_failed',
          message: error.message || 'Failed to create plan',
          timestamp: Date.now(),
        });
        setIsPlanning(false);
        setIsExecuting(false);
      }
    },
    [setCurrentPlan, addEvent, clearEvents]
  );

  const executePlan = async (plan: ExecutionPlan) => {
    try {
      const response = await fetch('/api/agent/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      });

      if (!response.ok) {
        throw new Error('Failed to execute plan');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No response stream');
      }

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);

            if (data === '[DONE]') {
              setIsExecuting(false);
              continue;
            }

            try {
              const event: ExecutionEvent = JSON.parse(data);
              addEvent(event);

              // Update task status in plan
              if (event.taskId && currentPlan) {
                const updatedPlan = { ...currentPlan };
                const task = updatedPlan.tasks.find((t: any) => t.id === event.taskId);

                if (task) {
                  if (event.type === 'task_started') {
                    task.status = 'running';
                    task.startTime = event.timestamp;
                  } else if (event.type === 'task_completed') {
                    task.status = 'completed';
                    task.endTime = event.timestamp;
                    task.result = event.data;
                  } else if (event.type === 'task_failed') {
                    task.status = 'failed';
                    task.endTime = event.timestamp;
                    task.error = event.data?.error;
                  } else if (event.type === 'task_skipped') {
                    task.status = 'skipped';
                  }
                }

                setCurrentPlan(updatedPlan);
              }
            } catch (e) {
              console.error('Failed to parse event:', e);
            }
          }
        }
      }

      setIsExecuting(false);
    } catch (error: any) {
      addEvent({
        type: 'execution_failed',
        message: error.message || 'Execution failed',
        timestamp: Date.now(),
      });
      setIsExecuting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">
              AI Autonomous Task Planner & Executor
            </h1>
          </div>
          <p className="text-gray-600">
            Describe your goal, and I'll break it down into actionable steps and execute them
            automatically.
          </p>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Goal Input */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Goal</h2>
              <GoalInput
                onSubmit={handleGoalSubmit}
                isLoading={isPlanning || isExecuting}
                disabled={isExecuting}
              />
            </div>

            {/* Event Log */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Execution Log</h2>
              <EventLog events={currentEvents} />
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Execution Panel */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
              <ExecutionPanel plan={currentPlan} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Powered by AI SDK • Built with Next.js 16</p>
        </div>
      </div>
    </div>
  );
}
