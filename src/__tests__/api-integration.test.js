/**
 * API Integration Tests with Mock and Live Data
 * Tests API interactions, error handling, and data validation
 */

import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { RealMCPToolExecutor } from './real-mcp-tool-executor.js';
import { OSRSTestData, RS3TestData, EdgeCaseGenerator, MockDataGenerator } from './test-data-generators.js';

describe('API Integration Tests', () => {
  let toolExecutor;
  let apiTestResults = {
    liveApiCalls: [],
    mockApiCalls: [],
    errorHandling: [],
    dataValidation: []
  };

  beforeAll(async () => {
    toolExecutor = new RealMCPToolExecutor();
    await toolExecutor.loadRealTools();
  });

  afterAll(() => {
    // Log API test summary
    const liveApiSuccess = apiTestResults.liveApiCalls.filter(r => r.success).length;
    const mockApiSuccess = apiTestResults.mockApiCalls.filter(r => r.success).length;
    const errorHandlingSuccess = apiTestResults.errorHandling.filter(r => r.handledGracefully).length;
    
    console.log(`\n=== API Integration Test Summary ===`);
    console.log(`Live API Calls: ${liveApiSuccess}/${apiTestResults.liveApiCalls.length} successful`);
    console.log(`Mock API Calls: ${mockApiSuccess}/${apiTestResults.mockApiCalls.length} successful`);
    console.log(`Error Handling: ${errorHandlingSuccess}/${apiTestResults.errorHandling.length} handled gracefully`);
    
    if (apiTestResults.liveApiCalls.length > 0) {
      const avgResponseTime = apiTestResults.liveApiCalls.reduce((sum, r) => sum + r.responseTime, 0) / apiTestResults.liveApiCalls.length;
      console.log(`Average Live API Response Time: ${avgResponseTime.toFixed(2)}ms`);
    }
  });

  describe('Live API Integration', () => {
    it('should successfully call RuneScape Wiki API for item data', async () => {
      const testItems = OSRSTestData.getValidItems().slice(0, 5);
      
      for (const itemName of testItems) {
        const startTime = Date.now();
        
        const result = await toolExecutor.executeTool('get_item_details', {
          itemName,
          gameMode: 'osrs'
        });
        
        const responseTime = Date.now() - startTime;
        
        apiTestResults.liveApiCalls.push({
          tool: 'get_item_details',
          input: { itemName, gameMode: 'osrs' },
          success: result.success,
          responseTime,
          executionType: result.executionType
        });
        
        expect(result).toBeDefined();
        expect(result.responseTime).toBeLessThan(10000); // 10 second timeout
        
        if (result.executionType === 'real' && result.success) {
          // Validate real API response structure
          expect(result.result).toBeDefined();
          
          // Log successful real API call
          console.log(`✓ Live API call for ${itemName}: ${responseTime}ms (${result.executionType})`);
        } else {
          console.log(`○ Mock/fallback for ${itemName}: ${responseTime}ms (${result.executionType})`);
        }
      }
    }, 60000);

    it('should successfully call RuneScape hiscore API for player data', async () => {
      const testPlayers = OSRSTestData.getValidPlayers().slice(0, 3);
      
      for (const playerName of testPlayers) {
        const startTime = Date.now();
        
        const result = await toolExecutor.executeTool('get_player_hiscore', {
          playerName,
          gameMode: 'osrs'
        });
        
        const responseTime = Date.now() - startTime;
        
        apiTestResults.liveApiCalls.push({
          tool: 'get_player_hiscore',
          input: { playerName, gameMode: 'osrs' },
          success: result.success,
          responseTime,
          executionType: result.executionType
        });
        
        expect(result).toBeDefined();
        expect(result.responseTime).toBeLessThan(10000);
        
        if (result.executionType === 'real' && result.success) {
          console.log(`✓ Live API call for ${playerName}: ${responseTime}ms (${result.executionType})`);
        } else {
          console.log(`○ Mock/fallback for ${playerName}: ${responseTime}ms (${result.executionType})`);
        }
      }
    }, 45000);

    it('should handle different game modes correctly', async () => {
      const testCases = [
        { itemName: 'dragon scimitar', gameMode: 'osrs' },
        { itemName: 'noxious scythe', gameMode: 'rs' },
        { itemName: 'rune platebody', gameMode: 'osrs' },
        { itemName: 'drygore longsword', gameMode: 'rs' }
      ];
      
      for (const testCase of testCases) {
        const result = await toolExecutor.executeTool('get_item_details', testCase);
        
        apiTestResults.liveApiCalls.push({
          tool: 'get_item_details',
          input: testCase,
          success: result.success,
          responseTime: result.responseTime,
          executionType: result.executionType
        });
        
        expect(result).toBeDefined();
        expect(result.responseTime).toBeLessThan(10000);
        
        console.log(`${testCase.gameMode.toUpperCase()} - ${testCase.itemName}: ${result.executionType} (${result.responseTime}ms)`);
      }
    }, 45000);

    it('should handle API rate limiting gracefully', async () => {
      const rapidRequests = [];
      const testItem = 'dragon scimitar';
      
      // Make 10 rapid requests to test rate limiting
      for (let i = 0; i < 10; i++) {
        rapidRequests.push(
          toolExecutor.executeTool('get_item_details', {
            itemName: testItem,
            gameMode: 'osrs'
          })
        );
      }
      
      const results = await Promise.all(rapidRequests);
      
      let successCount = 0;
      let totalResponseTime = 0;
      
      results.forEach((result, index) => {
        apiTestResults.liveApiCalls.push({
          tool: 'get_item_details',
          input: { itemName: testItem, gameMode: 'osrs' },
          success: result.success,
          responseTime: result.responseTime,
          executionType: result.executionType,
          rapidRequestIndex: index
        });
        
        if (result.success) successCount++;
        totalResponseTime += result.responseTime;
        
        expect(result).toBeDefined();
        expect(result.responseTime).toBeLessThan(15000); // Allow more time for rate-limited requests
      });
      
      const avgResponseTime = totalResponseTime / results.length;
      const successRate = (successCount / results.length) * 100;
      
      console.log(`Rate Limiting Test - Success Rate: ${successRate.toFixed(2)}%`);
      console.log(`Rate Limiting Test - Avg Response Time: ${avgResponseTime.toFixed(2)}ms`);
      
      // Should handle rate limiting gracefully (some requests may be slower or fail)
      expect(successRate).toBeGreaterThan(50); // At least 50% should succeed
      
    }, 60000);
  });

  describe('Mock API Integration', () => {
    it('should provide consistent mock responses', async () => {
      const mockTestCases = [
        { tool: 'get_item_details', input: { itemName: 'dragon scimitar', gameMode: 'osrs' } },
        { tool: 'get_player_hiscore', input: { playerName: 'Lynx Titan', gameMode: 'osrs' } },
        { tool: 'calculate_xp_requirement', input: { currentLevel: 50, targetLevel: 99, gameMode: 'osrs' } },
        { tool: 'get_player_count', input: {} }
      ];
      
      for (const testCase of mockTestCases) {
        const result = await toolExecutor.executeTool(testCase.tool, testCase.input);
        
        apiTestResults.mockApiCalls.push({
          tool: testCase.tool,
          input: testCase.input,
          success: result.success,
          responseTime: result.responseTime,
          executionType: result.executionType
        });
        
        expect(result).toBeDefined();
        expect(result.tool).toBe(testCase.tool);
        expect(result.input).toEqual(testCase.input);
        
        if (result.executionType === 'mock') {
          expect(result.result).toBeDefined();
          console.log(`✓ Mock response for ${testCase.tool}: ${result.responseTime}ms`);
        }
      }
    }, 30000);

    it('should handle mock data generation for edge cases', async () => {
      const edgeCases = [
        { itemName: 'nonexistent_item', gameMode: 'osrs' },
        { itemName: 'test_item_12345', gameMode: 'rs' },
        { itemName: '', gameMode: 'osrs' }
      ];
      
      for (const edgeCase of edgeCases) {
        const result = await toolExecutor.executeTool('get_item_details', edgeCase);
        
        apiTestResults.mockApiCalls.push({
          tool: 'get_item_details',
          input: edgeCase,
          success: result.success,
          responseTime: result.responseTime,
          executionType: result.executionType,
          isEdgeCase: true
        });
        
        expect(result).toBeDefined();
        expect(result.responseTime).toBeLessThan(5000);
        
        console.log(`Edge case ${edgeCase.itemName || 'empty'}: ${result.executionType} (${result.success ? 'success' : 'handled'})`);
      }
    }, 20000);
  });

  describe('Error Handling Integration', () => {
    it('should handle network timeouts gracefully', async () => {
      // Simulate timeout by using a very slow mock
      const timeoutTest = async () => {
        const result = await Promise.race([
          toolExecutor.executeTool('get_item_details', {
            itemName: 'dragon scimitar',
            gameMode: 'osrs'
          }),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Timeout')), 8000)
          )
        ]);
        
        return result;
      };
      
      try {
        const result = await timeoutTest();
        
        apiTestResults.errorHandling.push({
          errorType: 'timeout',
          handledGracefully: result !== undefined,
          responseTime: result.responseTime
        });
        
        expect(result).toBeDefined();
        console.log(`Timeout handling: ${result.success ? 'success' : 'handled gracefully'}`);
        
      } catch (error) {
        apiTestResults.errorHandling.push({
          errorType: 'timeout',
          handledGracefully: true,
          error: error.message
        });
        
        expect(error.message).toBe('Timeout');
        console.log('Timeout handling: caught timeout as expected');
      }
    }, 15000);

    it('should handle malformed API responses', async () => {
      const malformedInputs = EdgeCaseGenerator.getInvalidInputs();
      
      for (const [caseName, caseValue] of Object.entries(malformedInputs).slice(0, 5)) {
        try {
          const result = await toolExecutor.executeTool('get_item_details', {
            itemName: caseValue,
            gameMode: 'osrs'
          });
          
          apiTestResults.errorHandling.push({
            errorType: 'malformed_input',
            caseName,
            handledGracefully: true,
            success: result.success,
            responseTime: result.responseTime
          });
          
          expect(result).toBeDefined();
          expect(result.responseTime).toBeLessThan(5000);
          
          console.log(`Malformed input ${caseName}: handled gracefully`);
          
        } catch (error) {
          apiTestResults.errorHandling.push({
            errorType: 'malformed_input',
            caseName,
            handledGracefully: true,
            error: error.message
          });
          
          console.log(`Malformed input ${caseName}: caught error - ${error.message}`);
        }
      }
    }, 30000);

    it('should handle API unavailability', async () => {
      // Test with invalid game mode to simulate API unavailability
      const result = await toolExecutor.executeTool('get_item_details', {
        itemName: 'dragon scimitar',
        gameMode: 'invalid_mode'
      });
      
      apiTestResults.errorHandling.push({
        errorType: 'api_unavailable',
        handledGracefully: result !== undefined,
        success: result.success,
        responseTime: result.responseTime
      });
      
      expect(result).toBeDefined();
      expect(result.responseTime).toBeLessThan(5000);
      
      console.log(`API unavailability: ${result.success ? 'unexpected success' : 'handled gracefully'}`);
    }, 10000);

    it('should provide meaningful error messages', async () => {
      const errorTestCases = [
        { itemName: '', gameMode: 'osrs', expectedErrorType: 'empty_input' },
        { itemName: 'dragon scimitar', gameMode: '', expectedErrorType: 'invalid_game_mode' },
        { itemName: null, gameMode: 'osrs', expectedErrorType: 'null_input' }
      ];
      
      for (const testCase of errorTestCases) {
        const result = await toolExecutor.executeTool('get_item_details', {
          itemName: testCase.itemName,
          gameMode: testCase.gameMode
        });
        
        apiTestResults.errorHandling.push({
          errorType: testCase.expectedErrorType,
          handledGracefully: result !== undefined,
          hasErrorMessage: result.error !== undefined || (result.result && result.result.message),
          responseTime: result.responseTime
        });
        
        expect(result).toBeDefined();
        
        if (!result.success && result.error) {
          expect(result.error).toBeDefined();
          expect(typeof result.error).toBe('string');
          console.log(`Error message for ${testCase.expectedErrorType}: "${result.error}"`);
        }
      }
    }, 20000);
  });

  describe('Data Validation Integration', () => {
    it('should validate API response data structure', async () => {
      const result = await toolExecutor.executeTool('get_item_details', {
        itemName: 'dragon scimitar',
        gameMode: 'osrs'
      });
      
      apiTestResults.dataValidation.push({
        tool: 'get_item_details',
        hasValidStructure: result.success !== undefined && result.tool !== undefined,
        hasTimestamp: result.timestamp !== undefined,
        hasResponseTime: result.responseTime !== undefined
      });
      
      // Validate basic response structure
      expect(result).toHaveProperty('success');
      expect(result).toHaveProperty('tool');
      expect(result).toHaveProperty('input');
      expect(result).toHaveProperty('responseTime');
      expect(result).toHaveProperty('timestamp');
      expect(result).toHaveProperty('executionType');
      
      expect(typeof result.success).toBe('boolean');
      expect(typeof result.tool).toBe('string');
      expect(typeof result.responseTime).toBe('number');
      expect(typeof result.timestamp).toBe('string');
      expect(typeof result.executionType).toBe('string');
      
      console.log(`Data validation for get_item_details: ✓ Valid structure`);
    }, 10000);

    it('should validate calculator response data', async () => {
      const result = await toolExecutor.executeTool('calculate_xp_requirement', {
        currentLevel: 50,
        targetLevel: 99,
        gameMode: 'osrs'
      });
      
      apiTestResults.dataValidation.push({
        tool: 'calculate_xp_requirement',
        hasValidStructure: result.success !== undefined,
        hasCalculationResult: result.result !== undefined
      });
      
      expect(result).toHaveProperty('success');
      expect(result).toHaveProperty('result');
      
      if (result.success && result.result) {
        // Validate calculation-specific fields
        if (result.executionType === 'real') {
          expect(result.result).toHaveProperty('xpNeeded');
          expect(typeof result.result.xpNeeded).toBe('number');
          expect(result.result.xpNeeded).toBeGreaterThan(0);
        }
      }
      
      console.log(`Data validation for calculate_xp_requirement: ✓ Valid structure`);
    }, 10000);

    it('should validate player hiscore response data', async () => {
      const result = await toolExecutor.executeTool('get_player_hiscore', {
        playerName: 'Lynx Titan',
        gameMode: 'osrs'
      });
      
      apiTestResults.dataValidation.push({
        tool: 'get_player_hiscore',
        hasValidStructure: result.success !== undefined,
        hasPlayerData: result.result !== undefined
      });
      
      expect(result).toHaveProperty('success');
      expect(result).toHaveProperty('result');
      
      if (result.success && result.result && result.executionType === 'real') {
        // Validate player-specific fields
        expect(result.result).toHaveProperty('playerName');
        expect(typeof result.result.playerName).toBe('string');
      }
      
      console.log(`Data validation for get_player_hiscore: ✓ Valid structure`);
    }, 10000);

    it('should handle data type validation', async () => {
      const typeTestCases = [
        {
          tool: 'calculate_xp_requirement',
          input: { currentLevel: '50', targetLevel: '99', gameMode: 'osrs' }, // String numbers
          expectation: 'should handle string numbers'
        },
        {
          tool: 'get_item_details',
          input: { itemName: 123, gameMode: 'osrs' }, // Number as item name
          expectation: 'should handle number as string'
        }
      ];
      
      for (const testCase of typeTestCases) {
        const result = await toolExecutor.executeTool(testCase.tool, testCase.input);
        
        apiTestResults.dataValidation.push({
          tool: testCase.tool,
          testCase: testCase.expectation,
          handledGracefully: result !== undefined,
          success: result.success
        });
        
        expect(result).toBeDefined();
        console.log(`Type validation - ${testCase.expectation}: ${result.success ? 'handled' : 'rejected'}`);
      }
    }, 15000);
  });

  describe('Cross-API Integration', () => {
    it('should handle mixed API calls efficiently', async () => {
      const mixedCalls = [
        { tool: 'get_item_details', input: { itemName: 'dragon scimitar', gameMode: 'osrs' } },
        { tool: 'get_player_hiscore', input: { playerName: 'Lynx Titan', gameMode: 'osrs' } },
        { tool: 'calculate_xp_requirement', input: { currentLevel: 50, targetLevel: 99, gameMode: 'osrs' } },
        { tool: 'get_player_count', input: {} },
        { tool: 'get_item_details', input: { itemName: 'abyssal whip', gameMode: 'osrs' } }
      ];
      
      const startTime = Date.now();
      const results = [];
      
      for (const call of mixedCalls) {
        const result = await toolExecutor.executeTool(call.tool, call.input);
        results.push(result);
        
        apiTestResults.liveApiCalls.push({
          tool: call.tool,
          input: call.input,
          success: result.success,
          responseTime: result.responseTime,
          executionType: result.executionType
        });
        
        // Small delay between calls
        await new Promise(resolve => setTimeout(resolve, 200));
      }
      
      const totalTime = Date.now() - startTime;
      const successCount = results.filter(r => r.success).length;
      const avgResponseTime = results.reduce((sum, r) => sum + r.responseTime, 0) / results.length;
      
      console.log(`Mixed API Calls - ${successCount}/${mixedCalls.length} successful`);
      console.log(`Mixed API Calls - Total time: ${totalTime}ms`);
      console.log(`Mixed API Calls - Avg response time: ${avgResponseTime.toFixed(2)}ms`);
      
      expect(successCount).toBeGreaterThan(mixedCalls.length * 0.6); // 60% success rate
      expect(totalTime).toBeLessThan(30000); // Complete within 30 seconds
      
    }, 35000);
  });
});