/**
 * RuneScape Skills Data and XP Calculations
 * Provides skill information, XP tables, and level calculations for both OSRS and RS3
 */

// XP table for levels 1-120 (same for both games, RS3 just goes higher)
const XP_TABLE = [
  0, 83, 174, 276, 388, 512, 650, 801, 969, 1154, 1358, 1584, 1833, 2107, 2411, 2746, 3115, 3523, 3973, 4470, 5018,
  5624, 6291, 7028, 7842, 8740, 9730, 10824, 12031, 13363, 14833, 16456, 18247, 20224, 22406, 24815, 27473, 30408,
  33648, 37224, 41171, 45529, 50339, 55649, 61512, 67983, 75127, 83014, 91721, 101333, 111945, 123660, 136594, 150872,
  166636, 184040, 203254, 224466, 247886, 273742, 302288, 333804, 368599, 407015, 449428, 496254, 547953, 605032,
  668051, 737627, 814445, 899257, 992895, 1096278, 1210421, 1336443, 1475581, 1629200, 1798808, 1986068, 2192818,
  2421087, 2673114, 2951373, 3258594, 3597792, 3972294, 4385776, 4842295, 5346332, 5902831, 6517253, 7195629, 7944614,
  8771558, 9684577, 10692629, 11805606, 13034431, 14391160, 15889109, 17542976, 19368992, 21385073, 23611006, 26068632,
  28782069, 31777943, 35085654, 38737661, 42769801, 47221641, 52136869, 57563718, 63555443, 70170840, 77474828, 85539082,
  94442737, 104273167
];

// OSRS Skills (levels 1-99)
const OSRS_SKILLS = {
  attack: { name: 'Attack', combat: true, members: false },
  defence: { name: 'Defence', combat: true, members: false },
  strength: { name: 'Strength', combat: true, members: false },
  hitpoints: { name: 'Hitpoints', combat: true, members: false },
  ranged: { name: 'Ranged', combat: true, members: false },
  prayer: { name: 'Prayer', combat: true, members: false },
  magic: { name: 'Magic', combat: true, members: false },
  cooking: { name: 'Cooking', combat: false, members: false },
  woodcutting: { name: 'Woodcutting', combat: false, members: false },
  fletching: { name: 'Fletching', combat: false, members: true },
  fishing: { name: 'Fishing', combat: false, members: false },
  firemaking: { name: 'Firemaking', combat: false, members: false },
  crafting: { name: 'Crafting', combat: false, members: false },
  smithing: { name: 'Smithing', combat: false, members: false },
  mining: { name: 'Mining', combat: false, members: false },
  herblore: { name: 'Herblore', combat: false, members: true },
  agility: { name: 'Agility', combat: false, members: true },
  thieving: { name: 'Thieving', combat: false, members: true },
  slayer: { name: 'Slayer', combat: false, members: true },
  farming: { name: 'Farming', combat: false, members: true },
  runecrafting: { name: 'Runecrafting', combat: false, members: false },
  hunter: { name: 'Hunter', combat: false, members: true },
  construction: { name: 'Construction', combat: false, members: true }
};

// RS3 Skills (levels 1-120, includes additional skills)
const RS3_SKILLS = {
  ...OSRS_SKILLS,
  summoning: { name: 'Summoning', combat: true, members: true },
  dungeoneering: { name: 'Dungeoneering', combat: false, members: true },
  divination: { name: 'Divination', combat: false, members: true },
  invention: { name: 'Invention', combat: false, members: true },
  archaeology: { name: 'Archaeology', combat: false, members: true },
  necromancy: { name: 'Necromancy', combat: true, members: true }
};

/**
 * Get XP required for a specific level
 * @param {number} level - Target level (1-120)
 * @returns {number} XP required
 */
export function getXPForLevel(level) {
  if (level < 1 || level > 120) return 0;
  return XP_TABLE[level - 1] || 0;
}

/**
 * Get level from XP amount
 * @param {number} xp - Experience points
 * @returns {number} Level achieved
 */
export function getLevelFromXP(xp) {
  if (xp < 0) return 1;
  
  for (let i = XP_TABLE.length - 1; i >= 0; i--) {
    if (xp >= XP_TABLE[i]) {
      return i + 1;
    }
  }
  return 1;
}

/**
 * Calculate XP needed between two levels
 * @param {number} currentLevel - Current level
 * @param {number} targetLevel - Target level
 * @returns {number} XP needed
 */
export function calculateXPNeeded(currentLevel, targetLevel) {
  if (currentLevel >= targetLevel) return 0;
  return getXPForLevel(targetLevel) - getXPForLevel(currentLevel);
}

/**
 * Calculate OSRS combat level
 * @param {Object} skills - Combat skill levels
 * @returns {number} Combat level
 */
export function calculateOSRSCombatLevel(skills) {
  const { attack = 1, defence = 1, strength = 1, hitpoints = 10, ranged = 1, prayer = 1, magic = 1 } = skills;
  
  const base = 0.25 * (defence + hitpoints + Math.floor(prayer / 2));
  const melee = 0.325 * (attack + strength);
  const rangedCombat = 0.325 * Math.floor(ranged * 1.5);
  const magicCombat = 0.325 * Math.floor(magic * 1.5);
  
  return Math.floor(base + Math.max(melee, rangedCombat, magicCombat));
}

/**
 * Calculate RS3 combat level
 * @param {Object} skills - Combat skill levels
 * @returns {number} Combat level
 */
export function calculateRS3CombatLevel(skills) {
  const { attack = 1, defence = 1, strength = 1, hitpoints = 10, ranged = 1, prayer = 1, magic = 1, summoning = 1 } = skills;
  
  const meleeRangedMagic = Math.max(attack + strength, 2 * magic, 2 * ranged);
  const defenceConstitution = defence + hitpoints;
  const prayerSummoning = Math.floor(prayer / 2) + Math.floor(summoning / 2);
  
  return Math.floor((meleeRangedMagic + defenceConstitution + prayerSummoning) / 4);
}

/**
 * Get skill information
 * @param {string} skillName - Name of the skill
 * @param {string} gameMode - 'osrs' or 'rs3'
 * @returns {Object|null} Skill information
 */
export function getSkillInfo(skillName, gameMode = 'osrs') {
  const skills = gameMode === 'rs3' ? RS3_SKILLS : OSRS_SKILLS;
  const normalizedName = skillName.toLowerCase().replace(/\s+/g, '');
  return skills[normalizedName] || null;
}

/**
 * Get all skills for a game mode
 * @param {string} gameMode - 'osrs' or 'rs3'
 * @returns {Object} All skills
 */
export function getAllSkills(gameMode = 'osrs') {
  return gameMode === 'rs3' ? RS3_SKILLS : OSRS_SKILLS;
}

/**
 * Get maximum skill level for game mode
 * @param {string} gameMode - 'osrs' or 'rs3'
 * @returns {number} Maximum level
 */
export function getMaxSkillLevel(gameMode = 'osrs') {
  return gameMode === 'rs3' ? 120 : 99;
}

/**
 * Calculate total level
 * @param {Object} skills - Skill levels object
 * @param {string} gameMode - 'osrs' or 'rs3'
 * @returns {number} Total level
 */
export function calculateTotalLevel(skills, gameMode = 'osrs') {
  const allSkills = getAllSkills(gameMode);
  let total = 0;
  
  for (const skillName of Object.keys(allSkills)) {
    total += skills[skillName] || 1;
  }
  
  return total;
}

/**
 * Check if skill level is valid
 * @param {number} level - Level to check
 * @param {string} gameMode - 'osrs' or 'rs3'
 * @returns {boolean} Is valid
 */
export function isValidSkillLevel(level, gameMode = 'osrs') {
  const maxLevel = getMaxSkillLevel(gameMode);
  return Number.isInteger(level) && level >= 1 && level <= maxLevel;
}