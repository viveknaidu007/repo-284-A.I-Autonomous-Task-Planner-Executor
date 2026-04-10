/**
 * Web Search Tool
 * Implements search functionality using Tavily or SerpAPI
 */

import { ToolContext, ToolResult, SearchResult } from '@/lib/types';
import { retryWithBackoff } from '@/lib/utils';
import axios from 'axios';

export class WebSearchTool {
  private apiKey: string;
  private provider: 'tavily' | 'serpapi';

  constructor() {
    this.apiKey = process.env.TAVILY_API_KEY || process.env.SERPAPI_API_KEY || '';
    this.provider = process.env.TAVILY_API_KEY ? 'tavily' : 'serpapi';
  }

  async execute(context: ToolContext): Promise<ToolResult> {
    const startTime = Date.now();
    
    try {
      const query = context.input.query || context.input;
      
      if (!query) {
        return {
          success: false,
          error: 'No search query provided',
        };
      }

      const results = await retryWithBackoff(
        () => this.performSearch(query),
        3,
        1000
      );

      return {
        success: true,
        data: results,
        metadata: {
          duration: Date.now() - startTime,
        },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Search failed',
        metadata: {
          duration: Date.now() - startTime,
        },
      };
    }
  }

  private async performSearch(query: string): Promise<SearchResult[]> {
    if (!this.apiKey) {
      // Mock search results for demo purposes
      return this.getMockSearchResults(query);
    }

    if (this.provider === 'tavily') {
      return this.searchWithTavily(query);
    } else {
      return this.searchWithSerpAPI(query);
    }
  }

  private async searchWithTavily(query: string): Promise<SearchResult[]> {
    const response = await axios.post(
      'https://api.tavily.com/search',
      {
        api_key: this.apiKey,
        query,
        search_depth: 'basic',
        max_results: 5,
      },
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );

    return response.data.results.map((result: any) => ({
      title: result.title,
      url: result.url,
      snippet: result.content,
      source: 'tavily',
    }));
  }

  private async searchWithSerpAPI(query: string): Promise<SearchResult[]> {
    const response = await axios.get('https://serpapi.com/search', {
      params: {
        api_key: this.apiKey,
        q: query,
        num: 5,
      },
    });

    return response.data.organic_results.map((result: any) => ({
      title: result.title,
      url: result.link,
      snippet: result.snippet,
      source: 'serpapi',
    }));
  }

  private getMockSearchResults(query: string): SearchResult[] {
    // Mock results for demo
    return [
      {
        title: `Result 1 for "${query}"`,
        url: 'https://example.com/result1',
        snippet: `This is a mock search result for ${query}. In production, this would contain real search data.`,
        source: 'mock',
      },
      {
        title: `Result 2 for "${query}"`,
        url: 'https://example.com/result2',
        snippet: `Another relevant result for your query about ${query}.`,
        source: 'mock',
      },
      {
        title: `Result 3 for "${query}"`,
        url: 'https://example.com/result3',
        snippet: `Additional information related to ${query} can be found here.`,
        source: 'mock',
      },
    ];
  }
}
