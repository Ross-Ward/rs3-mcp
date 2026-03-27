/**
 * RuneScape Game Constants
 * Centralized constants for both OSRS and RS3
 */

// Game modes
export const GAME_MODES = {
  OSRS: 'osrs',
  RS3: 'rs'
};

// API Base URLs
export const API_BASES = {
  RUNESCAPE: 'https://secure.runescape.com',
  WIKI: 'https://chisel.weirdgloop.org/gazproj/gazbot',
  ACCOUNT_CREATION: 'https://secure.runescape.com'
};

// API Endpoints
export const API_ENDPOINTS = {
  ITEM_DETAIL: {
    osrs: '/api/catalogue/detail.json',
    rs: '/_rs/api/catalogue/detail.json'
  },
  ITEM_GRAPH: {
    osrs: '/api/graph',
    rs: '/_rs/api/graph'
  },
  HISCORES: {
    osrs: '/index_lite.json',
    rs: '/index_lite.json'
  },
  RANKINGS: {
    osrs: '/ranking.json',
    rs: '/ranking.json'
  },
  ITEMS_DUMP: {
    osrs: 'os_dump.json',
    rs: 'rs_dump.json'
  }
};

// Cache TTL (Time To Live) in seconds
export const CACHE_TTL = {
  ITEM_PRICES: 300,      // 5 minutes - prices change frequently
  PLAYER_STATS: 900,     // 15 minutes - stats update less frequently
  STATIC_DATA: 86400,    // 24 hours - categories, constants
  BULK_OPERATIONS: 600   // 10 minutes - bulk data
};

// Rate limiting
export const RATE_LIMITS = {
  REQUESTS_PER_MINUTE: 60,
  BURST_LIMIT: 10,
  COOLDOWN_MS: 1000
};

// Error types
export const ERROR_TYPES = {
  API: 'api',
  DATA: 'data', 
  USER: 'user',
  SYSTEM: 'system'
};

// Response formats
export const RESPONSE_FORMATS = {
  JSON: 'json',
  TEXT: 'text',
  TABLE: 'table'
};

// Hiscore types for OSRS
export const HISCORE_TYPES = {
  NORMAL: '',
  IRONMAN: 'ironman',
  HARDCORE_IRONMAN: 'hardcore_ironman',
  ULTIMATE_IRONMAN: 'ultimate',
  DEADMAN: 'deadman',
  SEASONAL: 'seasonal',
  TOURNAMENT: 'tournament',
  FRESH_START: 'fresh_start'
};

// Skill indices for hiscores API
export const SKILL_INDICES = {
  overall: 0, attack: 1, defence: 2, strength: 3, hitpoints: 4, ranged: 5,
  prayer: 6, magic: 7, cooking: 8, woodcutting: 9, fletching: 10, fishing: 11,
  firemaking: 12, crafting: 13, smithing: 14, mining: 15, herblore: 16,
  agility: 17, thieving: 18, slayer: 19, farming: 20, runecrafting: 21,
  hunter: 22, construction: 23
};

// Activity indices for hiscores API (OSRS)
export const ACTIVITY_INDICES = {
  'league points': 0, 'deadman points': 1, 'bounty hunter - hunter': 2,
  'bounty hunter - rogue': 3, 'clue scrolls (all)': 6, 'clue scrolls (beginner)': 7,
  'clue scrolls (easy)': 8, 'clue scrolls (medium)': 9, 'clue scrolls (hard)': 10,
  'clue scrolls (elite)': 11, 'clue scrolls (master)': 12, 'lms - rank': 13,
  'soul wars zeal': 15, 'abyssal sire': 19, 'alchemical hydra': 20,
  'barrows chests': 24, 'bryophyta': 25, 'callisto': 26, 'cerberus': 28,
  'chambers of xeric': 29, 'chaos elemental': 31, 'chaos fanatic': 32,
  'commander zilyana': 33, 'corporeal beast': 34, 'crazy archaeologist': 35,
  'dagannoth prime': 36, 'dagannoth rex': 37, 'dagannoth supreme': 38,
  'general graardor': 41, 'giant mole': 42, 'grotesque guardians': 43,
  'hespori': 44, 'kalphite queen': 45, 'king black dragon': 46, 'kraken': 47,
  "kree'arra": 48, "k'ril tsutsaroth": 49, 'nex': 52, 'nightmare': 53,
  'obor': 55, 'sarachnis': 58, 'scorpia': 59, 'skotizo': 61, 'tempoross': 64,
  'the gauntlet': 65, 'the corrupted gauntlet': 66, 'theatre of blood': 70,
  'thermonuclear smoke devil': 72, 'tombs of amascut': 73, 'tzkal-zuk': 75,
  'tztok-jad': 76, 'venenatis': 78, "vet'ion": 79, 'vorkath': 80,
  'wintertodt': 81, 'zalcano': 82, 'zulrah': 83
};

// Performance thresholds
export const PERFORMANCE_THRESHOLDS = {
  RESPONSE_TIME_MS: {
    FAST: 100,
    ACCEPTABLE: 500,
    SLOW: 1500
  },
  CACHE_HIT_RATE: {
    EXCELLENT: 0.9,
    GOOD: 0.7,
    POOR: 0.5
  },
  ERROR_RATE: {
    ACCEPTABLE: 0.05,
    WARNING: 0.1,
    CRITICAL: 0.2
  }
};

// Default values
export const DEFAULTS = {
  GAME_MODE: GAME_MODES.OSRS,
  RANKING_SIZE: 25,
  MAX_BULK_ITEMS: 50,
  TIMEOUT_MS: 10000,
  RETRY_ATTEMPTS: 3
};

/**
 * Get API URL for a specific service
 * @param {string} service - Service name (itemdb, hiscore, etc.)
 * @param {string} endpoint - Endpoint path
 * @param {string} gameMode - Game mode
 * @returns {string} Complete API URL
 */
export function getApiUrl(service, endpoint, gameMode = GAME_MODES.OSRS) {
  const base = API_BASES.RUNESCAPE;
  const modePrefix = gameMode === GAME_MODES.OSRS ? `m=${service}_oldschool` : `m=${service}`;
  return `${base}/${modePrefix}${endpoint}`;
}

/**
 * Get items dump URL
 * @param {string} gameMode - Game mode
 * @returns {string} Items dump URL
 */
export function getItemsDumpUrl(gameMode = GAME_MODES.OSRS) {
  const filename = API_ENDPOINTS.ITEMS_DUMP[gameMode];
  return `${API_BASES.WIKI}/${filename}`;
}

/**
 * Validate game mode
 * @param {string} gameMode - Game mode to validate
 * @returns {boolean} Is valid
 */
export function isValidGameMode(gameMode) {
  return Object.values(GAME_MODES).includes(gameMode);
}

/**
 * Normalize game mode
 * @param {string} gameMode - Game mode to normalize
 * @returns {string} Normalized game mode
 */
export function normalizeGameMode(gameMode) {
  if (!gameMode) return GAME_MODES.OSRS;
  const normalized = gameMode.toLowerCase();
  return normalized === 'rs' || normalized === 'rs3' ? GAME_MODES.RS3 : GAME_MODES.OSRS;
}