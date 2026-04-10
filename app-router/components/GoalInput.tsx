/**
 * Goal Input Component
 * Main input interface for users to enter their goals
 */

'use client';

import { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';

interface GoalInputProps {
  onSubmit: (goal: string) => void;
  isLoading: boolean;
  disabled?: boolean;
}

const EXAMPLE_GOALS = [
  'Research the top 5 AI startups funded in 2024, compare their funding amounts, and create a summary with key insights',
  'Find the weather in Tokyo tomorrow, convert the temperature to Fahrenheit, and suggest 3 outdoor activities suitable for those conditions',
  'Calculate the compound annual growth rate of Apple stock over the last 5 years and compare it with Microsoft',
  'Search for the latest developments in quantum computing, summarize the top 3 breakthroughs, and explain their potential impact',
];

export function GoalInput({ onSubmit, isLoading, disabled }: GoalInputProps) {
  const [goal, setGoal] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (goal.trim() && !isLoading && !disabled) {
      onSubmit(goal.trim());
    }
  };

  const handleExampleClick = (example: string) => {
    if (!isLoading && !disabled) {
      setGoal(example);
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="goal" className="block text-sm font-medium text-gray-900 mb-2">
            What would you like me to accomplish?
          </label>
          <textarea
            id="goal"
            rows={4}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-gray-900 placeholder-gray-400 disabled:bg-gray-50 disabled:text-gray-500"
            placeholder="Enter your goal here... Be as specific as possible for best results."
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            disabled={isLoading || disabled}
          />
        </div>

        <button
          type="submit"
          disabled={!goal.trim() || isLoading || disabled}
          className="w-full sm:w-auto px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Processing...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              <span>Start Planning & Execution</span>
            </>
          )}
        </button>
      </form>

      <div className="space-y-2">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Example Goals</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {EXAMPLE_GOALS.map((example, index) => (
            <button
              key={index}
              onClick={() => handleExampleClick(example)}
              disabled={isLoading || disabled}
              className="text-left p-3 text-sm border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <p className="text-gray-700 line-clamp-3">{example}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
