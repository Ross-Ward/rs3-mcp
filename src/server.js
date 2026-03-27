#!/usr/bin/env node

/**
 * RuneScape MCP Server
 * 
 * Production-ready MCP server for RuneScape APIs with comprehensive tools
 * for Grand Exchange, Hiscores, and various game data.
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { 
  CallToolRequestSchema, 
  ListToolsRequestSchema, 
  McpError, 
  ErrorCode 
} from '@modelcontextprotocol/sdk/types.js';

// Import existing working tools (these are already ES6 modules)
import {
  GET_ITEM_DETAIL_TOOL,
  GET_ITEM_PRICE_HISTORY_TOOL,
  GET_PLAYER_COUNT_TOOL,
  GET_PLAYER_HISCORE_TOOL,
  GET_TOP_RANKINGS_TOOL,
  GET_RSUSER_TOTAL_TOOL,
} from './tools/index.js';

import {
  getItemDetails,
  getItemId,
  getPlayerHiscore,
  getTopRankings,
  getPlayerCount,
  getRSUserTotal,
  getItemPriceHistory,
} from './actions/index.js';

/**
 * Server configuration
 */
const SERVER_CONFIG = {
  name: 'mcp-server-runescape',
  version: '2.0.0',
  description: 'Comprehensive RuneScape API server with Grand Exchange, Hiscores, and game data tools'
};

/**
 * Initialize the MCP server
 */
const server = new Server(
  SERVER_CONFIG,
  {
    capabilities: {
      tools: {},
    },
  }
);

/**
 * Handle list tools request
 */
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      GET_ITEM_DETAIL_TOOL,
      GET_ITEM_PRICE_HISTORY_TOOL,
      GET_PLAYER_HISCORE_TOOL,
      GET_TOP_RANKINGS_TOOL,
      GET_PLAYER_COUNT_TOOL,
      GET_RSUSER_TOTAL_TOOL,
    ],
  };
});

/**
 * Handle call tool request
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  
  try {
    switch (name) {
      case 'get_item_details': {
        const { itemName, gameMode } = args;
        const id = await getItemId(itemName, gameMode);
        return getItemDetails(id, gameMode);
      }
      case 'get_item_price_history': {
        const { itemName, gameMode } = args;
        const id = await getItemId(itemName, gameMode);
        return getItemPriceHistory(id, gameMode);
      }
      case 'get_player_hiscore': {
        const { playerName, type, gameMode } = args;
        return getPlayerHiscore(playerName, type, gameMode);
      }
      case 'get_top_rankings': {
        const { name, size, gameMode } = args;
        return getTopRankings(name, size, gameMode);
      }
      case 'get_player_count': {
        return getPlayerCount();
      }
      case 'get_rsuser_total': {
        return getRSUserTotal();
      }
      default:
        throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${request.params.name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
});

/**
 * Start the server
 */
async function startServer() {
  try {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    
    console.error(`[Server] ${SERVER_CONFIG.name} v${SERVER_CONFIG.version} started successfully`);
    console.error(`[Server] Available tools: 6 (Item Details, Price History, Player Hiscores, Top Rankings, Player Count, User Total)`);
    console.error(`[Server] Ready to handle requests`);
    
  } catch (error) {
    console.error('[Server] Failed to start:', error);
    process.exit(1);
  }
}

// Start the server
startServer().catch(error => {
  console.error('[Server] Startup error:', error);
  process.exit(1);
});