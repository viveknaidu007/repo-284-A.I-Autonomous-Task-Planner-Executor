/**
 * API Route: Execute plan with streaming
 * POST /api/agent/execute
 */

import { NextRequest } from 'next/server';
import { ExecutionEngine } from '@/lib/execution-engine';
import { ExecutionPlan, ExecutionEvent } from '@/lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const { plan }: { plan: ExecutionPlan } = await request.json();

    if (!plan || !plan.tasks) {
      return new Response(JSON.stringify({ error: 'Invalid plan provided' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Create a ReadableStream for streaming events
    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();

        const engine = new ExecutionEngine((event: ExecutionEvent) => {
          // Send event as Server-Sent Events format
          const data = `data: ${JSON.stringify(event)}\n\n`;
          controller.enqueue(encoder.encode(data));
        });

        try {
          await engine.execute(plan);
          
          // Send completion signal
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (error: any) {
          const errorEvent: ExecutionEvent = {
            type: 'execution_failed',
            message: error.message || 'Execution failed',
            timestamp: Date.now(),
          };
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(errorEvent)}\n\n`));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (error: any) {
    console.error('Execution error:', error);
    return new Response(JSON.stringify({ error: error.message || 'Failed to execute plan' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
