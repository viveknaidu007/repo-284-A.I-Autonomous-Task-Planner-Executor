/**
 * API Route: Generate execution plan
 * POST /api/agent/plan
 */

import { NextRequest, NextResponse } from 'next/server';
import { AgentService } from '@/lib/agent-service';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const { goal } = await request.json();

    if (!goal || typeof goal !== 'string') {
      return NextResponse.json({ error: 'Invalid goal provided' }, { status: 400 });
    }

    const agentService = new AgentService();
    const plan = await agentService.generatePlan(goal);

    return NextResponse.json({ plan });
  } catch (error: any) {
    console.error('Plan generation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate plan' },
      { status: 500 }
    );
  }
}
