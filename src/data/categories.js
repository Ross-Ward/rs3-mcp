/**
 * RuneScape Item Categories
 * Provides item categorization for Grand Exchange and item analysis
 */

// Main item categories for both OSRS and RS3
export const ITEM_CATEGORIES = {
  // Weapons
  MELEE_WEAPONS: {
    name: 'Melee Weapons',
    subcategories: ['Swords', 'Daggers', 'Axes', 'Maces', 'Spears', 'Whips', 'Claws'],
    tradeable: true,
    combat: true
  },
  RANGED_WEAPONS: {
    name: 'Ranged Weapons', 
    subcategories: ['Bows', 'Crossbows', 'Thrown', 'Arrows', 'Bolts'],
    tradeable: true,
    combat: true
  },
  MAGIC_WEAPONS: {
    name: 'Magic Weapons',
    subcategories: ['Staves', 'Wands', 'Orbs', 'Books'],
    tradeable: true,
    combat: true
  },
  
  // Armor
  MELEE_ARMOR: {
    name: 'Melee Armor',
    subcategories: ['Helmets', 'Platebodies', 'Platelegs', 'Boots', 'Gloves', 'Shields'],
    tradeable: true,
    combat: true
  },
  RANGED_ARMOR: {
    name: 'Ranged Armor',
    subcategories: ['Leather', 'Dragonhide', 'Coifs', 'Vambraces'],
    tradeable: true,
    combat: true
  },
  MAGIC_ARMOR: {
    name: 'Magic Armor',
    subcategories: ['Robes', 'Hats', 'Boots', 'Gloves'],
    tradeable: true,
    combat: true
  },
  
  // Resources
  ORES_BARS: {
    name: 'Ores & Bars',
    subcategories: ['Ores', 'Bars', 'Coal'],
    tradeable: true,
    combat: false
  },
  LOGS_PLANKS: {
    name: 'Logs & Planks',
    subcategories: ['Logs', 'Planks'],
    tradeable: true,
    combat: false
  },
  GEMS: {
    name: 'Gems',
    subcategories: ['Uncut Gems', 'Cut Gems', 'Jewelry'],
    tradeable: true,
    combat: false
  },
  
  // Consumables
  FOOD: {
    name: 'Food',
    subcategories: ['Fish', 'Meat', 'Bread', 'Pies', 'Cakes'],
    tradeable: true,
    combat: false
  },
  POTIONS: {
    name: 'Potions',
    subcategories: ['Combat Potions', 'Skill Potions', 'Prayer Potions'],
    tradeable: true,
    combat: false
  },
  RUNES: {
    name: 'Runes',
    subcategories: ['Elemental Runes', 'Catalytic Runes', 'Combination Runes'],
    tradeable: true,
    combat: true
  },
  
  // Tools & Equipment
  TOOLS: {
    name: 'Tools',
    subcategories: ['Pickaxes', 'Axes', 'Fishing Equipment', 'Farming Tools'],
    tradeable: true,
    combat: false
  },
  JEWELRY: {
    name: 'Jewelry',
    subcategories: ['Rings', 'Amulets', 'Necklaces'],
    tradeable: true,
    combat: false
  },
  
  // Special Items
  QUEST_ITEMS: {
    name: 'Quest Items',
    subcategories: ['Quest Requirements', 'Rewards'],
    tradeable: false,
    combat: false
  },
  RARE_ITEMS: {
    name: 'Rare Items',
    subcategories: ['Holiday Items', 'Discontinued', 'Treasure Trail'],
    tradeable: true,
    combat: false
  }
};

// Price ranges for categorizing items by value
export const PRICE_RANGES = {
  BUDGET: { min: 0, max: 10000, label: 'Budget (< 10k)' },
  AFFORDABLE: { min: 10000, max: 100000, label: 'Affordable (10k - 100k)' },
  MODERATE: { min: 100000, max: 1000000, label: 'Moderate (100k - 1M)' },
  EXPENSIVE: { min: 1000000, max: 10000000, label: 'Expensive (1M - 10M)' },
  PREMIUM: { min: 10000000, max: 100000000, label: 'Premium (10M - 100M)' },
  LUXURY: { min: 100000000, max: Infinity, label: 'Luxury (100M+)' }
};

// Trading volume categories
export const VOLUME_CATEGORIES = {
  HIGH: { threshold: 1000, label: 'High Volume', description: 'Actively traded' },
  MEDIUM: { threshold: 100, label: 'Medium Volume', description: 'Moderately traded' },
  LOW: { threshold: 10, label: 'Low Volume', description: 'Rarely traded' },
  INACTIVE: { threshold: 0, label: 'Inactive', description: 'Very rarely traded' }
};

/**
 * Get category by name
 * @param {string} categoryName - Name of the category
 * @returns {Object|null} Category information
 */
export function getCategory(categoryName) {
  const normalizedName = categoryName.toUpperCase().replace(/\s+/g, '_');
  return ITEM_CATEGORIES[normalizedName] || null;
}

/**
 * Get all category names
 * @returns {Array<string>} Array of category names
 */
export function getAllCategories() {
  return Object.keys(ITEM_CATEGORIES);
}

/**
 * Categorize item by price
 * @param {number} price - Item price
 * @returns {Object} Price category information
 */
export function categorizeByPrice(price) {
  for (const [key, range] of Object.entries(PRICE_RANGES)) {
    if (price >= range.min && price < range.max) {
      return { category: key, ...range };
    }
  }
  return { category: 'UNKNOWN', label: 'Unknown Price Range' };
}

/**
 * Categorize item by trading volume
 * @param {number} volume - Estimated trading volume
 * @returns {Object} Volume category information
 */
export function categorizeByVolume(volume) {
  for (const [key, category] of Object.entries(VOLUME_CATEGORIES)) {
    if (volume >= category.threshold) {
      return { category: key, ...category };
    }
  }
  return { category: 'INACTIVE', ...VOLUME_CATEGORIES.INACTIVE };
}

/**
 * Get combat-related categories
 * @returns {Array<string>} Combat category names
 */
export function getCombatCategories() {
  return Object.keys(ITEM_CATEGORIES).filter(key => ITEM_CATEGORIES[key].combat);
}

/**
 * Get tradeable categories
 * @returns {Array<string>} Tradeable category names
 */
export function getTradeableCategories() {
  return Object.keys(ITEM_CATEGORIES).filter(key => ITEM_CATEGORIES[key].tradeable);
}

/**
 * Search categories by name
 * @param {string} query - Search query
 * @returns {Array<Object>} Matching categories
 */
export function searchCategories(query) {
  const normalizedQuery = query.toLowerCase();
  const results = [];
  
  for (const [key, category] of Object.entries(ITEM_CATEGORIES)) {
    if (category.name.toLowerCase().includes(normalizedQuery) ||
        category.subcategories.some(sub => sub.toLowerCase().includes(normalizedQuery))) {
      results.push({ key, ...category });
    }
  }
  
  return results;
}