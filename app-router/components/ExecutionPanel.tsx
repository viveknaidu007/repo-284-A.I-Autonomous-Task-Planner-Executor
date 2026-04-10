/**
 * Execution Panel Component
 * Main panel showing plan and execution progress
 */

'use client';

import { ExecutionPlan } from '@/lib/types';
import { TaskCard } from './TaskCard';
import { Clock, Target, CheckCircle2, XCircle } from 'lucide-react';

interface ExecutionPanelProps {
  plan: ExecutionPlan | null;
}

export function ExecutionPanel({ plan }: ExecutionPanelProps) {
  if (!plan) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400">
        <div className="text-center">
          <Target className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="text-sm">No execution plan yet</p>
          <p className="text-xs mt-1">Enter a goal above to get started</p>
        </div>
      </div>
    );
  }

  const completedTasks = plan.tasks.filter((t) => t.status === 'completed').length;
  const failedTasks = plan.tasks.filter((t) => t.status === 'failed').length;
  const runningTasks = plan.tasks.filter((t) => t.status === 'running').length;

  const getStatusColor = () => {
    if (plan.status === 'completed') return 'text-green-600';
    if (plan.status === 'failed') return 'text-red-600';
    if (plan.status === 'executing') return 'text-blue-600';
    return 'text-gray-600';
  };

  return (
    <div className="space-y-6">
      {/* Plan Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Execution Plan</h3>
            <p className="text-sm text-gray-700">{plan.goal}</p>
          </div>
          <div className={`text-sm font-medium ${getStatusColor()}`}>
            {plan.status.toUpperCase()}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
          <div className="bg-white rounded-lg p-3 border border-gray-200">
            <div className="text-2xl font-bold text-gray-900">{plan.tasks.length}</div>
            <div className="text-xs text-gray-600">Total Tasks</div>
          </div>
          <div className="bg-white rounded-lg p-3 border border-gray-200">
            <div className="text-2xl font-bold text-green-600">{completedTasks}</div>
            <div className="text-xs text-gray-600">Completed</div>
          </div>
          <div className="bg-white rounded-lg p-3 border border-gray-200">
            <div className="text-2xl font-bold text-red-600">{failedTasks}</div>
            <div className="text-xs text-gray-600">Failed</div>
          </div>
          <div className="bg-white rounded-lg p-3 border border-gray-200">
            <div className="text-2xl font-bold text-blue-600">{runningTasks}</div>
            <div className="text-xs text-gray-600">Running</div>
          </div>
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
          Tasks ({plan.tasks.length})
        </h4>
        <div className="space-y-2">
          {plan.tasks.map((task, index) => (
            <TaskCard key={task.id} task={task} index={index} />
          ))}
        </div>
      </div>
    </div>
  );
}
