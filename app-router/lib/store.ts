/**
 * State Store using Zustand
 * Manages global application state
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ExecutionPlan, ExecutionEvent, ExecutionHistory } from '@/lib/types';

interface AppState {
  // Current execution
  currentPlan: ExecutionPlan | null;
  currentEvents: ExecutionEvent[];
  isExecuting: boolean;

  // History
  history: ExecutionHistory[];

  // Actions
  setCurrentPlan: (plan: ExecutionPlan | null) => void;
  addEvent: (event: ExecutionEvent) => void;
  clearEvents: () => void;
  setExecuting: (executing: boolean) => void;
  addToHistory: (record: ExecutionHistory) => void;
  clearHistory: () => void;
  getHistoryById: (id: string) => ExecutionHistory | undefined;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentPlan: null,
      currentEvents: [],
      isExecuting: false,
      history: [],

      setCurrentPlan: (plan) => set({ currentPlan: plan }),

      addEvent: (event) =>
        set((state) => ({
          currentEvents: [...state.currentEvents, event],
        })),

      clearEvents: () => set({ currentEvents: [] }),

      setExecuting: (executing) => set({ isExecuting: executing }),

      addToHistory: (record) =>
        set((state) => ({
          history: [record, ...state.history].slice(0, 50), // Keep last 50
        })),

      clearHistory: () => set({ history: [] }),

      getHistoryById: (id) => {
        return get().history.find((h) => h.id === id);
      },
    }),
    {
      name: 'autonomous-agent-storage',
      partialize: (state) => ({
        history: state.history,
      }),
    }
  )
);
