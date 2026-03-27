/**
 * Integration Tests for MCP RuneScape Server
 * Tests end-to-end tool workflows with real and mock data
 */

import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { RealMCPToolExecutor } from './real-mcp-tool-executor.js';
import { OSRSTestData, RS3TestData, TestScenarioBuilder, EdgeCaseGenerator } from './test-data-generators.js';

describe('Integration Tests - End-to-End Tool Workflows', () => {
  let toolExecutor;
  let testResults = [];

  beforeAll(async () => {
    toolExecutor = new RealMCPToolExecutor();
    await toolExecutor.loadRealTools();
  });

  afterAll(() => {
    // Log test summary
    const successCount = testResults.filter(r => r.success).length;
    const failureCount = testResults.length - successCount;
    console.log(`\n=== Integration Test Summary ===`);
    console.log(`Total Tests: ${testResults.length}`);
    console.log(`Successful: ${successCount}`);
    console.log(`Failed: ${failureCount}`);
    console.log(`Success Rate: ${((successCount / testResults.length) * 100).toFixed(2)}%`);
  });

  describe('Item Details Workflow', () => {
    it('should handle complete item analysis workflow', async () => {
      const testItems = ['dragon scimitar', 'abyssal whip', 'rune platebody'];
      
      for (const itemName of testItems) {
        const result = await toolExecutor.executeTool('get_item_details', {
          itemName,
          gameMode: 'osrs'
        });
        
        testResults.push(result);
        
        expect(result.success).toBe(true);
        expect(result.responseTime).toBeLessThan(5000); // 5 second timeout
        
        if (result.executionType === 'real') {
          expect(result.result).toHaveProperty('name');
          expect(result.result).toHaveProperty('price');
        }
      }
    }, 15000);

    it('should handle item price history workflow', async () => {
      const result = await toolExecutor.executeTool('get_item_price_history', {
        itemName: 'dragon scimitar',
        gameMode: 'osrs'
      });
      
      testResults.push(result);
      
      expect(result.success).toBe(true);
      expect(result.responseTime).toBeLessThan(5000);
    }, 10000);

    it('should handle invalid item gracefully', async () => {
      const result = await toolExecutor.executeTool('get_item_details', {
        itemName: 'nonexistent_item_12345',
        gameMode: 'osrs'
      });
      
      testResults.push(result);
      
      // Should either succeed with error message or fail gracefully
      expect(result).toBeDefined();
      expect(result.responseTime).toBeLessThan(5000);
    }, 10000);
  });

  describe('Player Hiscore Workflow', () => {
    it('should handle player lookup workflow', async () => {
      const testPlayers = OSRSTestData.getValidPlayers().slice(0, 3);
      
      for (const playerName of testPlayers) {
        const result = await toolExecutor.executeTool('get_player_hiscore', {
          playerName,
          gameMode: 'osrs'
        });
        
        testResults.push(result);
        
        expect(result.success).toBe(true);
        expect(result.responseTime).toBeLessThan(5000);
        
        if (result.executionType === 'real') {
          expect(result.result).toHaveProperty('playerName');
        }
      }
    }, 20000);

    it('should handle different account types', async () => {
      const accountTypes = ['ironman', 'hardcore_ironman', 'ultimate'];
      
      for (const type of accountTypes) {
        const result = await toolExecutor.executeTool('get_player_hiscore', {
          playerName: 'TestPlayer',
          type,
          gameMode: 'osrs'
        });
        
        testResults.push(result);
        
        expect(result).toBeDefined();
        expect(result.responseTime).toBeLessThan(5000);
      }
    }, 15000);
  });

  describe('Calculator Workflow', () => {
    it('should handle XP calculation workflow', async () => {
      const testCases = [
        { currentLevel: 1, targetLevel: 50, gameMode: 'osrs' },
        { currentLevel: 50, targetLevel: 99, gameMode: 'osrs' },
        { currentLevel: 1, targetLevel: 120, gameMode: 'rs' }
      ];
      
      for (const testCase of testCases) {
        const result = await toolExecutor.executeTool('calculate_xp_requirement', testCase);
        
        testResults.push(result);
        
        expect(result.success).toBe(true);
        expect(result.responseTime).toBeLessThan(1000); // Calculations should be fast
        
        if (result.executionType === 'real') {
          expect(result.result).toHaveProperty('xpNeeded');
          expect(result.result.xpNeeded).toBeGreaterThan(0);
        }
      }
    }, 10000);

    it('should handle combat level calculation workflow', async () => {
      const combatStats = OSRSTestData.getCombatStats(70);
      
      const result = await toolExecutor.executeTool('calculate_combat_level', {
        skills: combatStats,
        gameMode: 'osrs'
      });
      
      testResults.push(result);
      
      expect(result.success).toBe(true);
      expect(result.responseTime).toBeLessThan(1000);
      
      if (result.executionType === 'real') {
        expect(result.result).toHaveProperty('combatLevel');
        expect(result.result.combatLevel).toBeGreaterThan(0);
      }
    }, 5000);
  });

  describe('Cross-Tool Integration', () => {
    it('should handle multi-step analysis workflow', async () => {
      // Step 1: Get item details
      const itemResult = await toolExecutor.executeTool('get_item_details', {
        itemName: 'dragon scimitar',
        gameMode: 'osrs'
      });
      
      testResults.push(itemResult);
      expect(itemResult.success).toBe(true);
      
      // Step 2: Get price history for same item
      const historyResult = await toolExecutor.executeTool('get_item_price_history', {
        itemName: 'dragon scimitar',
        gameMode: 'osrs'
      });
      
      testResults.push(historyResult);
      expect(historyResult.success).toBe(true);
      
      // Step 3: Get player data
      const playerResult = await toolExecutor.executeTool('get_player_hiscore', {
        playerName: 'Lynx Titan',
        gameMode: 'osrs'
      });
      
      testResults.push(playerResult);
      expect(playerResult.success).toBe(true);
      
      // Verify all steps completed within reasonable time
      const totalTime = itemResult.responseTime + historyResult.responseTime + playerResult.responseTime;
      expect(totalTime).toBeLessThan(15000); // 15 seconds total
    }, 20000);
  });

  describe('Error Handling Integration', () => {
    it('should handle network failures gracefully', async () => {
      // Simulate network issues by using invalid endpoints
      const result = await toolExecutor.executeTool('get_item_details', {
        itemName: '',
        gameMode: 'invalid'
      });
      
      testResults.push(result);
      
      // Should handle error gracefully
      expect(result).toBeDefined();
      expect(result.responseTime).toBeLessThan(5000);
    }, 10000);

    it('should handle malformed input gracefully', async () => {
      const edgeCases = EdgeCaseGenerator.getInvalidInputs();
      
      for (const [caseName, caseValue] of Object.entries(edgeCases).slice(0, 5)) {
        const result = await toolExecutor.executeTool('get_item_details', {
          itemName: caseValue,
          gameMode: 'osrs'
        });
        
        testResults.push(result);
        
        expect(result).toBeDefined();
        expect(result.responseTime).toBeLessThan(5000);
      }
    }, 30000);
  });

  describe('Game Mode Compatibility', () => {
    it('should handle OSRS-specific workflows', async () => {
      const osrsItems = OSRSTestData.getValidItems().slice(0, 3);
      
      for (const item of osrsItems) {
        const result = await toolExecutor.executeTool('get_item_details', {
          itemName: item,
          gameMode: 'osrs'
        });
        
        testResults.push(result);
        
        expect(result.success).toBe(true);
        expect(result.responseTime).toBeLessThan(5000);
      }
    }, 15000);

    it('should handle RS3-specific workflows', async () => {
      const rs3Items = RS3TestData.getValidItems().slice(0, 3);
      
      for (const item of rs3Items) {
        const result = await toolExecutor.executeTool('get_item_details', {
          itemName: item,
          gameMode: 'rs'
        });
        
        testResults.push(result);
        
        expect(result.success).toBe(true);
        expect(result.responseTime).toBeLessThan(5000);
      }
    }, 15000);
  });

  describe('Data Consistency', () => {
    it('should return consistent data formats', async () => {
      const results = [];
      
      // Test multiple calls to same endpoint
      for (let i = 0; i < 3; i++) {
        const result = await toolExecutor.executeTool('get_item_details', {
          itemName: 'dragon scimitar',
          gameMode: 'osrs'
        });
        
        results.push(result);
        testResults.push(result);
      }
      
      // All results should have consistent structure
      results.forEach(result => {
        expect(result).toHaveProperty('success');
        expect(result).toHaveProperty('responseTime');
        expect(result).toHaveProperty('timestamp');
        expect(result).toHaveProperty('executionType');
      });
    }, 15000);
  });
});

describe('API Integration Tests', () => {
  let toolExecutor;

  beforeAll(async () => {
    toolExecutor = new RealMCPToolExecutor();
    await toolExecutor.loadRealTools();
  });

  describe('RuneScape Wiki API Integration', () => {
    it('should handle API rate limiting gracefully', async () => {
      const rapidRequests = [];
      
      // Make multiple rapid requests
      for (let i = 0; i < 5; i++) {
        rapidRequests.push(
          toolExecutor.executeTool('get_item_details', {
            itemName: 'dragon scimitar',
            gameMode: 'osrs'
          })
        );
      }
      
      const results = await Promise.all(rapidRequests);
      
      // All requests should complete
      results.forEach(result => {
        expect(result).toBeDefined();
        expect(result.responseTime).toBeLessThan(10000);
      });
    }, 30000);

    it('should handle API timeout scenarios', async () => {
      // Test with potentially slow endpoint
      const result = await toolExecutor.executeTool('get_player_count', {});
      
      expect(result).toBeDefined();
      expect(result.responseTime).toBeLessThan(10000);
    }, 15000);
  });

  describe('Data Validation Integration', () => {
    it('should validate response data structure', async () => {
      const result = await toolExecutor.executeTool('get_item_details', {
        itemName: 'dragon scimitar',
        gameMode: 'osrs'
      });
      
      expect(result.success).toBeDefined();
      expect(result.tool).toBe('get_item_details');
      expect(result.input).toEqual({
        itemName: 'dragon scimitar',
        gameMode: 'osrs'
      });
      expect(result.responseTime).toBeGreaterThan(0);
      expect(result.timestamp).toBeDefined();
    }, 10000);
  });
});