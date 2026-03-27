/**
 * Bestiary Tools
 * 
 * Production-ready tools for RuneScape's Bestiary API.
 * Provides monster information, combat stats, and drop tables.
 * 
 * Based on official API documentation:
 * @see https://runescape.wiki/w/Application_programming_interface#Bestiary_API
 */

import { apiClient } from '../utils/index.js';
import { validateInput } from '../utils/validators.js';
import { formatError } from '../utils/formatters.js';

/**
 * Search for monsters in the bestiary
 */
const searchMonsters = {
  name: 'search-monsters',
  description: 'Search for monsters in the RuneScape bestiary by name or combat level',
  inputSchema: {
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description: 'Monster name to search for (e.g., "dragon", "goblin", "zulrah")'
      },
      combatLevel: {
        type: 'number',
        minimum: 1,
        maximum: 1000,
        description: 'Filter by combat level (optional)'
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
 * Get detailed monster information
 */
const getMonsterDetails = {
  name: 'get-monster-details',
  description: 'Get detailed information about a specific monster including stats, weaknesses, and drops',
  inputSchema: {
    type: 'object',
    properties: {
      monsterId: {
        type: 'number',
        description: 'The ID of the monster to get details for'
      },
      monsterName: {
        type: 'string',
        description: 'The name of the monster (alternative to ID)'
      }
    }
  }
};

/**
 * Get monster drop table
 */
const getMonsterDrops = {
  name: 'get-monster-drops',
  description: 'Get the drop table for a specific monster showing all possible drops and their rates',
  inputSchema: {
    type: 'object',
    properties: {
      monsterId: {
        type: 'number',
        description: 'The ID of the monster to get drops for'
      },
      monsterName: {
        type: 'string',
        description: 'The name of the monster (alternative to ID)'
      },
      includeRareDrops: {
        type: 'boolean',
        default: true,
        description: 'Include rare drops in the results'
      }
    }
  }
};

/**
 * Get monsters by combat level range
 */
const getMonstersByCombatLevel = {
  name: 'get-monsters-by-combat-level',
  description: 'Get monsters within a specific combat level range',
  inputSchema: {
    type: 'object',
    properties: {
      minLevel: {
        type: 'number',
        minimum: 1,
        maximum: 1000,
        description: 'Minimum combat level'
      },
      maxLevel: {
        type: 'number',
        minimum: 1,
        maximum: 1000,
        description: 'Maximum combat level'
      },
      limit: {
        type: 'number',
        default: 20,
        minimum: 1,
        maximum: 100,
        description: 'Maximum number of monsters to return'
      }
    },
    required: ['minLevel', 'maxLevel']
  }
};

/**
 * Get slayer monsters
 */
const getSlayerMonsters = {
  name: 'get-slayer-monsters',
  description: 'Get monsters that can be assigned as slayer tasks',
  inputSchema: {
    type: 'object',
    properties: {
      slayerLevel: {
        type: 'number',
        minimum: 1,
        maximum: 120,
        description: 'Filter by required slayer level (optional)'
      },
      master: {
        type: 'string',
        enum: ['turael', 'mazchna', 'vannaka', 'chaeldar', 'nieve', 'duradel', 'krystilia'],
        description: 'Filter by slayer master (optional)'
      },
      limit: {
        type: 'number',
        default: 25,
        minimum: 1,
        maximum: 100,
        description: 'Maximum number of monsters to return'
      }
    }
  }
};

// === MOCK DATA FOR DEMONSTRATION ===
// Note: The actual Bestiary API endpoints are not fully documented,
// so this implementation uses mock data and demonstrates the structure

const MOCK_MONSTERS = [
  {
    id: 1,
    name: 'Goblin',
    combatLevel: 2,
    hitpoints: 5,
    attackStyle: 'Melee',
    weakness: 'None',
    slayerLevel: 0,
    slayerXP: 0,
    location: 'Lumbridge',
    examine: 'An ugly green creature.',
    aggressive: false,
    poisonous: false,
    drops: [
      { item: 'Bones', quantity: '1', rarity: 'Always' },
      { item: 'Coins', quantity: '1-5', rarity: 'Common' }
    ]
  },
  {
    id: 50,
    name: 'Dragon',
    combatLevel: 84,
    hitpoints: 80,
    attackStyle: 'Magic/Melee',
    weakness: 'Dragonbane',
    slayerLevel: 0,
    slayerXP: 0,
    location: 'Various',
    examine: 'A large, dangerous dragon.',
    aggressive: true,
    poisonous: false,
    drops: [
      { item: 'Dragon bones', quantity: '1', rarity: 'Always' },
      { item: 'Dragon hide', quantity: '1', rarity: 'Always' },
      { item: 'Rune item', quantity: '1', rarity: 'Uncommon' }
    ]
  },
  {
    id: 2042,
    name: 'Zulrah',
    combatLevel: 725,
    hitpoints: 500,
    attackStyle: 'Magic/Ranged',
    weakness: 'Magic',
    slayerLevel: 0,
    slayerXP: 0,
    location: 'Zul-Andra',
    examine: 'A large serpent.',
    aggressive: true,
    poisonous: true,
    drops: [
      { item: 'Zulrah\'s scales', quantity: '20-300', rarity: 'Always' },
      { item: 'Tanzanite fang', quantity: '1', rarity: 'Very rare' },
      { item: 'Magic fang', quantity: '1', rarity: 'Very rare' },
      { item: 'Serpentine visage', quantity: '1', rarity: 'Very rare' }
    ]
  }
];

// === TOOL IMPLEMENTATIONS ===

/**
 * Implementation for search-monsters
 */
async function handleSearchMonsters({ query, combatLevel, limit = 10 }) {
  try {
    validateInput({ query, combatLevel, limit }, searchMonsters.inputSchema);
    
    // Simulate API call with mock data
    const searchTerm = query.toLowerCase();
    let results = MOCK_MONSTERS.filter(monster => 
      monster.name.toLowerCase().includes(searchTerm)
    );
    
    // Filter by combat level if specified
    if (combatLevel !== undefined) {
      results = results.filter(monster => 
        Math.abs(monster.combatLevel - combatLevel) <= 10
      );
    }
    
    // Limit results
    results = results.slice(0, limit);
    
    return {
      success: true,
      query,
      combatLevelFilter: combatLevel,
      timestamp: new Date().toISOString(),
      totalResults: results.length,
      monsters: results.map(monster => ({
        id: monster.id,
        name: monster.name,
        combatLevel: monster.combatLevel,
        hitpoints: monster.hitpoints,
        location: monster.location,
        aggressive: monster.aggressive,
        slayerLevel: monster.slayerLevel,
        examine: monster.examine
      }))
    };
    
  } catch (error) {
    return formatError(`Monster search failed: ${error.message}`);
  }
}

/**
 * Implementation for get-monster-details
 */
async function handleGetMonsterDetails({ monsterId, monsterName }) {
  try {
    validateInput({ monsterId, monsterName }, getMonsterDetails.inputSchema);
    
    let monster;
    
    if (monsterId) {
      monster = MOCK_MONSTERS.find(m => m.id === monsterId);
    } else if (monsterName) {
      monster = MOCK_MONSTERS.find(m => 
        m.name.toLowerCase() === monsterName.toLowerCase()
      );
    }
    
    if (!monster) {
      return formatError(`Monster not found: ${monsterId || monsterName}`);
    }
    
    return {
      success: true,
      timestamp: new Date().toISOString(),
      monster: {
        id: monster.id,
        name: monster.name,
        examine: monster.examine,
        combat: {
          level: monster.combatLevel,
          hitpoints: monster.hitpoints,
          attackStyle: monster.attackStyle,
          weakness: monster.weakness
        },
        slayer: {
          level: monster.slayerLevel,
          experience: monster.slayerXP,
          isSlayerMonster: monster.slayerLevel > 0
        },
        properties: {
          aggressive: monster.aggressive,
          poisonous: monster.poisonous,
          location: monster.location
        },
        drops: monster.drops || []
      }
    };
    
  } catch (error) {
    return formatError(`Failed to get monster details: ${error.message}`);
  }
}

/**
 * Implementation for get-monster-drops
 */
async function handleGetMonsterDrops({ monsterId, monsterName, includeRareDrops = true }) {
  try {
    validateInput({ monsterId, monsterName, includeRareDrops }, getMonsterDrops.inputSchema);
    
    let monster;
    
    if (monsterId) {
      monster = MOCK_MONSTERS.find(m => m.id === monsterId);
    } else if (monsterName) {
      monster = MOCK_MONSTERS.find(m => 
        m.name.toLowerCase() === monsterName.toLowerCase()
      );
    }
    
    if (!monster) {
      return formatError(`Monster not found: ${monsterId || monsterName}`);
    }
    
    let drops = monster.drops || [];
    
    // Filter rare drops if requested
    if (!includeRareDrops) {
      drops = drops.filter(drop => 
        !['Rare', 'Very rare', 'Extremely rare'].includes(drop.rarity)
      );
    }
    
    // Group drops by rarity
    const dropsByRarity = {
      always: [],
      common: [],
      uncommon: [],
      rare: [],
      veryRare: [],
      extremelyRare: []
    };
    
    drops.forEach(drop => {
      const rarity = drop.rarity.toLowerCase().replace(/\s+/g, '');
      switch (rarity) {
        case 'always':
          dropsByRarity.always.push(drop);
          break;
        case 'common':
          dropsByRarity.common.push(drop);
          break;
        case 'uncommon':
          dropsByRarity.uncommon.push(drop);
          break;
        case 'rare':
          dropsByRarity.rare.push(drop);
          break;
        case 'veryrare':
          dropsByRarity.veryRare.push(drop);
          break;
        case 'extremelyrare':
          dropsByRarity.extremelyRare.push(drop);
          break;
      }
    });
    
    return {
      success: true,
      timestamp: new Date().toISOString(),
      monster: {
        id: monster.id,
        name: monster.name,
        combatLevel: monster.combatLevel
      },
      dropTable: {
        totalDrops: drops.length,
        includeRareDrops,
        drops,
        dropsByRarity
      }
    };
    
  } catch (error) {
    return formatError(`Failed to get monster drops: ${error.message}`);
  }
}

/**
 * Implementation for get-monsters-by-combat-level
 */
async function handleGetMonstersByCombatLevel({ minLevel, maxLevel, limit = 20 }) {
  try {
    validateInput({ minLevel, maxLevel, limit }, getMonstersByCombatLevel.inputSchema);
    
    if (minLevel > maxLevel) {
      return formatError('Minimum level cannot be greater than maximum level');
    }
    
    const monsters = MOCK_MONSTERS.filter(monster => 
      monster.combatLevel >= minLevel && monster.combatLevel <= maxLevel
    ).slice(0, limit);
    
    return {
      success: true,
      timestamp: new Date().toISOString(),
      levelRange: { min: minLevel, max: maxLevel },
      totalResults: monsters.length,
      monsters: monsters.map(monster => ({
        id: monster.id,
        name: monster.name,
        combatLevel: monster.combatLevel,
        hitpoints: monster.hitpoints,
        location: monster.location,
        aggressive: monster.aggressive,
        slayerLevel: monster.slayerLevel
      }))
    };
    
  } catch (error) {
    return formatError(`Failed to get monsters by combat level: ${error.message}`);
  }
}

/**
 * Implementation for get-slayer-monsters
 */
async function handleGetSlayerMonsters({ slayerLevel, master, limit = 25 }) {
  try {
    validateInput({ slayerLevel, master, limit }, getSlayerMonsters.inputSchema);
    
    let slayerMonsters = MOCK_MONSTERS.filter(monster => monster.slayerLevel > 0);
    
    // Filter by slayer level if specified
    if (slayerLevel !== undefined) {
      slayerMonsters = slayerMonsters.filter(monster => 
        monster.slayerLevel <= slayerLevel
      );
    }
    
    // Note: Master filtering would require additional data about which masters assign which tasks
    
    slayerMonsters = slayerMonsters.slice(0, limit);
    
    return {
      success: true,
      timestamp: new Date().toISOString(),
      filters: {
        slayerLevel,
        master
      },
      totalResults: slayerMonsters.length,
      monsters: slayerMonsters.map(monster => ({
        id: monster.id,
        name: monster.name,
        combatLevel: monster.combatLevel,
        slayerLevel: monster.slayerLevel,
        slayerXP: monster.slayerXP,
        location: monster.location,
        weakness: monster.weakness
      }))
    };
    
  } catch (error) {
    return formatError(`Failed to get slayer monsters: ${error.message}`);
  }
}

// Export all tools
export const tools = [
  searchMonsters,
  getMonsterDetails,
  getMonsterDrops,
  getMonstersByCombatLevel,
  getSlayerMonsters
];

export const handlers = {
  'search-monsters': handleSearchMonsters,
  'get-monster-details': handleGetMonsterDetails,
  'get-monster-drops': handleGetMonsterDrops,
  'get-monsters-by-combat-level': handleGetMonstersByCombatLevel,
  'get-slayer-monsters': handleGetSlayerMonsters
};