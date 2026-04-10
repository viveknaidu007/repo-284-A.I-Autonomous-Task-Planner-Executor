/**
 * Task Card Component
 * Displays a single task with its status and details
 */

'use client';

import { Task } from '@/lib/types';
import { CheckCircle2, Circle, XCircle, Loader2, SkipForward } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  index: number;
}

export function TaskCard({ task, index }: TaskCardProps) {
  const getStatusIcon = () => {
    switch (task.status) {
      case 'completed':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'running':
        return <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />;
      case 'skipped':
        return <SkipForward className="w-5 h-5 text-gray-400" />;
      default:
        return <Circle className="w-5 h-5 text-gray-300" />;
    }
  };

  const getStatusColor = () => {
    switch (task.status) {
      case 'completed':
        return 'border-green-200 bg-green-50';
      case 'failed':
        return 'border-red-200 bg-red-50';
      case 'running':
        return 'border-blue-200 bg-blue-50';
      case 'skipped':
        return 'border-gray-200 bg-gray-50';
      default:
        return 'border-gray-200 bg-white';
    }
  };

  const getDuration = () => {
    if (task.startTime && task.endTime) {
      const duration = task.endTime - task.startTime;
      return duration < 1000 ? `${duration}ms` : `${(duration / 1000).toFixed(2)}s`;
    }
    return null;
  };

  return (
    <div className={`border rounded-lg p-4 transition-all ${getStatusColor()}`}>
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">{getStatusIcon()}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-gray-500">Task {index + 1}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                  {task.toolType.replace('_', ' ')}
                </span>
              </div>
              <p className="mt-1 text-sm text-gray-900">{task.description}</p>
            </div>
          </div>

          {task.dependencies.length > 0 && (
            <div className="mt-2 text-xs text-gray-500">
              Depends on: {task.dependencies.map((d) => d.replace('task-', '#')).join(', ')}
            </div>
          )}

          {getDuration() && (
            <div className="mt-2 text-xs text-gray-500">Duration: {getDuration()}</div>
          )}

          {task.error && (
            <div className="mt-2 text-xs text-red-600 bg-red-50 border border-red-100 rounded p-2">
              Error: {task.error}
            </div>
          )}

          {task.retryCount !== undefined && task.retryCount > 0 && (
            <div className="mt-2 text-xs text-orange-600">
              Retried {task.retryCount} time{task.retryCount > 1 ? 's' : ''}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
