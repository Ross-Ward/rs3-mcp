/**
 * Input Validation Utilities
 * Provides comprehensive validation for all MCP tool inputs
 */

import { isValidGameMode, normalizeGameMode, GAME_MODES } from '../data/constants.js';
import { getMaxSkillLevel, getAllSkills } from '../data/skills.js';

/**
 * Validation result structure
 * @typedef {Object} ValidationResult
 * @property {boolean} isValid - Whether the input is valid
 * @property {*} value - The validated/normalized value
 * @property {Array<string>} errors - Array of error messages
 */

/**
 * Validate game mode
 * @param {string} gameMode - Game mode to validate
 * @returns {ValidationResult} Validation result
 */
export function validateGameMode(gameMode) {
  const errors = [];
  
  if (!gameMode) {
    return { isValid: true, value: GAME_MODES.OSRS, errors: [] };
  }
  
  if (typeof gameMode !== 'string') {
    errors.push('Game mode must be a string');
    return { isValid: false, value: null, errors };
  }
  
  const normalized = normalizeGameMode(gameMode);
  
  if (!isValidGameMode(normalized)) {
    errors.push(`Invalid game mode: ${gameMode}. Must be 'osrs' or 'rs'`);
    return { isValid: false, value: null, errors };
  }
  
  return { isValid: true, value: normalized, errors: [] };
}

/**
 * Validate skill level
 * @param {number} level - Level to validate
 * @param {string} gameMode - Game mode for max level check
 * @param {Object} options - Validation options
 * @returns {ValidationResult} Validation result
 */
export function validateSkillLevel(level, gameMode = GAME_MODES.OSRS, options = {}) {
  const { required = false, allowZero = false } = options;
  const errors = [];
  
  if (level === undefined || level === null) {
    if (required) {
      errors.push('Level is required');
      return { isValid: false, value: null, errors };
    }
    return { isValid: true, value: 1, errors: [] };
  }
  
  if (!Number.isInteger(level)) {
    errors.push('Level must be an integer');
    return { isValid: false, value: null, errors };
  }
  
  const minLevel = allowZero ? 0 : 1;
  const maxLevel = getMaxSkillLevel(gameMode);
  
  if (level < minLevel || level > maxLevel) {
    errors.push(`Level must be between ${minLevel} and ${maxLevel} for ${gameMode.toUpperCase()}`);
    return { isValid: false, value: null, errors };
  }
  
  return { isValid: true, value: level, errors: [] };
}

/**
 * Validate combat skills object
 * @param {Object} skills - Skills object to validate
 * @param {string} gameMode - Game mode
 * @returns {ValidationResult} Validation result
 */
export function validateCombatSkills(skills, gameMode = GAME_MODES.OSRS) {
  const errors = [];
  
  if (!skills || typeof skills !== 'object') {
    errors.push('Skills must be an object');
    return { isValid: false, value: null, errors };
  }
  
  const requiredSkills = ['attack', 'defence', 'strength', 'hitpoints', 'ranged', 'prayer', 'magic'];
  if (gameMode === GAME_MODES.RS3) {
    requiredSkills.push('summoning');
  }
  
  const validatedSkills = {};
  
  // Validate each required skill
  for (const skillName of requiredSkills) {
    const level = skills[skillName];
    const validation = validateSkillLevel(level, gameMode, { required: true });
    
    if (!validation.isValid) {
      errors.push(`Invalid ${skillName}: ${validation.errors.join(', ')}`);
    } else {
      validatedSkills[skillName] = validation.value;
    }
  }
  
  // Set default for hitpoints if not provided
  if (!validatedSkills.hitpoints) {
    validatedSkills.hitpoints = 10; // Default HP level
  }
  
  if (errors.length > 0) {
    return { isValid: false, value: null, errors };
  }
  
  return { isValid: true, value: validatedSkills, errors: [] };
}

/**
 * Validate item name
 * @param {string} itemName - Item name to validate
 * @returns {ValidationResult} Validation result
 */
export function validateItemName(itemName) {
  const errors = [];
  
  if (!itemName) {
    errors.push('Item name is required');
    return { isValid: false, value: null, errors };
  }
  
  if (typeof itemName !== 'string') {
    errors.push('Item name must be a string');
    return { isValid: false, value: null, errors };
  }
  
  const trimmed = itemName.trim();
  if (trimmed.length === 0) {
    errors.push('Item name cannot be empty');
    return { isValid: false, value: null, errors };
  }
  
  if (trimmed.length > 100) {
    errors.push('Item name too long (max 100 characters)');
    return { isValid: false, value: null, errors };
  }
  
  return { isValid: true, value: trimmed, errors: [] };
}

/**
 * Validate player name
 * @param {string} playerName - Player name to validate
 * @returns {ValidationResult} Validation result
 */
export function validatePlayerName(playerName) {
  const errors = [];
  
  if (!playerName) {
    errors.push('Player name is required');
    return { isValid: false, value: null, errors };
  }
  
  if (typeof playerName !== 'string') {
    errors.push('Player name must be a string');
    return { isValid: false, value: null, errors };
  }
  
  const trimmed = playerName.trim();
  if (trimmed.length === 0) {
    errors.push('Player name cannot be empty');
    return { isValid: false, value: null, errors };
  }
  
  if (trimmed.length > 12) {
    errors.push('Player name too long (max 12 characters)');
    return { isValid: false, value: null, errors };
  }
  
  // Basic character validation (alphanumeric, spaces, underscores, hyphens)
  if (!/^[a-zA-Z0-9\s_-]+$/.test(trimmed)) {
    errors.push('Player name contains invalid characters');
    return { isValid: false, value: null, errors };
  }
  
  return { isValid: true, value: trimmed, errors: [] };
}

/**
 * Validate skill name
 * @param {string} skillName - Skill name to validate
 * @param {string} gameMode - Game mode
 * @returns {ValidationResult} Validation result
 */
export function validateSkillName(skillName, gameMode = GAME_MODES.OSRS) {
  const errors = [];
  
  if (!skillName) {
    errors.push('Skill name is required');
    return { isValid: false, value: null, errors };
  }
  
  if (typeof skillName !== 'string') {
    errors.push('Skill name must be a string');
    return { isValid: false, value: null, errors };
  }
  
  const allSkills = getAllSkills(gameMode);
  const normalizedName = skillName.toLowerCase().replace(/\s+/g, '');
  
  if (!allSkills[normalizedName]) {
    const availableSkills = Object.keys(allSkills).map(key => allSkills[key].name);
    errors.push(`Unknown skill: ${skillName}. Available skills: ${availableSkills.join(', ')}`);
    return { isValid: false, value: null, errors };
  }
  
  return { isValid: true, value: normalizedName, errors: [] };
}

/**
 * Validate positive integer
 * @param {*} value - Value to validate
 * @param {string} fieldName - Field name for error messages
 * @param {Object} options - Validation options
 * @returns {ValidationResult} Validation result
 */
export function validatePositiveInteger(value, fieldName, options = {}) {
  const { min = 1, max = Number.MAX_SAFE_INTEGER, required = true } = options;
  const errors = [];
  
  if (value === undefined || value === null) {
    if (required) {
      errors.push(`${fieldName} is required`);
      return { isValid: false, value: null, errors };
    }
    return { isValid: true, value: min, errors: [] };
  }
  
  if (!Number.isInteger(value)) {
    errors.push(`${fieldName} must be an integer`);
    return { isValid: false, value: null, errors };
  }
  
  if (value < min || value > max) {
    errors.push(`${fieldName} must be between ${min} and ${max}`);
    return { isValid: false, value: null, errors };
  }
  
  return { isValid: true, value: value, errors: [] };
}

/**
 * Validate array of strings
 * @param {*} value - Value to validate
 * @param {string} fieldName - Field name for error messages
 * @param {Object} options - Validation options
 * @returns {ValidationResult} Validation result
 */
export function validateStringArray(value, fieldName, options = {}) {
  const { maxLength = 50, required = true } = options;
  const errors = [];
  
  if (!value) {
    if (required) {
      errors.push(`${fieldName} is required`);
      return { isValid: false, value: null, errors };
    }
    return { isValid: true, value: [], errors: [] };
  }
  
  if (!Array.isArray(value)) {
    errors.push(`${fieldName} must be an array`);
    return { isValid: false, value: null, errors };
  }
  
  if (value.length > maxLength) {
    errors.push(`${fieldName} array too long (max ${maxLength} items)`);
    return { isValid: false, value: null, errors };
  }
  
  const validatedArray = [];
  for (let i = 0; i < value.length; i++) {
    if (typeof value[i] !== 'string') {
      errors.push(`${fieldName}[${i}] must be a string`);
    } else {
      validatedArray.push(value[i].trim());
    }
  }
  
  if (errors.length > 0) {
    return { isValid: false, value: null, errors };
  }
  
  return { isValid: true, value: validatedArray, errors: [] };
}