#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import axios from 'axios';

interface PexelsPhoto {
  id: number;
  width: number;
  height: number;
  url: string;
  photographer: string;
  photographer_url: string;
  photographer_id: number;
  avg_color: string;
  src: {
    original: string;
    large2x: string;
    large: string;
    medium: string;
    small: string;
    portrait: string;
    landscape: string;
    tiny: string;
  };
  liked: boolean;
  alt: string;
}

interface PexelsResponse {
  total_results: number;
  page: number;
  per_page: number;
  photos: PexelsPhoto[];
  next_page?: string;
}

class PexelsImageSearchServer {
  private server: Server;
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.PEXELS_API_KEY || '';
    if (!this.apiKey) {
      throw new Error('PEXELS_API_KEY environment variable is required');
    }

    this.server = new Server(
      {
        name: 'pexels-search-images-mcp',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupToolHandlers();
  }

  private setupToolHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'search_images',
            description: 'Search for images using Pexels API. Query must contain no more than 3 words.',
            inputSchema: {
              type: 'object',
              properties: {
                query: {
                  type: 'string',
                  description: 'Search query for images (max 3 words)',
                  maxLength: 50,
                },
                per_page: {
                  type: 'number',
                  description: 'Number of images to return (1-80, default: 10)',
                  minimum: 1,
                  maximum: 80,
                  default: 10,
                },
                page: {
                  type: 'number',
                  description: 'Page number for pagination (default: 1)',
                  minimum: 1,
                  default: 1,
                },
              },
              required: ['query'],
            },
          },
        ] as Tool[],
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      if (request.params.name === 'search_images') {
        return await this.searchImages(request.params.arguments);
      }
      throw new Error(`Unknown tool: ${request.params.name}`);
    });
  }

  private validateQuery(query: string): void {
    const words = query.trim().split(/\s+/);
    if (words.length > 3) {
      throw new Error('Query must contain no more than 3 words');
    }
    if (words.length === 0 || words[0] === '') {
      throw new Error('Query cannot be empty');
    }
  }

  private async searchImages(args: any) {
    try {
      const { query, per_page = 10, page = 1 } = args;
      
      this.validateQuery(query);

      const response = await axios.get<PexelsResponse>(
        'https://api.pexels.com/v1/search',
        {
          headers: {
            'Authorization': this.apiKey,
          },
          params: {
            query,
            per_page: Math.min(per_page, 80),
            page,
          },
        }
      );

      const photos = response.data.photos.map((photo: PexelsPhoto) => ({
        id: photo.id,
        width: photo.width,
        height: photo.height,
        photographer: photo.photographer,
        photographer_url: photo.photographer_url,
        avg_color: photo.avg_color,
        url: photo.url,
        alt: photo.alt,
        src: {
          original: photo.src.original,
          large2x: photo.src.large2x,
          large: photo.src.large,
          medium: photo.src.medium,
          small: photo.src.small,
          portrait: photo.src.portrait,
          landscape: photo.src.landscape,
          tiny: photo.src.tiny,
        },
        liked: photo.liked,
      }));

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              total_results: response.data.total_results,
              page: response.data.page,
              per_page: response.data.per_page,
              photos,
              next_page: response.data.next_page,
            }, null, 2),
          },
        ],
      };
    } catch (error: any) {
      if (error.response?.status === 401) {
        throw new Error('Invalid Pexels API key');
      } else if (error.response?.status === 429) {
        throw new Error('Rate limit exceeded. Please try again later.');
      } else if (error.response?.status === 400) {
        throw new Error('Invalid request parameters');
      } else {
        throw new Error(`Search failed: ${error.message}`);
      }
    }
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('Pexels Image Search MCP Server running on stdio');
  }
}

async function main() {
  try {
    const server = new PexelsImageSearchServer();
    await server.run();
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error('Unhandled error:', error);
    process.exit(1);
  });
}
