/**
 * Intelligent Caching System
 * Provides memory-based caching with TTL and intelligent invalidation
 */

import { CACHE_TTL } from '../data/constants.js';

/**
 * Cache entry structure
 * @typedef {Object} CacheEntry
 * @property {*} data - Cached data
 * @property {number} timestamp - When the data was cached
 * @property {number} ttl - Time to live in seconds
 * @property {number} hits - Number of cache hits
 */

class CacheManager {
  constructor() {
    this.cache = new Map();
    this.stats = {
      hits: 0,
      misses: 0,
      sets: 0,
      evictions: 0
    };
    
    // Clean up expired entries every 5 minutes
    this.cleanupInterval = setInterval(() => this.cleanup(), 5 * 60 * 1000);
  }

  /**
   * Generate cache key
   * @param {string} prefix - Key prefix
   * @param {...*} parts - Key parts
   * @returns {string} Cache key
   */
  generateKey(prefix, ...parts) {
    return `${prefix}:${parts.map(p => String(p)).join(':')}`;
  }

  /**
   * Set cache entry
   * @param {string} key - Cache key
   * @param {*} data - Data to cache
   * @param {number} ttl - Time to live in seconds
   */
  set(key, data, ttl = CACHE_TTL.STATIC_DATA) {
    const entry = {
      data,
      timestamp: Date.now(),
      ttl: ttl * 1000, // Convert to milliseconds
      hits: 0
    };
    
    this.cache.set(key, entry);
    this.stats.sets++;
  }

  /**
   * Get cache entry
   * @param {string} key - Cache key
   * @returns {*|null} Cached data or null if not found/expired
   */
  get(key) {
    const entry = this.cache.get(key);
    
    if (!entry) {
      this.stats.misses++;
      return null;
    }
    
    // Check if expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      this.stats.misses++;
      this.stats.evictions++;
      return null;
    }
    
    entry.hits++;
    this.stats.hits++;
    return entry.data;
  }

  /**
   * Check if key exists and is not expired
   * @param {string} key - Cache key
   * @returns {boolean} Whether key exists
   */
  has(key) {
    const entry = this.cache.get(key);
    
    if (!entry) {
      return false;
    }
    
    // Check if expired
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      this.stats.evictions++;
      return false;
    }
    
    return true;
  }

  /**
   * Delete cache entry
   * @param {string} key - Cache key
   * @returns {boolean} Whether key was deleted
   */
  delete(key) {
    return this.cache.delete(key);
  }

  /**
   * Clear all cache entries
   */
  clear() {
    this.cache.clear();
    this.stats = { hits: 0, misses: 0, sets: 0, evictions: 0 };
  }

  /**
   * Get or set cache entry with fetcher function
   * @param {string} key - Cache key
   * @param {Function} fetcher - Function to fetch data if not cached
   * @param {number} ttl - Time to live in seconds
   * @returns {Promise<*>} Cached or fetched data
   */
  async getOrSet(key, fetcher, ttl = CACHE_TTL.STATIC_DATA) {
    const cached = this.get(key);
    
    if (cached !== null) {
      return cached;
    }
    
    try {
      const data = await fetcher();
      this.set(key, data, ttl);
      return data;
    } catch (error) {
      // Don't cache errors, just throw them
      throw error;
    }
  }

  /**
   * Clean up expired entries
   */
  cleanup() {
    const now = Date.now();
    let cleaned = 0;
    
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key);
        cleaned++;
      }
    }
    
    this.stats.evictions += cleaned;
  }

  /**
   * Get cache statistics
   * @returns {Object} Cache statistics
   */
  getStats() {
    const total = this.stats.hits + this.stats.misses;
    const hitRate = total > 0 ? this.stats.hits / total : 0;
    
    return {
      ...this.stats,
      size: this.cache.size,
      hitRate: Math.round(hitRate * 100) / 100,
      memoryUsage: this.getMemoryUsage()
    };
  }

  /**
   * Get estimated memory usage
   * @returns {Object} Memory usage information
   */
  getMemoryUsage() {
    let totalSize = 0;
    let entryCount = 0;
    
    for (const [key, entry] of this.cache.entries()) {
      // Rough estimation of memory usage
      totalSize += key.length * 2; // String characters are 2 bytes
      totalSize += JSON.stringify(entry.data).length * 2;
      totalSize += 64; // Overhead for entry object
      entryCount++;
    }
    
    return {
      totalBytes: totalSize,
      totalKB: Math.round(totalSize / 1024),
      totalMB: Math.round(totalSize / (1024 * 1024)),
      entryCount,
      averageEntrySize: entryCount > 0 ? Math.round(totalSize / entryCount) : 0
    };
  }

  /**
   * Get cache entries by prefix
   * @param {string} prefix - Key prefix
   * @returns {Array<Object>} Matching cache entries
   */
  getByPrefix(prefix) {
    const results = [];
    
    for (const [key, entry] of this.cache.entries()) {
      if (key.startsWith(prefix)) {
        results.push({
          key,
          data: entry.data,
          timestamp: entry.timestamp,
          ttl: entry.ttl,
          hits: entry.hits,
          age: Date.now() - entry.timestamp
        });
      }
    }
    
    return results;
  }

  /**
   * Invalidate cache entries by prefix
   * @param {string} prefix - Key prefix
   * @returns {number} Number of entries invalidated
   */
  invalidateByPrefix(prefix) {
    let invalidated = 0;
    
    for (const key of this.cache.keys()) {
      if (key.startsWith(prefix)) {
        this.cache.delete(key);
        invalidated++;
      }
    }
    
    return invalidated;
  }

  /**
   * Destroy cache manager
   */
  destroy() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
    this.clear();
  }
}

// Global cache instance
const globalCache = new CacheManager();

export default globalCache;

// Named exports for specific cache operations
export const cache = globalCache;

/**
 * Create cache key for item data
 * @param {string} itemId - Item ID
 * @param {string} gameMode - Game mode
 * @returns {string} Cache key
 */
export function createItemCacheKey(itemId, gameMode) {
  return globalCache.generateKey('item', itemId, gameMode);
}

/**
 * Create cache key for player data
 * @param {string} playerName - Player name
 * @param {string} type - Hiscore type
 * @param {string} gameMode - Game mode
 * @returns {string} Cache key
 */
export function createPlayerCacheKey(playerName, type, gameMode) {
  return globalCache.generateKey('player', playerName, type || 'normal', gameMode);
}

/**
 * Create cache key for bulk operations
 * @param {string} operation - Operation type
 * @param {Array} items - Items array
 * @param {string} gameMode - Game mode
 * @returns {string} Cache key
 */
export function createBulkCacheKey(operation, items, gameMode) {
  const itemsHash = items.sort().join(',');
  return globalCache.generateKey('bulk', operation, itemsHash, gameMode);
}