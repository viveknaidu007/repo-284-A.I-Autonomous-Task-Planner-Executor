/**
 * API Integration Tool
 * Makes HTTP requests to external APIs
 */

import { ToolContext, ToolResult, APIIntegrationConfig } from '@/lib/types';
import { retryWithBackoff } from '@/lib/utils';
import axios from 'axios';

export class APIIntegrationTool {
  async execute(context: ToolContext): Promise<ToolResult> {
    const startTime = Date.now();

    try {
      const config: APIIntegrationConfig = context.input;

      if (!config.endpoint) {
        return {
          success: false,
          error: 'No endpoint provided',
        };
      }

      const data = await retryWithBackoff(() => this.makeRequest(config), 3, 1000);

      return {
        success: true,
        data: data,
        metadata: {
          duration: Date.now() - startTime,
        },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'API request failed',
        metadata: {
          duration: Date.now() - startTime,
        },
      };
    }
  }

  private async makeRequest(config: APIIntegrationConfig): Promise<any> {
    const { endpoint, method = 'GET', headers = {}, params = {}, body } = config;

    const response = await axios({
      url: endpoint,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      params: params,
      data: body,
      timeout: 15000,
    });

    return response.data;
  }
}
