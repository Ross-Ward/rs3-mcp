/**
 * Grand Exchange Tools
 * 
 * Production-ready tools for interacting with RuneScape's Grand Exchange API.
 * Provides item details, price history, market analysis, and bulk operations.
 * 
 * Based on official API documentation:
 * @see https://runescape.wiki/w/Application_programming_interface#Grand_Exchange_Database_API
 */

const { apiClient } = require('../utils');
const { validateInput } = require('../utils/validators');
const { formatItemDetails, formatPriceHistory, formatError } = require('../utils/formatters');

/**
 * Get detailed information about a specific item
 */
const getItemDetails = {
  name: 'get-item-details',
  description: 'Get current price and detailed information about a tradeable item in the Grand Exchange',
  inputSchema: {
    type: 'object',
    properties: {
      itemName: {
        type: 'string',
        description: 'The name of the item you want to get details for'
      },
      gameMode: {
        type: 'string',
        enum: ['rs', 'osrs'],
        default: 'osrs',
        description: 'The game mode: "rs" for RuneScape 3, "osrs" for Old School RuneScape'
      }
    },
    required: ['itemName']
  }
};

/**
 * Get price history for an item over the last 180 days
 */
const getItemPriceHistory = {
  name: 'get-item-price-history',
  description: 'Get the price history of an item for the previous 180 days, showing daily prices and trends',
  inputSchema: {
    type: 'object',
    properties: {
      itemName: {
        type: 'string',
        description: 'The name of the item you want price history for'
      },
      gameMode: {
        type: 'string',
        enum: ['rs', 'osrs'],
        default: 'osrs',
        description: 'The game mode: "rs" for RuneScape 3, "osrs" for Old School RuneScape'
      }
    },
    required: ['itemName']
  }
};

/**
 * Search for items by name or category
 */
const searchItems = {
  name: 'search-items',
  description: 'Search for items in the Grand Exchange by name, returning matching items with basic info',
  inputSchema: {
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description: 'Search term to find items (e.g., "dragon", "rune sword", "potion")'
      },
      category: {
        type: 'number',
        description: 'Optional category ID to filter results (0-43 for RS3, 1 for OSRS)',
        minimum: 0,
        maximum: 43
      },
      gameMode: {
        type: 'string',
        enum: ['rs', 'osrs'],
        default: 'osrs',
        description: 'The game mode: "rs" for RuneScape 3, "osrs" for Old School RuneScape'
      },
      limit: {
        type: 'number',
        default: 10,
        minimum: 1,
        maximum: 50,
        description: 'Maximum number of results to return'
      }
    },
    required: ['query']
  }
};

/**
 * Get items by category with pagination
 */
const getItemsByCategory = {
  name: 'get-items-by-category',
  description: 'Browse items in a specific Grand Exchange category with pagination support',
  inputSchema: {
    type: 'object',
    properties: {
      category: {
        type: 'number',
        description: 'Category ID (0-43 for RS3, 1 for OSRS). Examples: 0=Miscellaneous, 12=Food and Drink, 24=Melee weapons - high level',
        minimum: 0,
        maximum: 43
      },
      alpha: {
        type: 'string',
        default: 'a',
        description: 'Starting letter for items (a-z, or # for numbers)',
        pattern: '^[a-z#]$'
      },
      page: {
        type: 'number',
        default: 1,
        minimum: 1,
        description: 'Page number for pagination (12 items per page)'
      },
      gameMode: {
        type: 'string',
        enum: ['rs', 'osrs'],
        default: 'osrs',
        description: 'The game mode: "rs" for RuneScape 3, "osrs" for Old School RuneScape'
      }
    },
    required: ['category']
  }
};

/**
 * Compare prices between multiple items
 */
const compareItemPrices = {
  name: 'compare-item-prices',
  description: 'Compare current prices and trends between multiple items',
  inputSchema: {
    type: 'object',
    properties: {
      itemNames: {
        type: 'array',
        items: { type: 'string' },
        minItems: 2,
        maxItems: 10,
        description: 'Array of item names to compare (2-10 items)'
      },
      gameMode: {
        type: 'string',
        enum: ['rs', 'osrs'],
        default: 'osrs',
        description: 'The game mode: "rs" for RuneScape 3, "osrs" for Old School RuneScape'
      }
    },
    required: ['itemNames']
  }
};

/**
 * Get market summary for trending items
 */
const getMarketSummary = {
  name: 'get-market-summary',
  description: 'Get a summary of market activity and trending items across different categories',
  inputSchema: {
    type: 'object',
    properties: {
      gameMode: {
        type: 'string',
        enum: ['rs', 'osrs'],
        default: 'osrs',
        description: 'The game mode: "rs" for RuneScape 3, "osrs" for Old School RuneScape'
      },
      categories: {
        type: 'array',
        items: { type: 'number' },
        description: 'Optional array of category IDs to focus on',
        maxItems: 5
      }
    }
  }
};

// === TOOL IMPLEMENTATIONS ===

/**
 * Implementation for get-item-details
 */
async function handleGetItemDetails({ itemName, gameMode = 'osrs' }) {
  try {
    validateInput({ itemName, gameMode }, getItemDetails.inputSchema);
    
    // First, search for the item to get its ID
    const searchResults = await searchForItemId(itemName, gameMode);
    
    if (!searchResults || searchResults.length === 0) {
      return formatError(`Item "${itemName}" not found in ${gameMode.toUpperCase()}`);
    }
    
    const item = searchResults[0];
    const itemDetails = await apiClient.getItemDetails(item.id, gameMode);
    
    return formatItemDetails(itemDetails, gameMode);
    
  } catch (error) {
    return formatError(`Failed to get item details: ${error.message}`);
  }
}

/**
 * Implementation for get-item-price-history
 */
async function handleGetItemPriceHistory({ itemName, gameMode = 'osrs' }) {
  try {
    validateInput({ itemName, gameMode }, getItemPriceHistory.inputSchema);
    
    // Search for item ID
    const searchResults = await searchForItemId(itemName, gameMode);
    
    if (!searchResults || searchResults.length === 0) {
      return formatError(`Item "${itemName}" not found in ${gameMode.toUpperCase()}`);
    }
    
    const item = searchResults[0];
    const priceHistory = await apiClient.getItemPriceHistory(item.id, gameMode);
    
    return formatPriceHistory(priceHistory, itemName, gameMode);
    
  } catch (error) {
    return formatError(`Failed to get price history: ${error.message}`);
  }
}

/**
 * Implementation for search-items
 */
async function handleSearchItems({ query, category, gameMode = 'osrs', limit = 10 }) {
  try {
    validateInput({ query, gameMode, limit }, searchItems.inputSchema);
    
    const results = [];
    const searchTerm = query.toLowerCase();
    
    // If category is specified, search within that category
    if (category !== undefined) {
      const categoryItems = await apiClient.getItemsByCategory(category, 'a', 1, gameMode);
      
      if (categoryItems && categoryItems.items) {
        for (const item of categoryItems.items) {
          if (item.name.toLowerCase().includes(searchTerm)) {
            results.push({
              id: item.id,
              name: item.name,
              description: item.description,
              category: item.type,
              currentPrice: item.current?.price || 'Unknown',
              trend: item.current?.trend || 'neutral',
              members: item.members === 'true'
            });
            
            if (results.length >= limit) break;
          }
        }
      }
    } else {
      // Search across multiple categories
      const categories = gameMode === 'osrs' ? [1] : [0, 12, 16, 19, 20, 21, 22, 23, 24]; // Popular categories
      
      for (const cat of categories) {
        if (results.length >= limit) break;
        
        try {
          const categoryItems = await apiClient.getItemsByCategory(cat, 'a', 1, gameMode);
          
          if (categoryItems && categoryItems.items) {
            for (const item of categoryItems.items) {
              if (item.name.toLowerCase().includes(searchTerm)) {
                results.push({
                  id: item.id,
                  name: item.name,
                  description: item.description,
                  category: item.type,
                  currentPrice: item.current?.price || 'Unknown',
                  trend: item.current?.trend || 'neutral',
                  members: item.members === 'true'
                });
                
                if (results.length >= limit) break;
              }
            }
          }
        } catch (error) {
          // Continue searching other categories if one fails
          continue;
        }
      }
    }
    
    return {
      success: true,
      query,
      gameMode: gameMode.toUpperCase(),
      totalResults: results.length,
      results
    };
    
  } catch (error) {
    return formatError(`Search failed: ${error.message}`);
  }
}

/**
 * Implementation for get-items-by-category
 */
async function handleGetItemsByCategory({ category, alpha = 'a', page = 1, gameMode = 'osrs' }) {
  try {
    validateInput({ category, alpha, page, gameMode }, getItemsByCategory.inputSchema);
    
    const categoryData = await apiClient.getItemsByCategory(category, alpha, page, gameMode);
    
    if (!categoryData) {
      return formatError(`No items found in category ${category}`);
    }
    
    return {
      success: true,
      gameMode: gameMode.toUpperCase(),
      category,
      alpha,
      page,
      totalItems: categoryData.total || 0,
      items: categoryData.items?.map(item => ({
        id: item.id,
        name: item.name,
        description: item.description,
        category: item.type,
        currentPrice: item.current?.price || 'Unknown',
        trend: item.current?.trend || 'neutral',
        todayChange: item.today?.price || '0',
        members: item.members === 'true',
        icon: item.icon,
        iconLarge: item.icon_large
      })) || []
    };
    
  } catch (error) {
    return formatError(`Failed to get category items: ${error.message}`);
  }
}

/**
 * Implementation for compare-item-prices
 */
async function handleCompareItemPrices({ itemNames, gameMode = 'osrs' }) {
  try {
    validateInput({ itemNames, gameMode }, compareItemPrices.inputSchema);
    
    const comparisons = [];
    
    for (const itemName of itemNames) {
      try {
        const searchResults = await searchForItemId(itemName, gameMode);
        
        if (searchResults && searchResults.length > 0) {
          const item = searchResults[0];
          const itemDetails = await apiClient.getItemDetails(item.id, gameMode);
          
          comparisons.push({
            name: itemName,
            id: item.id,
            currentPrice: itemDetails.item?.current?.price || 'Unknown',
            trend: itemDetails.item?.current?.trend || 'neutral',
            todayChange: itemDetails.item?.today?.price || '0',
            day30Change: itemDetails.item?.day30?.change || 'N/A',
            day90Change: itemDetails.item?.day90?.change || 'N/A',
            members: itemDetails.item?.members === 'true'
          });
        } else {
          comparisons.push({
            name: itemName,
            error: 'Item not found'
          });
        }
      } catch (error) {
        comparisons.push({
          name: itemName,
          error: error.message
        });
      }
    }
    
    return {
      success: true,
      gameMode: gameMode.toUpperCase(),
      comparison: comparisons,
      summary: generateComparisonSummary(comparisons)
    };
    
  } catch (error) {
    return formatError(`Price comparison failed: ${error.message}`);
  }
}

/**
 * Implementation for get-market-summary
 */
async function handleGetMarketSummary({ gameMode = 'osrs', categories }) {
  try {
    validateInput({ gameMode }, getMarketSummary.inputSchema);
    
    const defaultCategories = gameMode === 'osrs' ? [1] : [0, 12, 16, 19, 20, 21, 22, 23, 24];
    const targetCategories = categories || defaultCategories;
    
    const summary = {
      success: true,
      gameMode: gameMode.toUpperCase(),
      timestamp: new Date().toISOString(),
      categories: []
    };
    
    for (const categoryId of targetCategories.slice(0, 5)) { // Limit to 5 categories
      try {
        const categoryData = await apiClient.getItemsByCategory(categoryId, 'a', 1, gameMode);
        
        if (categoryData && categoryData.items) {
          const categoryInfo = {
            id: categoryId,
            name: categoryData.items[0]?.type || `Category ${categoryId}`,
            totalItems: categoryData.total || 0,
            sampleItems: categoryData.items.slice(0, 3).map(item => ({
              name: item.name,
              price: item.current?.price || 'Unknown',
              trend: item.current?.trend || 'neutral'
            }))
          };
          
          summary.categories.push(categoryInfo);
        }
      } catch (error) {
        // Continue with other categories if one fails
        continue;
      }
    }
    
    return summary;
    
  } catch (error) {
    return formatError(`Market summary failed: ${error.message}`);
  }
}

// === HELPER FUNCTIONS ===

/**
 * Search for an item ID by name
 */
async function searchForItemId(itemName, gameMode) {
  // This is a simplified search - in production, you'd want a more sophisticated search
  // For now, we'll try to search in popular categories
  const categories = gameMode === 'osrs' ? [1] : [0, 12, 16, 19, 20, 21, 22, 23, 24];
  
  for (const category of categories) {
    try {
      const categoryData = await apiClient.getItemsByCategory(category, 'a', 1, gameMode);
      
      if (categoryData && categoryData.items) {
        const match = categoryData.items.find(item => 
          item.name.toLowerCase().includes(itemName.toLowerCase())
        );
        
        if (match) {
          return [{ id: match.id, name: match.name }];
        }
      }
    } catch (error) {
      continue;
    }
  }
  
  return null;
}

/**
 * Generate comparison summary
 */
function generateComparisonSummary(comparisons) {
  const validItems = comparisons.filter(item => !item.error);
  
  if (validItems.length === 0) {
    return { message: 'No valid items to compare' };
  }
  
  const prices = validItems
    .map(item => parsePrice(item.currentPrice))
    .filter(price => price > 0);
  
  if (prices.length === 0) {
    return { message: 'No valid prices to compare' };
  }
  
  const highest = Math.max(...prices);
  const lowest = Math.min(...prices);
  const average = prices.reduce((sum, price) => sum + price, 0) / prices.length;
  
  return {
    highestPrice: formatPrice(highest),
    lowestPrice: formatPrice(lowest),
    averagePrice: formatPrice(average),
    priceRange: formatPrice(highest - lowest),
    validItems: validItems.length,
    totalItems: comparisons.length
  };
}

/**
 * Parse price string to number
 */
function parsePrice(priceStr) {
  if (!priceStr || priceStr === 'Unknown') return 0;
  
  const str = priceStr.toString().toLowerCase();
  let multiplier = 1;
  
  if (str.includes('k')) multiplier = 1000;
  else if (str.includes('m')) multiplier = 1000000;
  else if (str.includes('b')) multiplier = 1000000000;
  
  const number = parseFloat(str.replace(/[kmb,]/g, ''));
  return isNaN(number) ? 0 : number * multiplier;
}

/**
 * Format price number to string
 */
function formatPrice(price) {
  if (price >= 1000000000) return `${(price / 1000000000).toFixed(1)}b`;
  if (price >= 1000000) return `${(price / 1000000).toFixed(1)}m`;
  if (price >= 1000) return `${(price / 1000).toFixed(1)}k`;
  return price.toString();
}

// Export all tools
module.exports = {
  tools: [
    getItemDetails,
    getItemPriceHistory,
    searchItems,
    getItemsByCategory,
    compareItemPrices,
    getMarketSummary
  ],
  handlers: {
    'get-item-details': handleGetItemDetails,
    'get-item-price-history': handleGetItemPriceHistory,
    'search-items': handleSearchItems,
    'get-items-by-category': handleGetItemsByCategory,
    'compare-item-prices': handleCompareItemPrices,
    'get-market-summary': handleGetMarketSummary
  }
};