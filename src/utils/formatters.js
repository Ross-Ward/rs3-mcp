/**
 * Response Formatting Utilities
 * Provides consistent formatting for all MCP tool responses
 */

import { categorizeByPrice, categorizeByVolume } from '../data/categories.js';

/**
 * Format number with appropriate suffixes (k, m, b)
 * @param {number} value - Number to format
 * @param {number} decimals - Number of decimal places
 * @returns {string} Formatted number
 */
export function formatNumber(value, decimals = 1) {
  if (value === null || value === undefined || isNaN(value)) return 'N/A';
  
  const num = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  
  if (num >= 1000000000) {
    return `${sign}${(num / 1000000000).toFixed(decimals)}b`;
  }
  if (num >= 1000000) {
    return `${sign}${(num / 1000000).toFixed(decimals)}m`;
  }
  if (num >= 1000) {
    return `${sign}${(num / 1000).toFixed(decimals)}k`;
  }
  
  return `${sign}${num.toLocaleString()}`;
}

/**
 * Format price with GP suffix
 * @param {number} price - Price to format
 * @returns {string} Formatted price
 */
export function formatPrice(price) {
  if (price === null || price === undefined || isNaN(price)) return 'N/A';
  return `${formatNumber(price)} gp`;
}

/**
 * Format percentage change
 * @param {number} change - Percentage change
 * @returns {string} Formatted percentage with color indicator
 */
export function formatPercentageChange(change) {
  if (change === null || change === undefined || isNaN(change)) return 'N/A';
  
  const sign = change >= 0 ? '+' : '';
  const indicator = change > 0 ? '📈' : change < 0 ? '📉' : '➡️';
  
  return `${sign}${change.toFixed(2)}% ${indicator}`;
}

/**
 * Format time duration
 * @param {number} hours - Duration in hours
 * @returns {string} Formatted duration
 */
export function formatDuration(hours) {
  if (hours === null || hours === undefined || isNaN(hours)) return 'N/A';
  
  if (hours < 1) {
    return `${Math.round(hours * 60)} minutes`;
  }
  if (hours < 24) {
    return `${hours.toFixed(1)} hours`;
  }
  
  const days = Math.floor(hours / 24);
  const remainingHours = Math.round(hours % 24);
  
  if (remainingHours === 0) {
    return `${days} day${days !== 1 ? 's' : ''}`;
  }
  
  return `${days} day${days !== 1 ? 's' : ''}, ${remainingHours} hour${remainingHours !== 1 ? 's' : ''}`;
}

/**
 * Format item details for display
 * @param {Object} item - Item data
 * @returns {Object} Formatted item data
 */
export function formatItemDetails(item) {
  if (!item) return null;
  
  const formatted = {
    name: item.name || 'Unknown Item',
    id: item.id || 'N/A',
    price: {
      current: formatPrice(item.current?.price),
      today: formatPercentageChange(item.today?.price),
      day30: formatPercentageChange(item.day30?.change),
      day90: formatPercentageChange(item.day90?.change),
      day180: formatPercentageChange(item.day180?.change)
    },
    category: item.type || 'Unknown',
    members: item.members ? 'Members' : 'Free-to-play',
    examine: item.examine || 'No description available',
    icon: item.icon || null
  };
  
  // Add price category
  if (item.current?.price) {
    const priceCategory = categorizeByPrice(item.current.price);
    formatted.priceCategory = priceCategory.label;
  }
  
  return formatted;
}

/**
 * Format player hiscore data
 * @param {Object} player - Player hiscore data
 * @returns {Object} Formatted player data
 */
export function formatPlayerHiscores(player) {
  if (!player) return null;
  
  const formatted = {
    username: player.username || 'Unknown Player',
    combatLevel: player.skills?.overall?.level || 'N/A',
    totalLevel: calculateTotalLevel(player.skills),
    totalXP: formatNumber(calculateTotalXP(player.skills)),
    skills: {},
    activities: {}
  };
  
  // Format skills
  if (player.skills) {
    for (const [skillName, skillData] of Object.entries(player.skills)) {
      if (skillData && typeof skillData === 'object') {
        formatted.skills[skillName] = {
          level: skillData.level || 1,
          xp: formatNumber(skillData.xp),
          rank: formatNumber(skillData.rank, 0)
        };
      }
    }
  }
  
  // Format activities
  if (player.activities) {
    for (const [activityName, activityData] of Object.entries(player.activities)) {
      if (activityData && typeof activityData === 'object') {
        formatted.activities[activityName] = {
          score: formatNumber(activityData.score, 0),
          rank: formatNumber(activityData.rank, 0)
        };
      }
    }
  }
  
  return formatted;
}

/**
 * Format comparison table
 * @param {Array<Object>} items - Items to compare
 * @param {Array<string>} columns - Columns to include
 * @returns {Object} Formatted comparison table
 */
export function formatComparisonTable(items, columns = ['name', 'price', 'change']) {
  if (!Array.isArray(items) || items.length === 0) {
    return { headers: [], rows: [], summary: 'No items to compare' };
  }
  
  const headers = columns.map(col => {
    switch (col) {
      case 'name': return 'Item Name';
      case 'price': return 'Current Price';
      case 'change': return '24h Change';
      case 'volume': return 'Volume';
      case 'category': return 'Category';
      default: return col.charAt(0).toUpperCase() + col.slice(1);
    }
  });
  
  const rows = items.map(item => {
    return columns.map(col => {
      switch (col) {
        case 'name':
          return item.name || 'Unknown';
        case 'price':
          return formatPrice(item.current?.price);
        case 'change':
          return formatPercentageChange(item.today?.price);
        case 'volume':
          const volume = estimateVolume(item);
          return categorizeByVolume(volume).label;
        case 'category':
          return item.type || 'Unknown';
        default:
          return item[col] || 'N/A';
      }
    });
  });
  
  return {
    headers,
    rows,
    summary: `Comparing ${items.length} item${items.length !== 1 ? 's' : ''}`
  };
}

/**
 * Format error response
 * @param {Error|string} error - Error to format
 * @param {string} context - Context where error occurred
 * @returns {Object} Formatted error response
 */
export function formatError(error, context = 'operation') {
  const message = error instanceof Error ? error.message : String(error);
  
  return {
    isError: true,
    errorType: 'system',
    message: `Error in ${context}: ${message}`,
    timestamp: new Date().toISOString(),
    suggestions: [
      'Check your input parameters',
      'Try again in a few moments',
      'Verify the item/player name is correct'
    ]
  };
}

/**
 * Format success response
 * @param {*} data - Response data
 * @param {string} message - Success message
 * @returns {Object} Formatted success response
 */
export function formatSuccess(data, message = 'Operation completed successfully') {
  return {
    content: [
      {
        type: 'text',
        text: typeof data === 'string' ? data : JSON.stringify(data, null, 2)
      }
    ],
    isError: false,
    message,
    timestamp: new Date().toISOString()
  };
}

/**
 * Format market analysis
 * @param {Object} analysis - Market analysis data
 * @returns {Object} Formatted analysis
 */
export function formatMarketAnalysis(analysis) {
  if (!analysis) return null;
  
  return {
    item: analysis.item?.name || 'Unknown Item',
    currentPrice: formatPrice(analysis.currentPrice),
    priceCategory: analysis.priceCategory?.label || 'Unknown',
    trend: {
      direction: analysis.trend?.direction || 'stable',
      strength: analysis.trend?.strength || 'weak',
      confidence: `${Math.round((analysis.trend?.confidence || 0) * 100)}%`
    },
    volatility: {
      level: analysis.volatility?.level || 'low',
      score: analysis.volatility?.score?.toFixed(2) || 'N/A'
    },
    recommendation: {
      action: analysis.recommendation?.action || 'hold',
      reasoning: analysis.recommendation?.reasoning || 'Insufficient data',
      confidence: `${Math.round((analysis.recommendation?.confidence || 0) * 100)}%`
    },
    volume: {
      category: analysis.volume?.category || 'unknown',
      estimate: formatNumber(analysis.volume?.estimate || 0, 0)
    }
  };
}

// Helper functions

/**
 * Calculate total level from skills object
 * @param {Object} skills - Skills data
 * @returns {number} Total level
 */
function calculateTotalLevel(skills) {
  if (!skills || typeof skills !== 'object') return 0;
  
  let total = 0;
  for (const skillData of Object.values(skills)) {
    if (skillData && typeof skillData === 'object' && skillData.level) {
      total += skillData.level;
    }
  }
  return total;
}

/**
 * Calculate total XP from skills object
 * @param {Object} skills - Skills data
 * @returns {number} Total XP
 */
function calculateTotalXP(skills) {
  if (!skills || typeof skills !== 'object') return 0;
  
  let total = 0;
  for (const skillData of Object.values(skills)) {
    if (skillData && typeof skillData === 'object' && skillData.xp) {
      total += skillData.xp;
    }
  }
  return total;
}

/**
 * Estimate trading volume from price data
 * @param {Object} item - Item data
 * @returns {number} Estimated volume
 */
function estimateVolume(item) {
  if (!item || !item.current) return 0;
  
  // Simple heuristic: lower volatility = higher volume
  const price = item.current.price || 0;
  const change = Math.abs(item.today?.price || 0);
  
  if (change === 0) return 1000; // Stable price suggests high volume
  
  const volatility = change / 100; // Convert percentage to decimal
  return Math.max(10, Math.round(1000 / (1 + volatility * 10)));
}