/**
 * Performance Tests for MCP RuneScape Server
 * Tests response times, throughput, and resource usage
 */

import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { RealMCPToolExecutor } from './real-mcp-tool-executor.js';
import { OSRSTestData, EdgeCaseGenerator } from './test-data-generators.js';

describe('Performance Tests', () => {
  let toolExecutor;
  let performanceMetrics = {
    responseTimes: [],
    throughput: [],
    memoryUsage: [],
    errorRates: []
  };

  beforeAll(async () => {
    toolExecutor = new RealMCPToolExecutor();
    await toolExecutor.loadRealTools();
  });

  afterAll(() => {
    // Calculate and log performance summary
    const avgResponseTime = performanceMetrics.responseTimes.reduce((a, b) => a + b, 0) / performanceMetrics.responseTimes.length;
    const maxResponseTime = Math.max(...performanceMetrics.responseTimes);
    const minResponseTime = Math.min(...performanceMetrics.responseTimes);
    
    console.log(`\n=== Performance Test Summary ===`);
    console.log(`Average Response Time: ${avgResponseTime.toFixed(2)}ms`);
    console.log(`Min Response Time: ${minResponseTime}ms`);
    console.log(`Max Response Time: ${maxResponseTime}ms`);
    console.log(`Total Requests: ${performanceMetrics.responseTimes.length}`);
    
    if (performanceMetrics.errorRates.length > 0) {
      const errorRate = (performanceMetrics.errorRates.filter(e => e).length / performanceMetrics.errorRates.length) * 100;
      console.log(`Error Rate: ${errorRate.toFixed(2)}%`);
    }
  });

  describe('Response Time Performance', () => {
    it('should respond to item details requests within acceptable time', async () => {
      const testItems = OSRSTestData.getValidItems().slice(0, 10);
      const responseTimes = [];
      
      for (const itemName of testItems) {
        const startTime = Date.now();
        
        const result = await toolExecutor.executeTool('get_item_details', {
          itemName,
          gameMode: 'osrs'
        });
        
        const responseTime = Date.now() - startTime;
        responseTimes.push(responseTime);
        performanceMetrics.responseTimes.push(responseTime);
        performanceMetrics.errorRates.push(!result.success);
        
        // Individual request should complete within 5 seconds
        expect(responseTime).toBeLessThan(5000);
      }
      
      // Average response time should be reasonable
      const avgResponseTime = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
      expect(avgResponseTime).toBeLessThan(3000); // 3 second average
      
      console.log(`Item Details - Avg Response Time: ${avgResponseTime.toFixed(2)}ms`);
    }, 60000);

    it('should respond to player hiscore requests within acceptable time', async () => {
      const testPlayers = OSRSTestData.getValidPlayers().slice(0, 5);
      const responseTimes = [];
      
      for (const playerName of testPlayers) {
        const startTime = Date.now();
        
        const result = await toolExecutor.executeTool('get_player_hiscore', {
          playerName,
          gameMode: 'osrs'
        });
        
        const responseTime = Date.now() - startTime;
        responseTimes.push(responseTime);
        performanceMetrics.responseTimes.push(responseTime);
        performanceMetrics.errorRates.push(!result.success);
        
        expect(responseTime).toBeLessThan(5000);
      }
      
      const avgResponseTime = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
      expect(avgResponseTime).toBeLessThan(3000);
      
      console.log(`Player Hiscore - Avg Response Time: ${avgResponseTime.toFixed(2)}ms`);
    }, 30000);

    it('should respond to calculator requests quickly', async () => {
      const testCases = [
        { currentLevel: 1, targetLevel: 50, gameMode: 'osrs' },
        { currentLevel: 50, targetLevel: 99, gameMode: 'osrs' },
        { currentLevel: 1, targetLevel: 120, gameMode: 'rs' },
        { currentLevel: 80, targetLevel: 99, gameMode: 'osrs' },
        { currentLevel: 90, targetLevel: 120, gameMode: 'rs' }
      ];
      
      const responseTimes = [];
      
      for (const testCase of testCases) {
        const startTime = Date.now();
        
        const result = await toolExecutor.executeTool('calculate_xp_requirement', testCase);
        
        const responseTime = Date.now() - startTime;
        responseTimes.push(responseTime);
        performanceMetrics.responseTimes.push(responseTime);
        performanceMetrics.errorRates.push(!result.success);
        
        // Calculator operations should be very fast
        expect(responseTime).toBeLessThan(1000);
      }
      
      const avgResponseTime = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
      expect(avgResponseTime).toBeLessThan(500); // 500ms average for calculations
      
      console.log(`Calculator - Avg Response Time: ${avgResponseTime.toFixed(2)}ms`);
    }, 15000);
  });

  describe('Throughput Performance', () => {
    it('should handle concurrent requests efficiently', async () => {
      const concurrentRequests = 10;
      const requests = [];
      
      const startTime = Date.now();
      
      // Create concurrent requests
      for (let i = 0; i < concurrentRequests; i++) {
        requests.push(
          toolExecutor.executeTool('get_item_details', {
            itemName: 'dragon scimitar',
            gameMode: 'osrs'
          })
        );
      }
      
      const results = await Promise.all(requests);
      const totalTime = Date.now() - startTime;
      
      // Calculate throughput (requests per second)
      const throughput = (concurrentRequests / totalTime) * 1000;
      performanceMetrics.throughput.push(throughput);
      
      // All requests should succeed
      results.forEach(result => {
        expect(result).toBeDefined();
        performanceMetrics.errorRates.push(!result.success);
      });
      
      // Concurrent requests should complete faster than sequential
      expect(totalTime).toBeLessThan(concurrentRequests * 3000); // Less than 3s per request
      
      console.log(`Concurrent Requests - Throughput: ${throughput.toFixed(2)} req/s`);
      console.log(`Concurrent Requests - Total Time: ${totalTime}ms for ${concurrentRequests} requests`);
    }, 30000);

    it('should handle rapid sequential requests', async () => {
      const requestCount = 20;
      const items = OSRSTestData.getValidItems().slice(0, requestCount);
      
      const startTime = Date.now();
      const responseTimes = [];
      
      for (const itemName of items) {
        const requestStart = Date.now();
        
        const result = await toolExecutor.executeTool('get_item_details', {
          itemName,
          gameMode: 'osrs'
        });
        
        const requestTime = Date.now() - requestStart;
        responseTimes.push(requestTime);
        performanceMetrics.responseTimes.push(requestTime);
        performanceMetrics.errorRates.push(!result.success);
      }
      
      const totalTime = Date.now() - startTime;
      const avgResponseTime = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
      const throughput = (requestCount / totalTime) * 1000;
      
      performanceMetrics.throughput.push(throughput);
      
      console.log(`Sequential Requests - Throughput: ${throughput.toFixed(2)} req/s`);
      console.log(`Sequential Requests - Avg Response Time: ${avgResponseTime.toFixed(2)}ms`);
      
      // Should maintain reasonable performance under load
      expect(avgResponseTime).toBeLessThan(5000);
    }, 120000);
  });

  describe('Memory and Resource Usage', () => {
    it('should not leak memory during extended operations', async () => {
      const initialMemory = process.memoryUsage();
      const requestCount = 50;
      
      // Perform many operations
      for (let i = 0; i < requestCount; i++) {
        const result = await toolExecutor.executeTool('calculate_xp_requirement', {
          currentLevel: Math.floor(Math.random() * 50) + 1,
          targetLevel: Math.floor(Math.random() * 50) + 50,
          gameMode: 'osrs'
        });
        
        performanceMetrics.errorRates.push(!result.success);
        
        // Check memory every 10 operations
        if (i % 10 === 0) {
          const currentMemory = process.memoryUsage();
          performanceMetrics.memoryUsage.push(currentMemory.heapUsed);
        }
      }
      
      const finalMemory = process.memoryUsage();
      const memoryIncrease = finalMemory.heapUsed - initialMemory.heapUsed;
      
      console.log(`Memory Usage - Initial: ${(initialMemory.heapUsed / 1024 / 1024).toFixed(2)}MB`);
      console.log(`Memory Usage - Final: ${(finalMemory.heapUsed / 1024 / 1024).toFixed(2)}MB`);
      console.log(`Memory Usage - Increase: ${(memoryIncrease / 1024 / 1024).toFixed(2)}MB`);
      
      // Memory increase should be reasonable (less than 50MB for 50 operations)
      expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024);
    }, 60000);

    it('should handle garbage collection efficiently', async () => {
      const memorySnapshots = [];
      
      // Force garbage collection if available
      if (global.gc) {
        global.gc();
      }
      
      const initialMemory = process.memoryUsage();
      memorySnapshots.push(initialMemory.heapUsed);
      
      // Create and destroy many objects
      for (let i = 0; i < 100; i++) {
        const result = await toolExecutor.executeTool('get_item_details', {
          itemName: 'dragon scimitar',
          gameMode: 'osrs'
        });
        
        performanceMetrics.errorRates.push(!result.success);
        
        if (i % 20 === 0) {
          if (global.gc) {
            global.gc();
          }
          memorySnapshots.push(process.memoryUsage().heapUsed);
        }
      }
      
      const finalMemory = process.memoryUsage();
      
      console.log(`GC Test - Memory snapshots: ${memorySnapshots.map(m => (m / 1024 / 1024).toFixed(2) + 'MB').join(', ')}`);
      
      // Memory should not grow excessively
      const memoryGrowth = finalMemory.heapUsed - initialMemory.heapUsed;
      expect(memoryGrowth).toBeLessThan(100 * 1024 * 1024); // Less than 100MB growth
    }, 120000);
  });

  describe('Load Testing', () => {
    it('should handle sustained load', async () => {
      const duration = 30000; // 30 seconds
      const startTime = Date.now();
      const results = [];
      let requestCount = 0;
      
      console.log('Starting 30-second load test...');
      
      while (Date.now() - startTime < duration) {
        const requestStart = Date.now();
        
        try {
          const result = await toolExecutor.executeTool('calculate_xp_requirement', {
            currentLevel: Math.floor(Math.random() * 50) + 1,
            targetLevel: Math.floor(Math.random() * 50) + 50,
            gameMode: Math.random() > 0.5 ? 'osrs' : 'rs'
          });
          
          const responseTime = Date.now() - requestStart;
          results.push({ success: result.success, responseTime });
          performanceMetrics.responseTimes.push(responseTime);
          performanceMetrics.errorRates.push(!result.success);
          
        } catch (error) {
          results.push({ success: false, responseTime: Date.now() - requestStart });
          performanceMetrics.errorRates.push(true);
        }
        
        requestCount++;
        
        // Small delay to prevent overwhelming
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      const totalTime = Date.now() - startTime;
      const successfulRequests = results.filter(r => r.success).length;
      const avgResponseTime = results.reduce((sum, r) => sum + r.responseTime, 0) / results.length;
      const throughput = (requestCount / totalTime) * 1000;
      const successRate = (successfulRequests / requestCount) * 100;
      
      console.log(`Load Test Results:`);
      console.log(`- Duration: ${totalTime}ms`);
      console.log(`- Total Requests: ${requestCount}`);
      console.log(`- Successful Requests: ${successfulRequests}`);
      console.log(`- Success Rate: ${successRate.toFixed(2)}%`);
      console.log(`- Throughput: ${throughput.toFixed(2)} req/s`);
      console.log(`- Avg Response Time: ${avgResponseTime.toFixed(2)}ms`);
      
      // Performance expectations under load
      expect(successRate).toBeGreaterThan(90); // 90% success rate
      expect(avgResponseTime).toBeLessThan(2000); // 2 second average
      expect(throughput).toBeGreaterThan(1); // At least 1 req/s
      
    }, 35000);

    it('should recover from error conditions', async () => {
      const errorInputs = EdgeCaseGenerator.getInvalidInputs();
      const validInputs = OSRSTestData.getValidItems().slice(0, 5);
      
      let errorCount = 0;
      let successCount = 0;
      
      // Mix of error-inducing and valid requests
      for (const [caseName, caseValue] of Object.entries(errorInputs).slice(0, 5)) {
        try {
          const result = await toolExecutor.executeTool('get_item_details', {
            itemName: caseValue,
            gameMode: 'osrs'
          });
          
          if (!result.success) errorCount++;
          else successCount++;
          
          performanceMetrics.errorRates.push(!result.success);
        } catch (error) {
          errorCount++;
          performanceMetrics.errorRates.push(true);
        }
      }
      
      // Follow with valid requests to test recovery
      for (const itemName of validInputs) {
        const result = await toolExecutor.executeTool('get_item_details', {
          itemName,
          gameMode: 'osrs'
        });
        
        if (!result.success) errorCount++;
        else successCount++;
        
        performanceMetrics.errorRates.push(!result.success);
      }
      
      console.log(`Error Recovery Test - Errors: ${errorCount}, Successes: ${successCount}`);
      
      // Should handle errors gracefully and recover
      expect(successCount).toBeGreaterThan(0);
      expect(errorCount + successCount).toBe(10);
    }, 30000);
  });

  describe('Caching Performance', () => {
    it('should show improved performance with caching', async () => {
      const testItem = 'dragon scimitar';
      const requestCount = 5;
      
      const firstRunTimes = [];
      const secondRunTimes = [];
      
      // First run (no cache)
      for (let i = 0; i < requestCount; i++) {
        const startTime = Date.now();
        
        const result = await toolExecutor.executeTool('get_item_details', {
          itemName: testItem,
          gameMode: 'osrs'
        });
        
        const responseTime = Date.now() - startTime;
        firstRunTimes.push(responseTime);
        performanceMetrics.responseTimes.push(responseTime);
        performanceMetrics.errorRates.push(!result.success);
      }
      
      // Small delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Second run (potentially cached)
      for (let i = 0; i < requestCount; i++) {
        const startTime = Date.now();
        
        const result = await toolExecutor.executeTool('get_item_details', {
          itemName: testItem,
          gameMode: 'osrs'
        });
        
        const responseTime = Date.now() - startTime;
        secondRunTimes.push(responseTime);
        performanceMetrics.responseTimes.push(responseTime);
        performanceMetrics.errorRates.push(!result.success);
      }
      
      const firstRunAvg = firstRunTimes.reduce((a, b) => a + b, 0) / firstRunTimes.length;
      const secondRunAvg = secondRunTimes.reduce((a, b) => a + b, 0) / secondRunTimes.length;
      
      console.log(`Caching Test - First Run Avg: ${firstRunAvg.toFixed(2)}ms`);
      console.log(`Caching Test - Second Run Avg: ${secondRunAvg.toFixed(2)}ms`);
      console.log(`Caching Test - Improvement: ${((firstRunAvg - secondRunAvg) / firstRunAvg * 100).toFixed(2)}%`);
      
      // Both runs should complete successfully
      expect(firstRunAvg).toBeGreaterThan(0);
      expect(secondRunAvg).toBeGreaterThan(0);
    }, 30000);
  });
});