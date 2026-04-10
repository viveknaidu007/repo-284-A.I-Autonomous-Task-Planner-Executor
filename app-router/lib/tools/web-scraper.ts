/**
 * Web Scraper Tool
 * Fetches and extracts data from web pages
 */

import { ToolContext, ToolResult } from '@/lib/types';
import { retryWithBackoff } from '@/lib/utils';
import axios from 'axios';
import * as cheerio from 'cheerio';

export class WebScraperTool {
  async execute(context: ToolContext): Promise<ToolResult> {
    const startTime = Date.now();

    try {
      const { url, selector, extract = 'text' } = context.input;

      if (!url) {
        return {
          success: false,
          error: 'No URL provided',
        };
      }

      const data = await retryWithBackoff(() => this.scrapeUrl(url, selector, extract), 3, 1000);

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
        error: error.message || 'Scraping failed',
        metadata: {
          duration: Date.now() - startTime,
        },
      };
    }
  }

  private async scrapeUrl(url: string, selector?: string, extract: string = 'text'): Promise<any> {
    const response = await axios.get(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
      timeout: 10000,
    });

    const $ = cheerio.load(response.data);

    if (selector) {
      const elements = $(selector);

      if (extract === 'html') {
        return elements.map((_: number, el: any) => $(el).html()).get();
      } else if (extract === 'attr') {
        return elements.map((_: number, el: any) => $(el).attr()).get();
      } else {
        return elements.map((_: number, el: any) => $(el).text().trim()).get();
      }
    }

    // If no selector, return basic page info
    return {
      title: $('title').text(),
      metaDescription: $('meta[name="description"]').attr('content'),
      headings: $('h1, h2, h3')
        .map((_: number, el: any) => $(el).text().trim())
        .get()
        .slice(0, 10),
      paragraphs: $('p')
        .map((_: number, el: any) => $(el).text().trim())
        .get()
        .filter((text: string) => text.length > 20)
        .slice(0, 5),
    };
  }
}
