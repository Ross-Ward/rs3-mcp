/**
 * Clan Tools
 * 
 * Production-ready tools for RuneScape's Clan API.
 * Provides clan rankings, member information, and clan statistics.
 * 
 * Based on official API documentation:
 * @see https://runescape.wiki/w/Application_programming_interface#Clans
 */

import { apiClient } from '../utils/index.js';
import { validateInput } from '../utils/validators.js';
import { formatError } from '../utils/formatters.js';

/**
 * Get top clan rankings
 */
const getTopClans = {
  name: 'get-top-clans',
  description: 'Get the top-ranked clans by total experience',
  inputSchema: {
    type: 'object',
    properties: {
      limit: {
        type: 'number',
        default: 10,
        minimum: 1,
        maximum: 50,
        description: 'Number of top clans to return (1-50)'
      }
    }
  }
};

/**
 * Get clan member information
 */
const getClanMembers = {
  name: 'get-clan-members',
  description: 'Get detailed information about clan members including ranks and stats',
  inputSchema: {
    type: 'object',
    properties: {
      clanName: {
        type: 'string',
        description: 'The name of the clan to get members for'
      }
    },
    required: ['clanName']
  }
};

/**
 * Get clan statistics and information
 */
const getClanInfo = {
  name: 'get-clan-info',
  description: 'Get comprehensive clan information including member count, total XP, and ranking',
  inputSchema: {
    type: 'object',
    properties: {
      clanName: {
        type: 'string',
        description: 'The name of the clan to get information for'
      }
    },
    required: ['clanName']
  }
};

/**
 * Compare multiple clans
 */
const compareClans = {
  name: 'compare-clans',
  description: 'Compare statistics between multiple clans',
  inputSchema: {
    type: 'object',
    properties: {
      clanNames: {
        type: 'array',
        items: { type: 'string' },
        minItems: 2,
        maxItems: 5,
        description: 'Array of clan names to compare (2-5 clans)'
      }
    },
    required: ['clanNames']
  }
};

// === CLAN RANK MAPPINGS ===
const CLAN_RANKS = {
  0: 'Recruit',
  1: 'Corporal',
  2: 'Sergeant',
  3: 'Lieutenant',
  4: 'Captain',
  5: 'General',
  6: 'Admin',
  7: 'Organiser',
  8: 'Coordinator',
  9: 'Overseer',
  10: 'Deputy Owner',
  11: 'Owner'
};

// === TOOL IMPLEMENTATIONS ===

/**
 * Implementation for get-top-clans
 */
async function handleGetTopClans({ limit = 10 }) {
  try {
    validateInput({ limit }, getTopClans.inputSchema);
    
    const clanUrl = 'http://services.runescape.com/m=clan-hiscores/clanRanking.json';
    const cacheKey = `top_clans:${limit}`;
    
    const clanData = await apiClient.get(clanUrl, cacheKey, 600000, 'json'); // 10 minutes cache
    
    if (!clanData || !Array.isArray(clanData)) {
      return formatError('Failed to retrieve clan rankings');
    }
    
    // Take only the requested number of clans
    const topClans = clanData.slice(0, limit);
    
    return {
      success: true,
      timestamp: new Date().toISOString(),
      totalClans: topClans.length,
      clans: topClans.map(clan => ({
        rank: clan.rank || 0,
        name: clan.clan_name || clan.clanName || 'Unknown',
        memberCount: clan.clan_mates || clan.clanMates || 0,
        totalExperience: clan.xp_total || clan.xpTotal || 0,
        formattedXP: formatExperience(clan.xp_total || clan.xpTotal || 0)
      }))
    };
    
  } catch (error) {
    return formatError(`Failed to get top clans: ${error.message}`);
  }
}

/**
 * Implementation for get-clan-members
 */
async function handleGetClanMembers({ clanName }) {
  try {
    validateInput({ clanName }, getClanMembers.inputSchema);
    
    const membersUrl = `http://services.runescape.com/m=clan-hiscores/members_lite.ws?clanName=${encodeURIComponent(clanName)}`;
    const cacheKey = `clan_members:${clanName}`;
    
    const membersData = await apiClient.get(membersUrl, cacheKey, 300000, 'csv'); // 5 minutes cache
    
    if (!membersData || typeof membersData !== 'string') {
      return formatError(`Clan "${clanName}" not found or has no members data`);
    }
    
    // Parse CSV data
    const lines = membersData.trim().split('\n');
    const members = [];
    
    for (const line of lines) {
      if (line.trim()) {
        const parts = line.split(',');
        if (parts.length >= 4) {
          members.push({
            name: parts[0]?.trim() || 'Unknown',
            rank: parts[1]?.trim() || 'Recruit',
            totalExperience: parseInt(parts[2]?.trim()) || 0,
            totalKills: parseInt(parts[3]?.trim()) || 0,
            formattedXP: formatExperience(parseInt(parts[2]?.trim()) || 0)
          });
        }
      }
    }
    
    // Calculate clan statistics
    const stats = {
      totalMembers: members.length,
      totalExperience: members.reduce((sum, member) => sum + member.totalExperience, 0),
      totalKills: members.reduce((sum, member) => sum + member.totalKills, 0),
      averageExperience: members.length > 0 ? Math.floor(members.reduce((sum, member) => sum + member.totalExperience, 0) / members.length) : 0
    };
    
    // Group by rank
    const membersByRank = {};
    members.forEach(member => {
      if (!membersByRank[member.rank]) {
        membersByRank[member.rank] = [];
      }
      membersByRank[member.rank].push(member);
    });
    
    return {
      success: true,
      clanName,
      timestamp: new Date().toISOString(),
      statistics: {
        ...stats,
        formattedTotalXP: formatExperience(stats.totalExperience),
        formattedAverageXP: formatExperience(stats.averageExperience)
      },
      members: members.slice(0, 100), // Limit to first 100 members for response size
      membersByRank,
      rankDistribution: Object.keys(membersByRank).map(rank => ({
        rank,
        count: membersByRank[rank].length
      }))
    };
    
  } catch (error) {
    return formatError(`Failed to get clan members: ${error.message}`);
  }
}

/**
 * Implementation for get-clan-info
 */
async function handleGetClanInfo({ clanName }) {
  try {
    validateInput({ clanName }, getClanInfo.inputSchema);
    
    // Get both clan ranking and member data
    const [membersResult, topClansResult] = await Promise.allSettled([
      handleGetClanMembers({ clanName }),
      handleGetTopClans({ limit: 100 })
    ]);
    
    let clanInfo = {
      success: true,
      clanName,
      timestamp: new Date().toISOString(),
      found: false
    };
    
    // Extract member information
    if (membersResult.status === 'fulfilled' && membersResult.value.success) {
      const memberData = membersResult.value;
      clanInfo = {
        ...clanInfo,
        found: true,
        statistics: memberData.statistics,
        memberCount: memberData.statistics.totalMembers,
        totalExperience: memberData.statistics.totalExperience,
        averageExperience: memberData.statistics.averageExperience,
        totalKills: memberData.statistics.totalKills,
        rankDistribution: memberData.rankDistribution
      };
    }
    
    // Find clan ranking
    if (topClansResult.status === 'fulfilled' && topClansResult.value.success) {
      const topClans = topClansResult.value.clans;
      const clanRanking = topClans.find(clan => 
        clan.name.toLowerCase() === clanName.toLowerCase()
      );
      
      if (clanRanking) {
        clanInfo.ranking = {
          rank: clanRanking.rank,
          totalExperience: clanRanking.totalExperience,
          memberCount: clanRanking.memberCount
        };
      }
    }
    
    if (!clanInfo.found) {
      return formatError(`Clan "${clanName}" not found`);
    }
    
    return clanInfo;
    
  } catch (error) {
    return formatError(`Failed to get clan info: ${error.message}`);
  }
}

/**
 * Implementation for compare-clans
 */
async function handleCompareClans({ clanNames }) {
  try {
    validateInput({ clanNames }, compareClans.inputSchema);
    
    const comparisons = [];
    
    for (const clanName of clanNames) {
      try {
        const clanInfo = await handleGetClanInfo({ clanName });
        
        if (clanInfo.success && clanInfo.found) {
          comparisons.push({
            name: clanName,
            memberCount: clanInfo.memberCount || 0,
            totalExperience: clanInfo.totalExperience || 0,
            averageExperience: clanInfo.averageExperience || 0,
            totalKills: clanInfo.totalKills || 0,
            rank: clanInfo.ranking?.rank || null,
            formattedTotalXP: formatExperience(clanInfo.totalExperience || 0),
            formattedAverageXP: formatExperience(clanInfo.averageExperience || 0)
          });
        } else {
          comparisons.push({
            name: clanName,
            error: 'Clan not found or no data available'
          });
        }
      } catch (error) {
        comparisons.push({
          name: clanName,
          error: error.message
        });
      }
    }
    
    // Generate comparison summary
    const validClans = comparisons.filter(clan => !clan.error);
    let summary = { message: 'No valid clans to compare' };
    
    if (validClans.length >= 2) {
      const experiences = validClans.map(clan => clan.totalExperience);
      const memberCounts = validClans.map(clan => clan.memberCount);
      
      summary = {
        highestTotalXP: validClans.find(clan => clan.totalExperience === Math.max(...experiences))?.name,
        mostMembers: validClans.find(clan => clan.memberCount === Math.max(...memberCounts))?.name,
        highestAverageXP: validClans.find(clan => clan.averageExperience === Math.max(...validClans.map(c => c.averageExperience)))?.name,
        bestRank: validClans.filter(clan => clan.rank).sort((a, b) => a.rank - b.rank)[0]?.name || null,
        validClans: validClans.length,
        totalClans: comparisons.length
      };
    }
    
    return {
      success: true,
      timestamp: new Date().toISOString(),
      clans: comparisons,
      comparison: summary
    };
    
  } catch (error) {
    return formatError(`Clan comparison failed: ${error.message}`);
  }
}

// === HELPER FUNCTIONS ===

/**
 * Format experience numbers with appropriate suffixes
 */
function formatExperience(xp) {
  if (xp >= 1000000000) return `${(xp / 1000000000).toFixed(1)}B`;
  if (xp >= 1000000) return `${(xp / 1000000).toFixed(1)}M`;
  if (xp >= 1000) return `${(xp / 1000).toFixed(1)}K`;
  return xp.toString();
}

// Export all tools
export const tools = [
  getTopClans,
  getClanMembers,
  getClanInfo,
  compareClans
];

export const handlers = {
  'get-top-clans': handleGetTopClans,
  'get-clan-members': handleGetClanMembers,
  'get-clan-info': handleGetClanInfo,
  'compare-clans': handleCompareClans
};