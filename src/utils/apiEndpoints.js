/**
 * RuneScape API Endpoints Configuration
 * 
 * Centralized configuration for all RuneScape API endpoints based on official documentation.
 * Supports both RuneScape 3 and Old School RuneScape APIs.
 * 
 * @see https://runescape.wiki/w/Application_programming_interface
 */

const BASE_URLS = {
  SECURE: 'https://secure.runescape.com',
  SERVICES: 'https://services.runescape.com',
  APPS: 'https://apps.runescape.com',
  CONTENT: 'http://content.runescape.com',
  MAIN: 'http://www.runescape.com'
};

/**
 * Grand Exchange Database API Endpoints
 */
const GRAND_EXCHANGE = {
  // Configuration and info
  INFO: `${BASE_URLS.SECURE}/m=itemdb_rs/api/info.json`,
  
  // Catalogue endpoints
  CATEGORY: `${BASE_URLS.SERVICES}/m=itemdb_rs/api/catalogue/category.json`,
  ITEMS: `${BASE_URLS.SERVICES}/m=itemdb_rs/api/catalogue/items.json`,
  DETAIL: `${BASE_URLS.SERVICES}/m=itemdb_rs/api/catalogue/detail.json`,
  
  // Price history
  GRAPH: `${BASE_URLS.SERVICES}/m=itemdb_rs/api/graph`,
  
  // Images
  ITEM_ICON: `${BASE_URLS.SERVICES}/m=itemdb_rs/obj_sprite.gif`,
  ITEM_DETAIL: `${BASE_URLS.SERVICES}/m=itemdb_rs/obj_big.gif`,
  
  // Old School variants
  OSRS: {
    CATEGORY: `${BASE_URLS.SERVICES}/m=itemdb_oldschool/api/catalogue/category.json`,
    ITEMS: `${BASE_URLS.SERVICES}/m=itemdb_oldschool/api/catalogue/items.json`,
    DETAIL: `${BASE_URLS.SERVICES}/m=itemdb_oldschool/api/catalogue/detail.json`,
    GRAPH: `${BASE_URLS.SERVICES}/m=itemdb_oldschool/api/graph`
  }
};

/**
 * Hiscores API Endpoints
 */
const HISCORES = {
  // Main RuneScape hiscores
  RANKING: `${BASE_URLS.SECURE}/m=hiscore/ranking.json`,
  LITE: `${BASE_URLS.SECURE}/m=hiscore/index_lite.ws`,
  USER_RANKING: `${BASE_URLS.SECURE}/c=0/m=hiscore/userRanking.json`,
  
  // Ironman variants
  IRONMAN: `${BASE_URLS.SECURE}/m=hiscore_ironman/index_lite.ws`,
  HARDCORE_IRONMAN: `${BASE_URLS.SECURE}/m=hiscore_hardcore_ironman/index_lite.ws`,
  
  // Old School variants
  OSRS: {
    LITE: `${BASE_URLS.SECURE}/m=hiscore_oldschool/index_lite.ws`,
    JSON: `${BASE_URLS.SECURE}/m=hiscore_oldschool/index_lite.json`,
    IRONMAN: `${BASE_URLS.SECURE}/m=hiscore_oldschool_ironman/index_lite.ws`,
    HARDCORE: `${BASE_URLS.SECURE}/m=hiscore_oldschool_hardcore_ironman/index_lite.ws`,
    ULTIMATE: `${BASE_URLS.SECURE}/m=hiscore_oldschool_ultimate/index_lite.ws`,
    DEADMAN: `${BASE_URLS.SECURE}/m=hiscore_oldschool_deadman/index_lite.ws`,
    SEASONAL: `${BASE_URLS.SECURE}/m=hiscore_oldschool_seasonal/index_lite.ws`,
    TOURNAMENT: `${BASE_URLS.SECURE}/m=hiscore_oldschool_tournament/index_lite.ws`,
    FRESH_START: `${BASE_URLS.SECURE}/m=hiscore_oldschool_fresh_start/index_lite.ws`
  }
};

/**
 * Runemetrics API Endpoints
 */
const RUNEMETRICS = {
  PROFILE: `${BASE_URLS.APPS}/runemetrics/profile/profile`,
  XP_MONTHLY: `${BASE_URLS.APPS}/runemetrics/xp-monthly`,
  QUESTS: `${BASE_URLS.APPS}/runemetrics/quests`
};

/**
 * Clan API Endpoints
 */
const CLANS = {
  RANKING: `${BASE_URLS.SERVICES}/m=clan-hiscores/clanRanking.json`,
  USER_RANKING: `${BASE_URLS.SERVICES}/c=0/m=clan-hiscores/userClanRanking.json`,
  MEMBERS_LITE: `${BASE_URLS.SERVICES}/m=clan-hiscores/members_lite.ws`
};

/**
 * Seasonal/Temporary Hiscores
 */
const SEASONAL = {
  GET_RANKINGS: `${BASE_URLS.SERVICES}/m=temp-hiscores/getRankings.json`,
  GET_DETAILS: `${BASE_URLS.SERVICES}/m=temp-hiscores/getHiscoreDetails.json`
};

/**
 * Boss Hiscores
 */
const BOSSES = {
  GROUPS: `${BASE_URLS.SECURE}/m=group_hiscores/v1/groups`
};

/**
 * Group Ironman
 */
const GROUP_IRONMAN = {
  SCORES: `${BASE_URLS.SECURE}/m=runescape_gim_hiscores/v1/groupScores`
};

/**
 * Website Data
 */
const WEBSITE_DATA = {
  PLAYER_DETAILS: `${BASE_URLS.SECURE}/m=website-data/playerDetails.ws`,
  PLAYER_FRIENDS: `${BASE_URLS.SERVICES}/c=0/m=website-data/playerFriendsDetails.json`,
  AVATAR_DETAILS: `${BASE_URLS.SERVICES}/m=adventurers-log/avatardetails.json`,
  AVATAR_IMAGE: `${BASE_URLS.SECURE}/m=avatar-rs`,
  APPEARANCE_DATA: `${BASE_URLS.SERVICES}/m=avatar-rs`
};

/**
 * Solomon's General Store
 */
const SOLOMONS = {
  CONFIG: `${BASE_URLS.SECURE}/m=mtxn_rs_shop/api/config`
};

/**
 * Other APIs
 */
const OTHER = {
  PLAYER_COUNT: `${BASE_URLS.MAIN}/player_count.js`,
  USER_TOTAL: `${BASE_URLS.SECURE}/m=account-creation-reports/rsusertotal.ws`,
  NXT_CHANGELOG: `${BASE_URLS.CONTENT}/downloads/changelog.json`,
  NXT_WINDOWS: `${BASE_URLS.CONTENT}/downloads-info/windows/RuneScape-Setup.exe.json`,
  NXT_OSX: `${BASE_URLS.CONTENT}/downloads-info/osx/RuneScape.dmg.json`
};

/**
 * Build URL with parameters
 * @param {string} baseUrl - Base URL
 * @param {Object} params - Query parameters
 * @returns {string} Complete URL with parameters
 */
function buildUrl(baseUrl, params = {}) {
  const url = new URL(baseUrl);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      url.searchParams.append(key, value);
    }
  });
  return url.toString();
}

/**
 * Get appropriate API endpoints based on game mode
 * @param {string} gameMode - 'rs' or 'osrs'
 * @returns {Object} Game-specific endpoints
 */
function getEndpointsForGameMode(gameMode = 'rs') {
  const isOSRS = gameMode.toLowerCase() === 'osrs';
  
  return {
    grandExchange: isOSRS ? GRAND_EXCHANGE.OSRS : GRAND_EXCHANGE,
    hiscores: isOSRS ? HISCORES.OSRS : HISCORES,
    runemetrics: isOSRS ? null : RUNEMETRICS, // Not available for OSRS
    clans: CLANS,
    seasonal: SEASONAL,
    bosses: BOSSES,
    groupIronman: GROUP_IRONMAN,
    websiteData: WEBSITE_DATA,
    solomons: isOSRS ? null : SOLOMONS, // Not available for OSRS
    other: OTHER
  };
}

module.exports = {
  BASE_URLS,
  GRAND_EXCHANGE,
  HISCORES,
  RUNEMETRICS,
  CLANS,
  SEASONAL,
  BOSSES,
  GROUP_IRONMAN,
  WEBSITE_DATA,
  SOLOMONS,
  OTHER,
  buildUrl,
  getEndpointsForGameMode
};