/**
 * Runemetrics Tools
 * 
 * Production-ready tools for RuneScape's Runemetrics API.
 * Provides detailed player analytics, quest tracking, and activity monitoring.
 * 
 * Based on official API documentation:
 * @see https://runescape.wiki/w/Application_programming_interface#Runemetrics
 */

import { apiClient } from '../utils/index.js';
import { validateInput } from '../utils/validators.js';
import { formatError } from '../utils/formatters.js';

/**
 * Get comprehensive player profile from Runemetrics
 */
const getPlayerProfile = {
  name: 'get-player-profile',
  description: 'Get comprehensive player profile including stats, activities, and quest progress from Runemetrics',
  inputSchema: {
    type: 'object',
    properties: {
      playerName: {
        type: 'string',
        description: 'The name of the player to get profile for'
      },
      activities: {
        type: 'number',
        default: 20,
        minimum: 1,
        maximum: 50,
        description: 'Number of recent activities to include (1-50)'
      }
    },
    required: ['playerName']
  }
};

/**
 * Get player's monthly XP gains
 */
const getMonthlyXP = {
  name: 'get-monthly-xp',
  description: 'Get monthly experience gains for a specific skill over the last 12 months',
  inputSchema: {
    type: 'object',
    properties: {
      playerName: {
        type: 'string',
        description: 'The name of the player'
      },
      skillId: {
        type: 'number',
        description: 'Skill ID (0-28): 0=Attack, 1=Defence, 2=Strength, etc.',
        minimum: 0,
        maximum: 28
      }
    },
    required: ['playerName', 'skillId']
  }
};

/**
 * Get player's quest progress
 */
const getQuestProgress = {
  name: 'get-quest-progress',
  description: 'Get detailed quest completion status and progress for a player',
  inputSchema: {
    type: 'object',
    properties: {
      playerName: {
        type: 'string',
        description: 'The name of the player'
      }
    },
    required: ['playerName']
  }
};

/**
 * Get player activity feed
 */
const getPlayerActivities = {
  name: 'get-player-activities',
  description: 'Get recent player activities and achievements',
  inputSchema: {
    type: 'object',
    properties: {
      playerName: {
        type: 'string',
        description: 'The name of the player'
      },
      limit: {
        type: 'number',
        default: 20,
        minimum: 1,
        maximum: 50,
        description: 'Number of activities to return'
      }
    },
    required: ['playerName']
  }
};

// === SKILL ID MAPPING ===
const SKILL_NAMES = {
  0: 'Attack', 1: 'Defence', 2: 'Strength', 3: 'Constitution', 4: 'Ranged',
  5: 'Prayer', 6: 'Magic', 7: 'Cooking', 8: 'Woodcutting', 9: 'Fletching',
  10: 'Fishing', 11: 'Firemaking', 12: 'Crafting', 13: 'Smithing', 14: 'Mining',
  15: 'Herblore', 16: 'Agility', 17: 'Thieving', 18: 'Slayer', 19: 'Farming',
  20: 'Runecrafting', 21: 'Hunter', 22: 'Construction', 23: 'Summoning',
  24: 'Dungeoneering', 25: 'Divination', 26: 'Invention', 27: 'Archaeology', 28: 'Necromancy'
};

// === TOOL IMPLEMENTATIONS ===

/**
 * Implementation for get-player-profile
 */
async function handleGetPlayerProfile({ playerName, activities = 20 }) {
  try {
    validateInput({ playerName, activities }, getPlayerProfile.inputSchema);
    
    const profileUrl = `https://apps.runescape.com/runemetrics/profile/profile?user=${encodeURIComponent(playerName)}&activities=${activities}`;
    const cacheKey = `runemetrics_profile:${playerName}:${activities}`;
    
    const profileData = await apiClient.get(profileUrl, cacheKey, 300000, 'json'); // 5 minutes cache
    
    if (!profileData || profileData.error) {
      return formatError(`Player "${playerName}" not found or profile is private`);
    }
    
    // Format the response
    const formattedProfile = {
      success: true,
      playerName: profileData.name || playerName,
      timestamp: new Date().toISOString(),
      profile: {
        totalLevel: profileData.totalskill || 0,
        totalExperience: profileData.totalxp || 0,
        combatLevel: profileData.combatlevel || 0,
        overallRank: profileData.rank || null,
        loggedIn: profileData.loggedIn === 'true'
      },
      combat: {
        magic: profileData.magic || 0,
        melee: profileData.melee || 0,
        ranged: profileData.ranged || 0
      },
      quests: {
        started: profileData.questsstarted || 0,
        completed: profileData.questscomplete || 0,
        notStarted: profileData.questsnotstarted || 0,
        questPoints: profileData.questscomplete || 0
      },
      skills: [],
      activities: []
    };
    
    // Parse skill data
    if (profileData.skillvalues && Array.isArray(profileData.skillvalues)) {
      formattedProfile.skills = profileData.skillvalues.map((skill, index) => ({
        id: skill.id || index,
        name: SKILL_NAMES[skill.id || index] || `Skill ${index}`,
        level: skill.level || 1,
        experience: skill.xp || 0,
        rank: skill.rank || null
      }));
    }
    
    // Parse activity data
    if (profileData.activities && Array.isArray(profileData.activities)) {
      formattedProfile.activities = profileData.activities.map(activity => ({
        date: activity.date || null,
        details: activity.details || '',
        text: activity.text || ''
      }));
    }
    
    return formattedProfile;
    
  } catch (error) {
    return formatError(`Failed to get player profile: ${error.message}`);
  }
}

/**
 * Implementation for get-monthly-xp
 */
async function handleGetMonthlyXP({ playerName, skillId }) {
  try {
    validateInput({ playerName, skillId }, getMonthlyXP.inputSchema);
    
    const xpUrl = `https://apps.runescape.com/runemetrics/xp-monthly?searchName=${encodeURIComponent(playerName)}&skillid=${skillId}`;
    const cacheKey = `runemetrics_xp:${playerName}:${skillId}`;
    
    const xpData = await apiClient.get(xpUrl, cacheKey, 600000, 'json'); // 10 minutes cache
    
    if (!xpData || xpData.error) {
      return formatError(`XP data not found for player "${playerName}" or profile is private`);
    }
    
    const monthlyData = xpData.monthlyXpGain || xpData;
    
    return {
      success: true,
      playerName,
      skill: {
        id: skillId,
        name: SKILL_NAMES[skillId] || `Skill ${skillId}`
      },
      timestamp: new Date().toISOString(),
      xpGains: {
        totalXp: monthlyData.totalXp || 0,
        totalGain: monthlyData.totalGain || 0,
        averageXpGain: monthlyData.averageXpGain || 0,
        monthlyData: monthlyData.monthData || []
      },
      loggedIn: xpData.loggedIn === 'true'
    };
    
  } catch (error) {
    return formatError(`Failed to get monthly XP: ${error.message}`);
  }
}

/**
 * Implementation for get-quest-progress
 */
async function handleGetQuestProgress({ playerName }) {
  try {
    validateInput({ playerName }, getQuestProgress.inputSchema);
    
    const questUrl = `https://apps.runescape.com/runemetrics/quests?user=${encodeURIComponent(playerName)}`;
    const cacheKey = `runemetrics_quests:${playerName}`;
    
    const questData = await apiClient.get(questUrl, cacheKey, 600000, 'json'); // 10 minutes cache
    
    if (!questData || questData.error || !Array.isArray(questData)) {
      return formatError(`Quest data not found for player "${playerName}" or profile is private`);
    }
    
    // Analyze quest data
    const questStats = {
      total: questData.length,
      completed: 0,
      started: 0,
      notStarted: 0,
      questPoints: 0
    };
    
    const questsByDifficulty = {
      novice: [],
      intermediate: [],
      experienced: [],
      master: [],
      grandmaster: []
    };
    
    const questsByStatus = {
      completed: [],
      started: [],
      notStarted: []
    };
    
    questData.forEach(quest => {
      // Count by status
      switch (quest.status) {
        case 'COMPLETED':
          questStats.completed++;
          questStats.questPoints += quest.questPoints || 0;
          questsByStatus.completed.push(quest);
          break;
        case 'STARTED':
          questStats.started++;
          questsByStatus.started.push(quest);
          break;
        default:
          questStats.notStarted++;
          questsByStatus.notStarted.push(quest);
      }
      
      // Group by difficulty
      const difficulty = getDifficultyName(quest.difficulty);
      if (questsByDifficulty[difficulty]) {
        questsByDifficulty[difficulty].push({
          title: quest.title,
          status: quest.status,
          questPoints: quest.questPoints || 0,
          members: quest.members || false,
          eligible: quest.userEligible || false
        });
      }
    });
    
    return {
      success: true,
      playerName,
      timestamp: new Date().toISOString(),
      summary: questStats,
      questsByStatus,
      questsByDifficulty,
      completionRate: ((questStats.completed / questStats.total) * 100).toFixed(1) + '%'
    };
    
  } catch (error) {
    return formatError(`Failed to get quest progress: ${error.message}`);
  }
}

/**
 * Implementation for get-player-activities
 */
async function handleGetPlayerActivities({ playerName, limit = 20 }) {
  try {
    validateInput({ playerName, limit }, getPlayerActivities.inputSchema);
    
    const profileUrl = `https://apps.runescape.com/runemetrics/profile/profile?user=${encodeURIComponent(playerName)}&activities=${limit}`;
    const cacheKey = `runemetrics_activities:${playerName}:${limit}`;
    
    const profileData = await apiClient.get(profileUrl, cacheKey, 180000, 'json'); // 3 minutes cache
    
    if (!profileData || profileData.error) {
      return formatError(`Activities not found for player "${playerName}" or profile is private`);
    }
    
    const activities = profileData.activities || [];
    
    return {
      success: true,
      playerName: profileData.name || playerName,
      timestamp: new Date().toISOString(),
      totalActivities: activities.length,
      activities: activities.map((activity, index) => ({
        id: index + 1,
        date: activity.date || null,
        text: activity.text || '',
        details: activity.details || '',
        timestamp: activity.date ? new Date(activity.date).toISOString() : null
      })),
      playerStatus: {
        loggedIn: profileData.loggedIn === 'true',
        totalLevel: profileData.totalskill || 0,
        combatLevel: profileData.combatlevel || 0
      }
    };
    
  } catch (error) {
    return formatError(`Failed to get player activities: ${error.message}`);
  }
}

// === HELPER FUNCTIONS ===

/**
 * Get difficulty name from difficulty number
 */
function getDifficultyName(difficulty) {
  const difficultyMap = {
    0: 'novice',
    1: 'intermediate', 
    2: 'experienced',
    3: 'master',
    4: 'grandmaster'
  };
  return difficultyMap[difficulty] || 'novice';
}

// Export all tools
export const tools = [
  getPlayerProfile,
  getMonthlyXP,
  getQuestProgress,
  getPlayerActivities
];

export const handlers = {
  'get-player-profile': handleGetPlayerProfile,
  'get-monthly-xp': handleGetMonthlyXP,
  'get-quest-progress': handleGetQuestProgress,
  'get-player-activities': handleGetPlayerActivities
};