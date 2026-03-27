/**
 * RuneScape API Client
 * 
 * Production-ready HTTP client for RuneScape APIs with proper error handling,
 * rate limiting, response parsing, and caching.
 * 
 * Based on official RuneScape API documentation:
 * @see https://runescape.wiki/w/Application_programming_interface
 */

const { cache } = require('./cache');
const { validateInput } = require('./validators');
const { buildUrl, getEndpointsForGameMode } = require('./apiEndpoints');

/**
 * Rate limiter to prevent API abuse
 */
class RateLimiter {
  constructor() {
    this.requests = [];
    this.maxRequests = 60; // Conservative limit
    this.windowMs = 60 * 1000; // 1 minute window
  }

  isAllowed() {
    const now = Date.now();
    this.requests = this.requests.filter(time => now - time < this.windowMs);
    return this.requests.length < this.maxRequests;
  }

  recordRequest() {
    this.requests.push(Date.now());
  }

  getWaitTime() {
    if (this.requests.length === 0) return 0;
    const oldestRequest = Math.min(...this.requests);
    return Math.max(0, this.windowMs - (Date.now() - oldestRequest));
  }
}

/**
 * Main API Client class
 */
class ApiClient {
  constructor() {
    this.rateLimiter = new RateLimiter();
    this.timeout = 10000; // 10 seconds
    this.maxRetries = 3;
    this.retryDelay = 1000; // 1 second base delay
  }

  /**
   * Parse different response formats from RuneScape APIs
   */
  async parseResponse(response, expectedFormat = 'auto') {
    const contentType = response.headers.get('content-type') || '';
    const text = await response.text();

    if (!text.trim()) return null;

    // Auto-detect format
    if (expectedFormat === 'auto') {
      if (contentType.includes('application/json') || text.trim().startsWith('{') || text.trim().startsWith('[')) {
        expectedFormat = 'json';
      } else if (text.includes(',') && text.includes('\n')) {
        expectedFormat = 'hiscores';
      } else {
        expectedFormat = 'text';
      }
    }

    switch (expectedFormat) {
      case 'json':
        try {
          return JSON.parse(text);
        } catch (error) {
          throw new Error(`Invalid JSON response: ${error.message}`);
        }

      case 'hiscores':
        return this.parseHiscoresResponse(text);

      case 'text':
      default:
        return text;
    }
  }

  /**
   * Parse hiscores lite response format (CSV-like)
   */
  parseHiscoresResponse(text) {
    return text.trim().split('\n').map(line => {
      const [rank, level, experience] = line.split(',').map(val => {
        const num = parseInt(val.trim());
        return isNaN(num) || num === -1 ? null : num;
      });
      return { rank, level, experience };
    });
  }

  /**
   * Make HTTP request with comprehensive error handling
   */
  async request(url, options = {}, responseFormat = 'auto') {
    // Rate limiting
    if (!this.rateLimiter.isAllowed()) {
      const waitTime = this.rateLimiter.getWaitTime();
      throw new Error(`Rate limit exceeded. Wait ${Math.ceil(waitTime / 1000)} seconds.`);
    }

    let lastError;

    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        this.rateLimiter.recordRequest();

        const response = await fetch(url, {
          ...options,
          headers: {
            'User-Agent': 'MCP-RuneScape-Server/1.0',
            'Accept': 'application/json, text/plain, */*',
            ...options.headers
          },
          timeout: this.timeout
        });

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Player or item not found');
          } else if (response.status === 429) {
            throw new Error('Rate limit exceeded by server');
          } else if (response.status >= 500) {
            throw new Error('RuneScape API server error');
          } else {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }
        }

        return await this.parseResponse(response, responseFormat);

      } catch (error) {
        lastError = error;

        // Don't retry on client errors
        if (error.message.includes('not found') ||
          error.message.includes('Rate limit') ||
          error.message.includes('Invalid') ||
          attempt === this.maxRetries) {
          break;
        }

        // Exponential backoff
        await new Promise(resolve =>
          setTimeout(resolve, this.retryDelay * Math.pow(2, attempt - 1))
        );
      }
    }

    throw new Error(`Request failed after ${this.maxRetries} attempts: ${lastError.message}`);
  }

  /**
   * GET request with caching
   */
  async get(url, cacheKey, cacheTTL = 300000, responseFormat = 'auto') {
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    const data = await this.request(url, { method: 'GET' }, responseFormat);

    if (data !== null) {
      cache.set(cacheKey, data, cacheTTL);
    }

    return data;
  }

  /**
   * Build URL with parameters and make GET request
   */
  async getWithParams(baseUrl, params = {}, cacheKey, cacheTTL = 300000, responseFormat = 'auto') {
    const url = buildUrl(baseUrl, params);
    return this.get(url, cacheKey, cacheTTL, responseFormat);
  }

  // === GRAND EXCHANGE METHODS ===

  /**
   * Get item details from Grand Exchange
   */
  async getItemDetails(itemId, gameMode = 'rs') {
    const endpoints = getEndpointsForGameMode(gameMode);
    const cacheKey = `item_detail:${itemId}:${gameMode}`;

    return this.getWithParams(
      endpoints.grandExchange.DETAIL || endpoints.grandExchange.detail,
      { item: itemId },
      cacheKey,
      300000, // 5 minutes
      'json'
    );
  }

  /**
   * Get item price history
   */
  async getItemPriceHistory(itemId, gameMode = 'rs') {
    const endpoints = getEndpointsForGameMode(gameMode);
    const baseUrl = endpoints.grandExchange.GRAPH || endpoints.grandExchange.graph;
    const url = `${baseUrl}/${itemId}.json`;
    const cacheKey = `item_history:${itemId}:${gameMode}`;

    return this.get(url, cacheKey, 300000, 'json');
  }

  /**
   * Get items by category
   */
  async getItemsByCategory(category, alpha = 'a', page = 1, gameMode = 'rs') {
    const endpoints = getEndpointsForGameMode(gameMode);
    const cacheKey = `items_category:${category}:${alpha}:${page}:${gameMode}`;

    return this.getWithParams(
      endpoints.grandExchange.ITEMS || endpoints.grandExchange.items,
      { category, alpha, page },
      cacheKey,
      600000, // 10 minutes
      'json'
    );
  }

  // === HISCORES METHODS ===

  /**
   * Get player hiscores
   */
  async getPlayerHiscores(playerName, type = '', gameMode = 'rs') {
    const endpoints = getEndpointsForGameMode(gameMode);
    let url;

    if (gameMode === 'osrs') {
      switch (type) {
        case 'ironman':
          url = endpoints.hiscores.IRONMAN;
          break;
        case 'hardcore_ironman':
          url = endpoints.hiscores.HARDCORE;
          break;
        case 'ultimate':
          url = endpoints.hiscores.ULTIMATE;
          break;
        case 'deadman':
          url = endpoints.hiscores.DEADMAN;
          break;
        case 'seasonal':
          url = endpoints.hiscores.SEASONAL;
          break;
        case 'tournament':
          url = endpoints.hiscores.TOURNAMENT;
          break;
        case 'fresh_start':
          url = endpoints.hiscores.FRESH_START;
          break;
        default:
          url = endpoints.hiscores.LITE;
      }
    } else {
      switch (type) {
        case 'ironman':
          url = endpoints.hiscores.IRONMAN;
          break;
        case 'hardcore_ironman':
          url = endpoints.hiscores.HARDCORE_IRONMAN;
          break;
        default:
          url = endpoints.hiscores.LITE;
      }
    }

    const cacheKey = `hiscores:${playerName}:${type}:${gameMode}`;

    return this.getWithParams(
      url,
      { player: playerName },
      cacheKey,
      300000, // 5 minutes
      'hiscores'
    );
  }

  /**
   * Get top rankings
   */
  async getTopRankings(skillName, size = 25, gameMode = 'rs') {
    const endpoints = getEndpointsForGameMode(gameMode);
    const cacheKey = `rankings:${skillName}:${size}:${gameMode}`;

    // Map skill name to table ID (this would need proper mapping)
    const tableId = this.getSkillTableId(skillName);

    return this.getWithParams(
      endpoints.hiscores.RANKING,
      { table: tableId, category: 0, size },
      cacheKey,
      600000, // 10 minutes
      'json'
    );
  }

  // === OTHER METHODS ===

  /**
   * Get current player count
   */
  async getPlayerCount() {
    const cacheKey = 'player_count';
    return this.get(
      'http://www.runescape.com/player_count.js?varname=iPlayerCount&callback=jQuery000000000000000_0000000000&_=0',
      cacheKey,
      60000, // 1 minute
      'text'
    );
  }

  /**
   * Get total registered users
   */
  async getRSUserTotal() {
    const cacheKey = 'rs_user_total';
    return this.get(
      'https://secure.runescape.com/m=account-creation-reports/rsusertotal.ws',
      cacheKey,
      3600000, // 1 hour
      'text'
    );
  }

  /**
   * Helper method to map skill names to table IDs
   * This is a simplified version - would need complete mapping
   */
  getSkillTableId(skillName) {
    const skillMap = {
      'overall': 0,
      'attack': 1,
      'defence': 2,
      'strength': 3,
      'constitution': 4,
      'ranged': 5,
      'prayer': 6,
      'magic': 7,
      'cooking': 8,
      'woodcutting': 9,
      'fletching': 10,
      'fishing': 11,
      'firemaking': 12,
      'crafting': 13,
      'smithing': 14,
      'mining': 15,
      'herblore': 16,
      'agility': 17,
      'thieving': 18,
      'slayer': 19,
      'farming': 20,
      'runecrafting': 21,
      'hunter': 22,
      'construction': 23,
      'summoning': 24,
      'dungeoneering': 25,
      'divination': 26,
      'invention': 27,
      'archaeology': 28,
      'necromancy': 29
    };

    return skillMap[skillName.toLowerCase()] || 0;
  }

  /**
   * Get client statistics
   */
  getStats() {
    return {
      totalRequests: this.rateLimiter.requests.length,
      rateLimitStatus: {
        allowed: this.rateLimiter.isAllowed(),
        waitTime: this.rateLimiter.getWaitTime(),
        requestsInWindow: this.rateLimiter.requests.length,
        maxRequests: this.rateLimiter.maxRequests
      },
      cacheStats: cache.getStats(),
      config: {
        timeout: this.timeout,
        maxRetries: this.maxRetries,
        retryDelay: this.retryDelay
      }
    };
  }

  /**
   * Clear all cached data
   */
  clearCache() {
    cache.clear();
  }
}

module.exports = new ApiClient();