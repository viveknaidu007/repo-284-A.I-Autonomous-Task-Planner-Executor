/**
 * Tool Registry
 * Central registry for all available tools
 */

import { ToolType, ToolContext, ToolResult } from '@/lib/types';
import { WebSearchTool } from './web-search';
import { CalculatorTool } from './calculator';
import { WebScraperTool } from './web-scraper';
import { APIIntegrationTool } from './api-integration';

export class ToolRegistry {
  private tools: Map<ToolType, any>;

  constructor() {
    this.tools = new Map();
    this.registerTools();
  }

  private registerTools() {
    this.tools.set('web_search', new WebSearchTool());
    this.tools.set('calculator', new CalculatorTool());
    this.tools.set('web_scraper', new WebScraperTool());
    this.tools.set('api_integration', new APIIntegrationTool());
  }

  async executeTool(toolType: ToolType, context: ToolContext): Promise<ToolResult> {
    const tool = this.tools.get(toolType);

    if (!tool) {
      return {
        success: false,
        error: `Tool not found: ${toolType}`,
      };
    }

    try {
      return await tool.execute(context);
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Tool execution failed',
      };
    }
  }

  getAvailableTools(): ToolType[] {
    return Array.from(this.tools.keys());
  }

  getToolDescription(toolType: ToolType): string {
    const descriptions: Record<ToolType, string> = {
      web_search: 'Search the web for information using search APIs',
      calculator: 'Perform mathematical calculations and data analysis',
      web_scraper: 'Extract data from web pages',
      api_integration: 'Make HTTP requests to external APIs',
    };

    return descriptions[toolType] || 'Unknown tool';
  }
}

// Singleton instance
export const toolRegistry = new ToolRegistry();
