/**
 * Event Log Component
 * Displays real-time execution events
 */

'use client';

import { ExecutionEvent } from '@/lib/types';
import { formatRelativeTime } from '@/lib/utils';
import { Info, CheckCircle2, XCircle, AlertCircle, Play, Flag } from 'lucide-react';
import { useEffect, useRef } from 'react';

interface EventLogProps {
  events: ExecutionEvent[];
}

export function EventLog({ events }: EventLogProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [events]);

  const getEventIcon = (type: ExecutionEvent['type']) => {
    switch (type) {
      case 'plan_created':
        return <Flag className="w-4 h-4 text-blue-500" />;
      case 'task_started':
        return <Play className="w-4 h-4 text-blue-500" />;
      case 'task_completed':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'task_failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'task_progress':
        return <Info className="w-4 h-4 text-orange-500" />;
      case 'execution_completed':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'execution_failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Info className="w-4 h-4 text-gray-500" />;
    }
  };

  const getEventColor = (type: ExecutionEvent['type']) => {
    switch (type) {
      case 'task_completed':
      case 'execution_completed':
        return 'text-green-700';
      case 'task_failed':
      case 'execution_failed':
        return 'text-red-700';
      case 'task_progress':
        return 'text-orange-700';
      default:
        return 'text-gray-700';
    }
  };

  if (events.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-gray-400 text-sm">
        No events yet. Start an execution to see real-time updates.
      </div>
    );
  }

  return (
    <div className="space-y-2 max-h-96 overflow-y-auto">
      {events.map((event, index) => (
        <div
          key={`${event.timestamp}-${index}`}
          className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
        >
          <div className="flex-shrink-0 mt-0.5">{getEventIcon(event.type)}</div>
          <div className="flex-1 min-w-0">
            <p className={`text-sm ${getEventColor(event.type)}`}>{event.message}</p>
            <p className="text-xs text-gray-500 mt-1">{formatRelativeTime(event.timestamp)}</p>
          </div>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
