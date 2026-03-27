/**
 * Hiscores Tools
 * 
 * Production-ready tools for RuneScape hiscores API.
 * Supports both RuneScape 3 and Old School RuneScape with all game modes.
 * 
 * Based on official API documentation:
 * @see https://runescape.wiki/w/Application_programming_interface#Hiscores
 */

const { apiClient } = require('../utils');
const { validateInput } = require('../utils/validators');
const { formatError } = require('../utils/formatters');

/**
 * Get player hiscores and stats
 */
const getPlayerHiscore = {
  name: 'get-player-hiscore',
  description: 'Get a player\'s rank, level and experience in all skills and activities',
  inputSchema: {
    type: 'object',
    properties: {
      playerName: {
        type: 'string',
        description: 'The name of the player to look up'
      },
      type: {
        type: 'string',
        enum: ['', 'ironman', 'hardcore_ironman', 'ultimate', 'deadman', 'seasonal', 'tournament', 'fresh_start'],
        default: '',
        description: 'Player type/game mode. Leave empty for main game mode.'
      },
      gameMode: {
        type: 'string',
        enum: ['rs', 'osrs'],
        default: 'osrs',
        description: 'The game mode: "rs" for RuneScape 3, "osrs" for Old School RuneScape'
      }
    },
    required: ['playerName']
  }
};

/**
 * Get top rankings for a skill or activity
 */
const getTopRankings = {
  name: 'get-top-rankings',
  description: 'Get the top players in a specific skill or activity',
  inputSchema: {
    type: 'object',
    properties: {
      name: {
        type: 'string',
        description: 'The name of the skill or activity (e.g., "overall", "attack", "zulrah", "vorkath")'
      },
      size: {
        type: 'number',
        default: 25,
        minimum: 1,
        maximum: 50,
        description: 'Number of top players to return (1-50)'
      },
      gameMode: {
        type: 'string',
        enum: ['rs', 'osrs'],
        default: 'osrs',
        description: 'The game mode: "rs" for RuneScape 3, "osrs" for Old School RuneScape'
      }
    },
    required: ['name']
  }
};

/**
 * Compare multiple players
 */
const comparePlayers = {
  name: 'compare-players',
  description: 'Compare stats between multiple players',
  inputSchema: {
    type: 'object',
    properties: {
      playerNames: {
        type: 'array',
        items: { type: 'string' },
        minItems: 2,
        maxItems: 5,
        description: 'Array of player names to compare (2-5 players)'
      },
      type: {
        type: 'string',
        enum: ['', 'ironman', 'hardcore_ironman', 'ultimate', 'deadman', 'seasonal', 'tournament', 'fresh_start'],
        default: '',
        description: 'Player type/game mode for all players'
      },
      gameMode: {
        type: 'string',
        enum: ['rs', 'osrs'],
        default: 'osrs',
        description: 'The game mode: "rs" for RuneScape 3, "osrs" for Old School RuneScape'
      }
    },
    required: ['playerNames']
  }
};

/**
 * Get player count information
 */
const getPlayerCount = {
  name: 'get-player-count',
  description: 'Get the current number of players online in RuneScape and Old School RuneScape',
  inputSchema: {
    type: 'object',
    properties: {}
  }
};

/**
 * Get total registered users
 */
const getRSUserTotal = {
  name: 'get-rsuser-total',
  description: 'Get the total number of RuneScape accounts ever created',
  inputSchema: {
    type: 'object',
    properties: {}
  }
};

// === SKILL AND ACTIVITY MAPPINGS ===

const SKILLS_RS3 = [
  'Overall', 'Attack', 'Defence', 'Strength', 'Constitution', 'Ranged', 'Prayer', 'Magic',
  'Cooking', 'Woodcutting', 'Fletching', 'Fishing', 'Firemaking', 'Crafting', 'Smithing',
  'Mining', 'Herblore', 'Agility', 'Thieving', 'Slayer', 'Farming', 'Runecrafting', 'Hunter',
  'Construction', 'Summoning', 'Dungeoneering', 'Divination', 'Invention', 'Archaeology', 'Necromancy'
];

const SKILLS_OSRS = [
  'Overall', 'Attack', 'Defence', 'Strength', 'Hitpoints', 'Ranged', 'Prayer', 'Magic',
  'Cooking', 'Woodcutting', 'Fletching', 'Fishing', 'Firemaking', 'Crafting', 'Smithing',
  'Mining', 'Herblore', 'Agility', 'Thieving', 'Slayer', 'Farming', 'Runecrafting', 'Hunter',
  'Construction'
];

const ACTIVITIES_OSRS = [
  'League Points', 'Deadman Points', 'Bounty Hunter - Hunter', 'Bounty Hunter - Rogue',
  'Bounty Hunter (Legacy) - Hunter', 'Bounty Hunter (Legacy) - Rogue', 'Clue Scrolls (all)',
  'Clue Scrolls (beginner)', 'Clue Scrolls (easy)', 'Clue Scrolls (medium)', 'Clue Scrolls (hard)',
  'Clue Scrolls (elite)', 'Clue Scrolls (master)', 'LMS - Rank', 'PvP Arena - Rank',
  'Soul Wars Zeal', 'Rifts closed', 'Colosseum Glory', 'Collections Logged',
  // Bosses
  'Abyssal Sire', 'Alchemical Hydra', 'Amoxliatl', 'Araxxor', 'Artio', 'Barrows Chests',
  'Bryophyta', 'Callisto', 'Cal\'varion', 'Cerberus', 'Chambers of Xeric',
  'Chambers of Xeric: Challenge Mode', 'Chaos Elemental', 'Chaos Fanatic', 'Commander Zilyana',
  'Corporeal Beast', 'Crazy Archaeologist', 'Dagannoth Prime', 'Dagannoth Rex', 'Dagannoth Supreme',
  'Deranged Archaeologist', 'Doom of Mokhaiotl', 'Duke Sucellus', 'General Graardor', 'Giant Mole',
  'Grotesque Guardians', 'Hespori', 'Kalphite Queen', 'King Black Dragon', 'Kraken', 'Kree\'Arra',
  'K\'ril Tsutsaroth', 'Lunar Chests', 'Mimic', 'Nex', 'Nightmare', 'Phosani\'s Nightmare',
  'Obor', 'Phantom Muspah', 'Sarachnis', 'Scorpia', 'Scurrius', 'Skotizo', 'Sol Heredit',
  'Spindel', 'Tempoross', 'The Gauntlet', 'The Corrupted Gauntlet', 'The Hueycoatl',
  'The Leviathan', 'The Royal Titans', 'The Whisperer', 'Theatre of Blood',
  'Theatre of Blood: Hard Mode', 'Thermonuclear Smoke Devil', 'Tombs of Amascut',
  'Tombs of Amascut: Expert Mode', 'TzKal-Zuk', 'TzTok-Jad', 'Vardorvis', 'Venenatis',
  'Vet\'ion', 'Vorkath', 'Wintertodt', 'Yama', 'Zalcano', 'Zulrah'
];

// === TOOL IMPLEMENTATIONS ===

/**
 * Implementation for get-player-hiscore
 */
async function handleGetPlayerHiscore({ playerName, type = '', gameMode = 'osrs' }) {
  try {
    validateInput({ playerName, type, gameMode }, getPlayerHiscore.inputSchema);
    
    const hiscoreData = await apiClient.getPlayerHiscores(playerName, type, gameMode);
    
    if (!hiscoreData || hiscoreData.length === 0) {
      return formatError(`Player "${playerName}" not found or has no hiscore data`);
    }
    
    const skills = gameMode === 'osrs' ? SKILLS_OSRS : SKILLS_RS3;
    const activities = gameMode === 'osrs' ? ACTIVITIES_OSRS : [];
    
    const formattedData = {
      success: true,
      playerName,
      gameMode: gameMode.toUpperCase(),
      type: type || 'main',
      timestamp: new Date().toISOString(),
      skills: {},
      activities: {},
      summary: {}
    };
    
    // Parse skills
    for (let i = 0; i < skills.length && i < hiscoreData.length; i++) {
      const skillData = hiscoreData[i];
      const skillName = skills[i].toLowerCase().replace(/\s+/g, '_');
      
      formattedData.skills[skillName] = {
        name: skills[i],
        rank: skillData.rank,
        level: skillData.level,
        experience: skillData.experience
      };
    }
    
    // Parse activities (for OSRS)
    if (gameMode === 'osrs' && hiscoreData.length > skills.length) {
      const activityStartIndex = skills.length;
      
      for (let i = 0; i < activities.length && (activityStartIndex + i) < hiscoreData.length; i++) {
        const activityData = hiscoreData[activityStartIndex + i];
        const activityName = activities[i].toLowerCase().replace(/[^a-z0-9]/g, '_');
        
        formattedData.activities[activityName] = {
          name: activities[i],
          rank: activityData.rank,
          score: activityData.level || activityData.experience // Activities use different fields
        };
      }
    }
    
    // Generate summary
    const overallData = formattedData.skills.overall;
    if (overallData) {
      formattedData.summary = {
        totalLevel: overallData.level,
        totalExperience: overallData.experience,
        overallRank: overallData.rank,
        combatLevel: calculateCombatLevel(formattedData.skills, gameMode)
      };
    }
    
    return formattedData;
    
  } catch (error) {
    return formatError(`Failed to get player hiscores: ${error.message}`);
  }
}

/**
 * Implementation for get-top-rankings
 */
async function handleGetTopRankings({ name, size = 25, gameMode = 'osrs' }) {
  try {
    validateInput({ name, size, gameMode }, getTopRankings.inputSchema);
    
    const rankings = await apiClient.getTopRankings(name, size, gameMode);
    
    if (!rankings || rankings.length === 0) {
      return formatError(`No rankings found for "${name}"`);
    }
    
    return {
      success: true,
      skill: name,
      gameMode: gameMode.toUpperCase(),
      size,
      timestamp: new Date().toISOString(),
      rankings: rankings.map((player, index) => ({
        rank: index + 1,
        name: player.name,
        score: player.score,
        level: player.level || null
      }))
    };
    
  } catch (error) {
    return formatError(`Failed to get top rankings: ${error.message}`);
  }
}

/**
 * Implementation for compare-players
 */
async function handleComparePlayers({ playerNames, type = '', gameMode = 'osrs' }) {
  try {
    validateInput({ playerNames, type, gameMode }, comparePlayers.inputSchema);
    
    const comparisons = [];
    
    for (const playerName of playerNames) {
      try {
        const hiscoreData = await apiClient.getPlayerHiscores(playerName, type, gameMode);
        
        if (hiscoreData && hiscoreData.length > 0) {
          const skills = gameMode === 'osrs' ? SKILLS_OSRS : SKILLS_RS3;
          const playerStats = {};
          
          // Parse key skills for comparison
          for (let i = 0; i < Math.min(skills.length, hiscoreData.length); i++) {
            const skillData = hiscoreData[i];
            const skillName = skills[i].toLowerCase().replace(/\s+/g, '_');
            
            playerStats[skillName] = {
              level: skillData.level,
              experience: skillData.experience,
              rank: skillData.rank
            };
          }
          
          comparisons.push({
            name: playerName,
            stats: playerStats,
            summary: {
              totalLevel: playerStats.overall?.level || 0,
              totalExperience: playerStats.overall?.experience || 0,
              overallRank: playerStats.overall?.rank || null,
              combatLevel: calculateCombatLevel(playerStats, gameMode)
            }
          });
        } else {
          comparisons.push({
            name: playerName,
            error: 'Player not found or no data available'
          });
        }
      } catch (error) {
        comparisons.push({
          name: playerName,
          error: error.message
        });
      }
    }
    
    return {
      success: true,
      gameMode: gameMode.toUpperCase(),
      type: type || 'main',
      timestamp: new Date().toISOString(),
      players: comparisons,
      comparison: generatePlayerComparison(comparisons)
    };
    
  } catch (error) {
    return formatError(`Player comparison failed: ${error.message}`);
  }
}

/**
 * Implementation for get-player-count
 */
async function handleGetPlayerCount() {
  try {
    const playerCountData = await apiClient.getPlayerCount();
    
    // Parse the JSONP response
    const match = playerCountData.match(/iPlayerCount\s*=\s*(\d+)/);
    const playerCount = match ? parseInt(match[1]) : null;
    
    if (playerCount === null) {
      return formatError('Failed to parse player count data');
    }
    
    return {
      success: true,
      timestamp: new Date().toISOString(),
      playersOnline: playerCount,
      note: 'Combined count for RuneScape 3 and Old School RuneScape'
    };
    
  } catch (error) {
    return formatError(`Failed to get player count: ${error.message}`);
  }
}

/**
 * Implementation for get-rsuser-total
 */
async function handleGetRSUserTotal() {
  try {
    const userTotalData = await apiClient.getRSUserTotal();
    
    // Parse the response (should be a number)
    const totalUsers = parseInt(userTotalData.trim());
    
    if (isNaN(totalUsers)) {
      return formatError('Failed to parse user total data');
    }
    
    return {
      success: true,
      timestamp: new Date().toISOString(),
      totalAccounts: totalUsers,
      formattedTotal: formatNumber(totalUsers),
      note: 'Total RuneScape accounts ever created (includes FunOrb accounts)'
    };
    
  } catch (error) {
    return formatError(`Failed to get user total: ${error.message}`);
  }
}

// === HELPER FUNCTIONS ===

/**
 * Calculate combat level based on combat stats
 */
function calculateCombatLevel(skills, gameMode) {
  try {
    const attack = skills.attack?.level || 1;
    const defence = skills.defence?.level || 1;
    const strength = skills.strength?.level || 1;
    const hitpoints = skills.hitpoints?.level || skills.constitution?.level || 10;
    const ranged = skills.ranged?.level || 1;
    const magic = skills.magic?.level || 1;
    const prayer = skills.prayer?.level || 1;
    
    if (gameMode === 'osrs') {
      // OSRS combat level formula
      const base = 0.25 * (defence + hitpoints + Math.floor(prayer / 2));
      const melee = 0.325 * (attack + strength);
      const rangedLevel = 0.325 * Math.floor(ranged * 1.5);
      const magicLevel = 0.325 * Math.floor(magic * 1.5);
      
      return Math.floor(base + Math.max(melee, rangedLevel, magicLevel));
    } else {
      // RS3 combat level formula (simplified)
      const combatStats = [attack, defence, strength, hitpoints, ranged, magic];
      const total = combatStats.reduce((sum, stat) => sum + stat, 0);
      return Math.floor((total + prayer) / 7);
    }
  } catch (error) {
    return null;
  }
}

/**
 * Generate comparison summary between players
 */
function generatePlayerComparison(comparisons) {
  const validPlayers = comparisons.filter(player => !player.error);
  
  if (validPlayers.length < 2) {
    return { message: 'Need at least 2 valid players to compare' };
  }
  
  const comparison = {
    highestTotalLevel: null,
    highestTotalExperience: null,
    bestOverallRank: null,
    highestCombatLevel: null
  };
  
  let maxTotalLevel = 0;
  let maxTotalExp = 0;
  let bestRank = Infinity;
  let maxCombatLevel = 0;
  
  for (const player of validPlayers) {
    const summary = player.summary;
    
    if (summary.totalLevel > maxTotalLevel) {
      maxTotalLevel = summary.totalLevel;
      comparison.highestTotalLevel = player.name;
    }
    
    if (summary.totalExperience > maxTotalExp) {
      maxTotalExp = summary.totalExperience;
      comparison.highestTotalExperience = player.name;
    }
    
    if (summary.overallRank && summary.overallRank < bestRank) {
      bestRank = summary.overallRank;
      comparison.bestOverallRank = player.name;
    }
    
    if (summary.combatLevel && summary.combatLevel > maxCombatLevel) {
      maxCombatLevel = summary.combatLevel;
      comparison.highestCombatLevel = player.name;
    }
  }
  
  return comparison;
}

/**
 * Format large numbers with commas
 */
function formatNumber(num) {
  return num.toLocaleString();
}

// Export all tools
module.exports = {
  tools: [
    getPlayerHiscore,
    getTopRankings,
    comparePlayers,
    getPlayerCount,
    getRSUserTotal
  ],
  handlers: {
    'get-player-hiscore': handleGetPlayerHiscore,
    'get-top-rankings': handleGetTopRankings,
    'compare-players': handleComparePlayers,
    'get-player-count': handleGetPlayerCount,
    'get-rsuser-total': handleGetRSUserTotal
  }
};