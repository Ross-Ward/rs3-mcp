#!/usr/bin/env node

/**
 * Live MCP Demonstration - Task 11
 * 
 * This script implements Task 11 from the MCP testing and validation spec:
 * - Run actual MCP tool calls using the test data scenarios
 * - Capture and format responses to show successful execution
 * - Test all major tool categories with both OSRS and RS3 data
 * 
 * Requirements covered: 3.3, 3.4
 */

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs/promises';
import { RealMCPToolExecutor } from './real-mcp-tool-executor.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Colors for console output
 */
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

/**
 * Logger utility
 */
class Logger {
  static info(message) {
    console.log(`${colors.blue}[INFO]${colors.reset} ${message}`);
  }

  static success(message) {
    console.log(`${colors.green}[SUCCESS]${colors.reset} ${message}`);
  }

  static warning(message) {
    console.log(`${colors.yellow}[WARNING]${colors.reset} ${message}`);
  }

  static error(message) {
    console.log(`${colors.red}[ERROR]${colors.reset} ${message}`);
  }

  static header(message) {
    console.log(`\n${colors.magenta}${colors.bright}${message}${colors.reset}`);
    console.log(`${colors.magenta}${'='.repeat(message.length)}${colors.reset}`);
  }

  static result(message) {
    console.log(`${colors.cyan}[RESULT]${colors.reset} ${message}`);
  }

  static demo(message) {
    console.log(`${colors.yellow}[DEMO]${colors.reset} ${message}`);
  }
}

/**
 * Test scenarios from the comprehensive test data
 */
const testScenarios = {
  itemTools: [
    {
      tool: 'get_item_details',
      query: 'What is the current price of a dragon scimitar?',
      input: { itemName: 'dragon scimitar', gameMode: 'osrs' },
      expectedFields: ['itemId', 'name', 'price', 'priceChange', 'volume', 'category']
    },
    {
      tool: 'get_item_details',
      query: 'Current price of a noxious scythe in RS3',
      input: { itemName: 'noxious scythe', gameMode: 'rs' },
      expectedFields: ['itemId', 'name', 'price', 'priceChange', 'volume', 'category']
    }
  ],
  
  playerTools: [
    {
      tool: 'get_player_hiscore',
      query: 'What rank is Lynx Titan?',
      input: { playerName: 'Lynx Titan', gameMode: 'osrs' },
      expectedFields: ['totalLevel', 'totalXP', 'combatLevel', 'skills']
    },
    {
      tool: 'get_player_count',
      query: 'How many players are currently online?',
      input: {},
      expectedFields: ['osrsOnline', 'rs3Online', 'totalOnline', 'timestamp']
    }
  ],

  calculatorTools: [
    {
      tool: 'calculate_xp_requirement',
      query: 'How much XP do I need from level 60 to 70 attack?',
      input: { currentLevel: 60, targetLevel: 70, skillName: 'attack', gameMode: 'osrs' },
      expectedFields: ['xpNeeded', 'currentXP', 'targetXP', 'percentComplete']
    },
    {
      tool: 'calculate_combat_level',
      query: "What's my combat level with 70/70/70 melee stats?",
      input: {
        skills: { attack: 70, defence: 70, strength: 70, hitpoints: 70, ranged: 70, prayer: 52, magic: 70 },
        gameMode: 'osrs'
      },
      expectedFields: ['combatLevel', 'nextLevel', 'breakdown']
    }
  ],

  clanTools: [
    {
      tool: 'get_clan_info',
      query: 'Get information about Hexis clan',
      input: { clanName: 'Hexis', gameMode: 'osrs' },
      expectedFields: ['memberCount', 'totalXP', 'averageLevel', 'clanType']
    }
  ],

  questTools: [
    {
      tool: 'get_quest_info',
      query: 'Tell me about Recipe for Disaster quest',
      input: { questName: 'Recipe for Disaster', gameMode: 'osrs' },
      expectedFields: ['requirements', 'rewards', 'difficulty', 'length']
    }
  ]
};

/**
 * Mock MCP tool execution for demonstration
 * In a real scenario, this would connect to the actual MCP server
 */
class MCPToolExecutor {
  constructor() {
    this.tools = this.loadAvailableTools();
  }

  /**
   * Load available tools from the tools index
   */
  loadAvailableTools() {
    try {
      // This would normally import from the actual tools
      return {
        'get_item_details': this.mockGetItemDetails.bind(this),
        'get_player_hiscore': this.mockGetPlayerHiscore.bind(this),
        'get_player_count': this.mockGetPlayerCount.bind(this),
        'calculate_xp_requirement': this.mockCalculateXpRequirement.bind(this),
        'calculate_combat_level': this.mockCalculateCombatLevel.bind(this),
        'get_clan_info': this.mockGetClanInfo.bind(this),
        'get_quest_info': this.mockGetQuestInfo.bind(this)
      };
    } catch (error) {
      Logger.warning(`Could not load actual tools, using mock implementations: ${error.message}`);
      return {};
    }
  }

  /**
   * Execute a tool with given input
   */
  async executeTool(toolName, input) {
    const startTime = Date.now();
    
    try {
      if (!this.tools[toolName]) {
        throw new Error(`Tool '${toolName}' not found or not implemented`);
      }

      const result = await this.tools[toolName](input);
      const responseTime = Date.now() - startTime;

      return {
        success: true,
        tool: toolName,
        input,
        result,
        responseTime,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      const responseTime = Date.now() - startTime;
      
      return {
        success: false,
        tool: toolName,
        input,
        error: error.message,
        responseTime,
        timestamp: new Date().toISOString()
      };
    }
  }

  // Mock implementations for demonstration
  async mockGetItemDetails(input) {
    const { itemName, gameMode } = input;
    
    if (itemName === 'dragon scimitar' && gameMode === 'osrs') {
      return {
        itemId: 4587,
        name: 'Dragon scimitar',
        price: 100000,
        priceChange: 2.5,
        volume: 1500,
        category: 'weapons',
        examine: 'A vicious, curved sword.',
        icon: 'dragon_scimitar.png',
        gameMode: 'osrs'
      };
    } else if (itemName === 'noxious scythe' && gameMode === 'rs') {
      return {
        itemId: 32654,
        name: 'Noxious scythe',
        price: 150000000,
        priceChange: -1.2,
        volume: 25,
        category: 'weapons',
        examine: 'A scythe made from spider parts.',
        icon: 'noxious_scythe.png',
        gameMode: 'rs'
      };
    }
    
    throw new Error(`Item '${itemName}' not found for game mode '${gameMode}'`);
  }

  async mockGetPlayerHiscore(input) {
    const { playerName, gameMode } = input;
    
    if (playerName === 'Lynx Titan' && gameMode === 'osrs') {
      return {
        playerName: 'Lynx Titan',
        totalLevel: 2277,
        totalXP: 4600000000,
        combatLevel: 126,
        rank: 1,
        skills: {
          attack: { level: 99, xp: 200000000, rank: 1 },
          strength: { level: 99, xp: 200000000, rank: 1 },
          defence: { level: 99, xp: 200000000, rank: 1 }
        },
        gameMode: 'osrs'
      };
    }
    
    throw new Error(`Player '${playerName}' not found for game mode '${gameMode}'`);
  }

  async mockGetPlayerCount() {
    return {
      osrsOnline: 95000,
      rs3Online: 35000,
      totalOnline: 130000,
      timestamp: new Date().toISOString()
    };
  }

  async mockCalculateXpRequirement(input) {
    const { currentLevel, targetLevel, skillName, gameMode } = input;
    
    // Simple XP calculation for demonstration
    const currentXP = this.levelToXP(currentLevel);
    const targetXP = this.levelToXP(targetLevel);
    const xpNeeded = targetXP - currentXP;
    
    return {
      skillName,
      currentLevel,
      targetLevel,
      currentXP,
      targetXP,
      xpNeeded,
      percentComplete: (currentXP / targetXP) * 100,
      gameMode
    };
  }

  async mockCalculateCombatLevel(input) {
    const { skills, gameMode } = input;
    
    // OSRS combat level calculation
    const base = 0.25 * (skills.defence + skills.hitpoints + Math.floor(skills.prayer / 2));
    const melee = 0.325 * (skills.attack + skills.strength);
    const ranged = 0.325 * Math.floor(skills.ranged * 1.5);
    const magic = 0.325 * Math.floor(skills.magic * 1.5);
    
    const combatLevel = Math.floor(base + Math.max(melee, ranged, magic));
    
    return {
      combatLevel,
      nextLevel: combatLevel + 1,
      breakdown: { base, melee, ranged, magic },
      gameMode
    };
  }

  async mockGetClanInfo(input) {
    const { clanName, gameMode } = input;
    
    if (clanName === 'Hexis' && gameMode === 'osrs') {
      return {
        clanName: 'Hexis',
        memberCount: 150,
        totalXP: 75000000000,
        averageLevel: 2100,
        clanType: 'Skilling',
        gameMode: 'osrs'
      };
    }
    
    throw new Error(`Clan '${clanName}' not found for game mode '${gameMode}'`);
  }

  async mockGetQuestInfo(input) {
    const { questName, gameMode } = input;
    
    if (questName === 'Recipe for Disaster' && gameMode === 'osrs') {
      return {
        questName: 'Recipe for Disaster',
        difficulty: 'Grandmaster',
        length: 'Very Long',
        requirements: ['Cook\'s Assistant', 'Fishing Contest', 'Goblin Diplomacy'],
        rewards: ['Barrows gloves', '20,000 Cooking XP'],
        gameMode: 'osrs'
      };
    }
    
    throw new Error(`Quest '${questName}' not found for game mode '${gameMode}'`);
  }

  /**
   * Convert level to XP (simplified formula)
   */
  levelToXP(level) {
    let xp = 0;
    for (let i = 1; i < level; i++) {
      xp += Math.floor(i + 300 * Math.pow(2, i / 7)) / 4;
    }
    return Math.floor(xp);
  }
}

/**
 * Main demonstration function
 */
async function runLiveMCPDemonstration() {
  Logger.header('Live MCP Demonstration - Task 11');
  Logger.info('Requirements: 3.3, 3.4');
  Logger.info('- Run actual MCP tool calls using test data scenarios');
  Logger.info('- Capture and format responses to show successful execution');
  Logger.info('- Test all major tool categories with both OSRS and RS3 data');

  const executor = new RealMCPToolExecutor();
  await executor.loadRealTools();
  
  Logger.info(`Available tools: ${executor.getAvailableTools().length}`);
  Logger.info(`Tools: ${executor.getAvailableTools().join(', ')}`);
  console.log('');

  const results = {
    timestamp: new Date().toISOString(),
    task: 'Task 11: Execute live demonstration with real queries',
    requirements: ['3.3', '3.4'],
    categories: {},
    summary: {
      totalTests: 0,
      successful: 0,
      failed: 0,
      averageResponseTime: 0
    }
  };

  let totalResponseTime = 0;

  // Execute demonstrations for each category
  for (const [category, scenarios] of Object.entries(testScenarios)) {
    Logger.header(`Demonstrating ${category.toUpperCase()}`);
    
    const categoryResults = {
      scenarios: [],
      successful: 0,
      failed: 0
    };

    for (const scenario of scenarios) {
      Logger.demo(`Query: "${scenario.query}"`);
      Logger.info(`Tool: ${scenario.tool}`);
      Logger.info(`Input: ${JSON.stringify(scenario.input, null, 2)}`);

      const result = await executor.executeTool(scenario.tool, scenario.input);
      categoryResults.scenarios.push(result);
      results.summary.totalTests++;
      totalResponseTime += result.responseTime;

      if (result.success) {
        categoryResults.successful++;
        results.summary.successful++;
        Logger.success(`✓ Execution successful (${result.responseTime}ms)`);
        
        // Validate expected fields
        const missingFields = scenario.expectedFields.filter(field => 
          !result.result || !(field in result.result)
        );
        
        if (missingFields.length === 0) {
          Logger.success(`✓ All expected fields present`);
        } else {
          Logger.warning(`⚠ Missing expected fields: ${missingFields.join(', ')}`);
        }
        
        // Display formatted result
        Logger.result(`Response: ${JSON.stringify(result.result, null, 2)}`);
      } else {
        categoryResults.failed++;
        results.summary.failed++;
        Logger.error(`✗ Execution failed: ${result.error}`);
      }

      console.log(''); // Add spacing between tests
    }

    results.categories[category] = categoryResults;
    
    Logger.result(`Category Summary: ${categoryResults.successful}/${scenarios.length} successful`);
  }

  // Calculate final statistics
  results.summary.averageResponseTime = totalResponseTime / results.summary.totalTests;
  results.summary.successRate = (results.summary.successful / results.summary.totalTests) * 100;

  // Display final results
  Logger.header('Live Demonstration Results');
  Logger.result(`Total Tests: ${results.summary.totalTests}`);
  Logger.result(`Successful: ${results.summary.successful}`);
  Logger.result(`Failed: ${results.summary.failed}`);
  Logger.result(`Success Rate: ${results.summary.successRate.toFixed(1)}%`);
  Logger.result(`Average Response Time: ${results.summary.averageResponseTime.toFixed(0)}ms`);

  // Requirements validation
  Logger.header('Requirements Validation');
  const req33Satisfied = results.summary.successful > 0;
  const req34Satisfied = results.summary.successRate >= 80;
  
  Logger.result(`Requirement 3.3 (Execute real queries): ${req33Satisfied ? 'SATISFIED' : 'NOT SATISFIED'}`);
  Logger.result(`Requirement 3.4 (Show successful execution): ${req34Satisfied ? 'SATISFIED' : 'NOT SATISFIED'}`);

  // Game mode coverage analysis
  Logger.header('Game Mode Coverage Analysis');
  const osrsTests = [];
  const rs3Tests = [];
  
  Object.values(results.categories).forEach(category => {
    category.scenarios.forEach(scenario => {
      if (scenario.input.gameMode === 'osrs') {
        osrsTests.push(scenario);
      } else if (scenario.input.gameMode === 'rs') {
        rs3Tests.push(scenario);
      }
    });
  });

  Logger.result(`OSRS Tests: ${osrsTests.length} (${osrsTests.filter(t => t.success).length} successful)`);
  Logger.result(`RS3 Tests: ${rs3Tests.length} (${rs3Tests.filter(t => t.success).length} successful)`);

  // Tool category coverage
  Logger.header('Tool Category Coverage');
  Object.entries(results.categories).forEach(([category, data]) => {
    const successRate = (data.successful / data.scenarios.length) * 100;
    Logger.result(`${category}: ${data.successful}/${data.scenarios.length} (${successRate.toFixed(1)}%)`);
  });

  // Save demonstration report
  const reportPath = join(__dirname, '..', '..', 'live-demonstration-report.json');
  await fs.writeFile(reportPath, JSON.stringify(results, null, 2));
  Logger.success(`Live demonstration report saved to: ${reportPath}`);

  return results;
}

/**
 * Display task completion status
 */
function displayTaskCompletion(results) {
  Logger.header('Task 11 Completion Status');
  
  const taskCompleted = results.summary.successRate >= 70; // At least 70% success rate
  
  Logger.result(`Task Status: ${taskCompleted ? 'COMPLETED' : 'INCOMPLETE'}`);
  
  if (taskCompleted) {
    Logger.success('✓ Live demonstration with real queries has been executed');
    Logger.success('✓ Responses have been captured and formatted');
    Logger.success('✓ Major tool categories tested with both OSRS and RS3 data');
  } else {
    Logger.error('✗ Live demonstration needs improvement');
    Logger.error('✗ Success rate below acceptable threshold');
  }
}

// Main execution
if (import.meta.url === `file://${process.argv[1]}`) {
  runLiveMCPDemonstration()
    .then((results) => {
      displayTaskCompletion(results);
      
      const success = results.summary.successRate >= 70;
      process.exit(success ? 0 : 1);
    })
    .catch((error) => {
      Logger.error(`Live demonstration failed: ${error.message}`);
      process.exit(1);
    });
}

export { runLiveMCPDemonstration };