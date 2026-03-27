/**
 * Calculator Actions
 * Provides XP, combat level, and skill calculations for both OSRS and RS3
 */

import {
  getXPForLevel,
  getLevelFromXP,
  calculateXPNeeded,
  calculateOSRSCombatLevel,
  calculateRS3CombatLevel,
  getSkillInfo,
  getAllSkills,
  calculateTotalLevel,
  getMaxSkillLevel
} from '../data/skills.js';
import { 
  validateCombatSkills, 
  validateSkillLevel, 
  validateGameMode,
  validatePositiveInteger,
  validateSkillName
} from '../utils/validators.js';
import { formatSuccess, formatError } from '../utils/formatters.js';

/**
 * Calculate XP needed between current and target level
 * @param {number} currentLevel - Current skill level
 * @param {number} targetLevel - Target skill level
 * @param {string} gameMode - Game mode ('osrs' or 'rs')
 * @returns {Object} XP calculation results
 */
export function calculateXPRequirement(currentLevel, targetLevel, gameMode = 'osrs') {
  try {
    // Validate inputs
    const gameModeValidation = validateGameMode(gameMode);
    if (!gameModeValidation.isValid) {
      throw new Error(gameModeValidation.errors.join(', '));
    }

    const currentValidation = validateSkillLevel(currentLevel, gameModeValidation.value, { required: true });
    if (!currentValidation.isValid) {
      throw new Error(`Invalid current level: ${currentValidation.errors.join(', ')}`);
    }

    const targetValidation = validateSkillLevel(targetLevel, gameModeValidation.value, { required: true });
    if (!targetValidation.isValid) {
      throw new Error(`Invalid target level: ${targetValidation.errors.join(', ')}`);
    }

    const current = currentValidation.value;
    const target = targetValidation.value;
    const mode = gameModeValidation.value;

    if (current >= target) {
      return formatSuccess({
        currentLevel: current,
        targetLevel: target,
        gameMode: mode,
        xpNeeded: 0,
        message: 'Already at or above target level'
      });
    }

    const xpNeeded = calculateXPNeeded(current, target);
    const currentXP = getXPForLevel(current);
    const targetXP = getXPForLevel(target);

    return formatSuccess({
      currentLevel: current,
      targetLevel: target,
      gameMode: mode,
      xpNeeded,
      currentXP,
      targetXP,
      message: `Need ${xpNeeded.toLocaleString()} XP to reach level ${target} (${mode.toUpperCase()})`
    });

  } catch (error) {
    return formatError(error, 'XP calculation');
  }
}

/**
 * Calculate combat level for a player
 * @param {Object} skills - Object containing skill levels
 * @param {string} gameMode - 'osrs' or 'rs'
 * @returns {Object} Combat level calculation results
 */
export function calculateCombatLevel(skills, gameMode = 'osrs') {
  try {
    // Validate inputs
    const gameModeValidation = validateGameMode(gameMode);
    if (!gameModeValidation.isValid) {
      throw new Error(gameModeValidation.errors.join(', '));
    }

    const skillsValidation = validateCombatSkills(skills, gameModeValidation.value);
    if (!skillsValidation.isValid) {
      throw new Error(skillsValidation.errors.join(', '));
    }

    const validatedSkills = skillsValidation.value;
    const mode = gameModeValidation.value;

    // Calculate combat level based on game mode
    const combatLevel = mode === 'osrs' ? 
      calculateOSRSCombatLevel(validatedSkills) : 
      calculateRS3CombatLevel(validatedSkills);

    return formatSuccess({
      combatLevel,
      gameMode: mode,
      skills: validatedSkills,
      message: `Combat level ${combatLevel} (${mode.toUpperCase()})`
    });

  } catch (error) {
    return formatError(error, 'combat level calculation');
  }
}

/**
 * Calculate total level for a player
 * @param {Object} skills - Object containing skill levels
 * @param {string} gameMode - 'osrs' or 'rs'
 * @returns {Object} Total level calculation results
 */
export function calculatePlayerTotalLevel(skills, gameMode = 'osrs') {
  try {
    // Validate game mode
    const gameModeValidation = validateGameMode(gameMode);
    if (!gameModeValidation.isValid) {
      throw new Error(gameModeValidation.errors.join(', '));
    }

    const mode = gameModeValidation.value;
    const allSkills = getAllSkills(mode);
    const providedSkills = {};

    // Validate and normalize skill levels
    for (const [skillName, level] of Object.entries(skills)) {
      const skillValidation = validateSkillName(skillName, mode);
      if (!skillValidation.isValid) {
        throw new Error(`Invalid skill: ${skillName}`);
      }

      const levelValidation = validateSkillLevel(level, mode, { required: true });
      if (!levelValidation.isValid) {
        throw new Error(`Invalid level for ${skillName}: ${levelValidation.errors.join(', ')}`);
      }

      providedSkills[skillValidation.value] = levelValidation.value;
    }

    const totalLevel = calculateTotalLevel(providedSkills, mode);
    const maxLevel = getMaxSkillLevel(mode);
    const maxPossibleLevel = Object.keys(allSkills).length * maxLevel;
    const completionPercentage = Math.round((totalLevel / maxPossibleLevel) * 100 * 100) / 100;

    return formatSuccess({
      totalLevel,
      maxPossibleLevel,
      completionPercentage,
      gameMode: mode,
      skillCount: Object.keys(allSkills).length,
      providedSkillCount: Object.keys(providedSkills).length,
      message: `Total level: ${totalLevel}/${maxPossibleLevel} (${completionPercentage}% complete)`
    });

  } catch (error) {
    return formatError(error, 'total level calculation');
  }
}

/**
 * Get level from XP amount
 * @param {number} xp - Experience points
 * @param {string} gameMode - Game mode ('osrs' or 'rs')
 * @returns {Object} Level calculation results
 */
export function calculateLevelFromXP(xp, gameMode = 'osrs') {
  try {
    // Validate inputs
    const xpValidation = validatePositiveInteger(xp, 'XP', { min: 0, required: true });
    if (!xpValidation.isValid) {
      throw new Error(xpValidation.errors.join(', '));
    }

    const gameModeValidation = validateGameMode(gameMode);
    if (!gameModeValidation.isValid) {
      throw new Error(gameModeValidation.errors.join(', '));
    }

    const validatedXP = xpValidation.value;
    const mode = gameModeValidation.value;
    const maxLevel = getMaxSkillLevel(mode);

    const level = getLevelFromXP(validatedXP);
    const currentLevelXP = getXPForLevel(level);
    const nextLevel = level < maxLevel ? level + 1 : maxLevel;
    const nextLevelXP = level < maxLevel ? getXPForLevel(nextLevel) : getXPForLevel(maxLevel);
    const xpToNextLevel = level < maxLevel ? nextLevelXP - validatedXP : 0;
    const progressPercentage = level < maxLevel ? 
      Math.round(((validatedXP - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100 * 100) / 100 : 100;

    return formatSuccess({
      level,
      xp: validatedXP,
      gameMode: mode,
      maxLevel,
      currentLevelXP,
      nextLevel: level < maxLevel ? nextLevel : null,
      nextLevelXP: level < maxLevel ? nextLevelXP : null,
      xpToNextLevel,
      progressPercentage,
      message: `${validatedXP.toLocaleString()} XP = Level ${level} (${mode.toUpperCase()})${
        level < maxLevel ? ` (${xpToNextLevel.toLocaleString()} XP to level ${nextLevel})` : ' (MAX LEVEL)'
      }`
    });

  } catch (error) {
    return formatError(error, 'level from XP calculation');
  }
}

/**
 * Get XP required for a specific level
 * @param {number} level - Target level
 * @param {string} gameMode - Game mode ('osrs' or 'rs')
 * @returns {Object} XP requirement results
 */
export function getXPRequiredForLevel(level, gameMode = 'osrs') {
  try {
    // Validate inputs
    const gameModeValidation = validateGameMode(gameMode);
    if (!gameModeValidation.isValid) {
      throw new Error(gameModeValidation.errors.join(', '));
    }

    const levelValidation = validateSkillLevel(level, gameModeValidation.value, { required: true });
    if (!levelValidation.isValid) {
      throw new Error(levelValidation.errors.join(', '));
    }

    const validatedLevel = levelValidation.value;
    const mode = gameModeValidation.value;
    const maxLevel = getMaxSkillLevel(mode);

    const xpRequired = getXPForLevel(validatedLevel);
    const previousLevel = validatedLevel > 1 ? validatedLevel - 1 : 1;
    const previousLevelXP = validatedLevel > 1 ? getXPForLevel(previousLevel) : 0;
    const xpForThisLevel = xpRequired - previousLevelXP;

    return formatSuccess({
      level: validatedLevel,
      gameMode: mode,
      maxLevel,
      xpRequired,
      previousLevel: validatedLevel > 1 ? previousLevel : null,
      previousLevelXP: validatedLevel > 1 ? previousLevelXP : null,
      xpForThisLevel,
      message: `Level ${validatedLevel} requires ${xpRequired.toLocaleString()} total XP (${mode.toUpperCase()})${
        validatedLevel > 1 ? ` (${xpForThisLevel.toLocaleString()} XP from level ${previousLevel})` : ''
      }`
    });

  } catch (error) {
    return formatError(error, 'XP requirement calculation');
  }
}

/**
 * Get skill information
 * @param {string} skillName - Name of the skill
 * @param {string} gameMode - 'osrs' or 'rs'
 * @returns {Object} Skill information
 */
export function getSkillInformation(skillName, gameMode = 'osrs') {
  try {
    // Validate inputs
    const skillValidation = validateSkillName(skillName, gameMode);
    if (!skillValidation.isValid) {
      throw new Error(skillValidation.errors.join(', '));
    }

    const gameModeValidation = validateGameMode(gameMode);
    if (!gameModeValidation.isValid) {
      throw new Error(gameModeValidation.errors.join(', '));
    }

    const mode = gameModeValidation.value;
    const skillInfo = getSkillInfo(skillValidation.value, mode);

    if (!skillInfo) {
      const allSkills = getAllSkills(mode);
      const availableSkills = Object.keys(allSkills).map(name => allSkills[name].name);
      
      return formatError(
        `Skill "${skillName}" not found for ${mode.toUpperCase()}. Available skills: ${availableSkills.join(', ')}`,
        'skill information lookup'
      );
    }

    return formatSuccess({
      ...skillInfo,
      gameMode: mode,
      maxLevel: getMaxSkillLevel(mode),
      maxXP: getXPForLevel(getMaxSkillLevel(mode)),
      message: `${skillInfo.name} is a ${skillInfo.combat ? 'combat' : 'non-combat'} skill${
        skillInfo.members ? ' (Members only)' : ' (Free-to-play)'
      }`
    });

  } catch (error) {
    return formatError(error, 'skill information lookup');
  }
}