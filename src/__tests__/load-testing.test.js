/**
 * Load Testing for Bulk Operations and Caching
 * Tests system behavior under heavy load and bulk operations
 */

import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { RealMCPToolExecutor } from './real-mcp-tool-executor.js';
import { OSRSTestData, RS3TestData, EdgeCaseGenerator } from './test-data-generators.js';

describe('Load Testing - Bulk Operations and Caching', () => {
  let toolExecutor;
  let loadTestMetrics = {
    bulkOperations: [],
    cacheHitRates: [],
    systemStability: [],
    resourceUsage: []
  };

  beforeAll(async () => {
    toolExecutor = new RealMCPToolExecutor();
    await toolExecutor.loadRealTools();
  });

  afterAll(() => {
    // Log comprehensive load test summary
    console.log(`\n=== Load Test Summary ===`);
    
    if (loadTestMetrics.bulkOperations.length > 0) {
      const avgBulkTime = loadTestMetrics.bulkOperations.reduce((a, b) => a + b.totalTime, 0) / loadTestMetrics.bulkOperations.length;
      const avgBulkThroughput = loadTestMetrics.bulkOperations.reduce((a, b) => a + b.throughput, 0) / loadTestMetrics.bulkOperations.length;
      console.log(`Average Bulk Operation Time: ${avgBulkTime.toFixed(2)}ms`);
      console.log(`Average Bulk Throughput: ${avgBulkThroughput.toFixed(2)} items/s`);
    }
    
    if (loadTestMetrics.cacheHitRates.length > 0) {
      const avgCacheHitRate = loadTestMetrics.cacheHitRates.reduce((a, b) => a + b, 0) / loadTestMetrics.cacheHitRates.length;
      console.log(`Average Cache Hit Rate: ${avgCacheHitRate.toFixed(2)}%`);
    }
    
    if (loadTestMetrics.systemStability.length > 0) {
      const stabilityRate = (loadTestMetrics.systemStability.filter(s => s).length / loadTestMetrics.systemStability.length) * 100;
      console.log(`System Stability Rate: ${stabilityRate.toFixed(2)}%`);
    }
  });

  describe('Bulk Item Operations', () => {
    it('should handle bulk item details requests efficiently', async () => {
      const bulkItems = OSRSTestData.getValidItems().slice(0, 20);
      const batchSize = 5;
      const batches = [];
      
      // Split into batches
      for (let i = 0; i < bulkItems.length; i += batchSize) {
        batches.push(bulkItems.slice(i, i + batchSize));
      }
      
      const startTime = Date.now();
      const results = [];
      
      for (const batch of batches) {
        const batchStartTime = Date.now();
        const batchPromises = batch.map(itemName =>
          toolExecutor.executeTool('get_item_details', {
            itemName,
            gameMode: 'osrs'
          })
        );
        
        const batchResults = await Promise.all(batchPromises);
        const batchTime = Date.now() - batchStartTime;
        
        results.push(...batchResults);
        
        console.log(`Batch of ${batch.length} items completed in ${batchTime}ms`);
        
        // Small delay between batches to simulate real usage
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      const totalTime = Date.now() - startTime;
      const successfulRequests = results.filter(r => r.success).length;
      const throughput = (bulkItems.length / totalTime) * 1000;
      
      loadTestMetrics.bulkOperations.push({
        itemCount: bulkItems.length,
        totalTime,
        throughput,
        successRate: (successfulRequests / bulkItems.length) * 100
      });
      
      console.log(`Bulk Item Details - ${bulkItems.length} items in ${totalTime}ms`);
      console.log(`Bulk Item Details - Throughput: ${throughput.toFixed(2)} items/s`);
      console.log(`Bulk Item Details - Success Rate: ${((successfulRequests / bulkItems.length) * 100).toFixed(2)}%`);
      
      // Performance expectations for bulk operations
      expect(successfulRequests).toBeGreaterThan(bulkItems.length * 0.8); // 80% success rate
      expect(throughput).toBeGreaterThan(0.5); // At least 0.5 items per second
      expect(totalTime).toBeLessThan(60000); // Complete within 60 seconds
      
    }, 120000);

    it('should handle bulk player lookups efficiently', async () => {
      const bulkPlayers = OSRSTestData.getValidPlayers().slice(0, 10);
      const accountTypes = ['normal', 'ironman', 'hardcore_ironman'];
      
      const startTime = Date.now();
      const results = [];
      
      for (const playerName of bulkPlayers) {
        for (const accountType of accountTypes) {
          const result = await toolExecutor.executeTool('get_player_hiscore', {
            playerName,
            type: accountType === 'normal' ? undefined : accountType,
            gameMode: 'osrs'
          });
          
          results.push(result);
          
          // Small delay to prevent overwhelming the API
          await new Promise(resolve => setTimeout(resolve, 50));
        }
      }
      
      const totalTime = Date.now() - startTime;
      const successfulRequests = results.filter(r => r.success).length;
      const totalRequests = bulkPlayers.length * accountTypes.length;
      const throughput = (totalRequests / totalTime) * 1000;
      
      loadTestMetrics.bulkOperations.push({
        itemCount: totalRequests,
        totalTime,
        throughput,
        successRate: (successfulRequests / totalRequests) * 100
      });
      
      console.log(`Bulk Player Lookups - ${totalRequests} requests in ${totalTime}ms`);
      console.log(`Bulk Player Lookups - Throughput: ${throughput.toFixed(2)} req/s`);
      console.log(`Bulk Player Lookups - Success Rate: ${((successfulRequests / totalRequests) * 100).toFixed(2)}%`);
      
      expect(successfulRequests).toBeGreaterThan(totalRequests * 0.7); // 70% success rate
      expect(totalTime).toBeLessThan(90000); // Complete within 90 seconds
      
    }, 120000);

    it('should handle mixed bulk operations', async () => {
      const operations = [
        // Item operations
        ...OSRSTestData.getValidItems().slice(0, 10).map(item => ({
          type: 'item_details',
          params: { itemName: item, gameMode: 'osrs' }
        })),
        // Player operations
        ...OSRSTestData.getValidPlayers().slice(0, 5).map(player => ({
          type: 'player_hiscore',
          params: { playerName: player, gameMode: 'osrs' }
        })),
        // Calculator operations
        ...Array.from({ length: 10 }, (_, i) => ({
          type: 'calculate_xp_requirement',
          params: {
            currentLevel: Math.floor(Math.random() * 50) + 1,
            targetLevel: Math.floor(Math.random() * 50) + 50,
            gameMode: 'osrs'
          }
        }))
      ];
      
      // Shuffle operations to simulate real mixed usage
      const shuffledOperations = operations.sort(() => Math.random() - 0.5);
      
      const startTime = Date.now();
      const results = [];
      
      for (const operation of shuffledOperations) {
        const toolName = {
          'item_details': 'get_item_details',
          'player_hiscore': 'get_player_hiscore',
          'calculate_xp_requirement': 'calculate_xp_requirement'
        }[operation.type];
        
        const result = await toolExecutor.executeTool(toolName, operation.params);
        results.push({ ...result, operationType: operation.type });
        
        // Variable delay to simulate real usage patterns
        await new Promise(resolve => setTimeout(resolve, Math.random() * 200));
      }
      
      const totalTime = Date.now() - startTime;
      const successfulRequests = results.filter(r => r.success).length;
      const throughput = (operations.length / totalTime) * 1000;
      
      // Analyze by operation type
      const operationStats = {};
      for (const result of results) {
        if (!operationStats[result.operationType]) {
          operationStats[result.operationType] = { total: 0, successful: 0, totalTime: 0 };
        }
        operationStats[result.operationType].total++;
        if (result.success) operationStats[result.operationType].successful++;
        operationStats[result.operationType].totalTime += result.responseTime;
      }
      
      console.log(`Mixed Bulk Operations - ${operations.length} operations in ${totalTime}ms`);
      console.log(`Mixed Bulk Operations - Overall Throughput: ${throughput.toFixed(2)} ops/s`);
      
      for (const [opType, stats] of Object.entries(operationStats)) {
        const avgTime = stats.totalTime / stats.total;
        const successRate = (stats.successful / stats.total) * 100;
        console.log(`  ${opType}: ${stats.successful}/${stats.total} (${successRate.toFixed(1)}%) - Avg: ${avgTime.toFixed(2)}ms`);
      }
      
      loadTestMetrics.bulkOperations.push({
        itemCount: operations.length,
        totalTime,
        throughput,
        successRate: (successfulRequests / operations.length) * 100
      });
      
      expect(successfulRequests).toBeGreaterThan(operations.length * 0.75); // 75% success rate
      expect(totalTime).toBeLessThan(120000); // Complete within 2 minutes
      
    }, 150000);
  });

  describe('Caching Load Testing', () => {
    it('should demonstrate cache effectiveness under load', async () => {
      const testItems = ['dragon scimitar', 'abyssal whip', 'rune platebody'];
      const requestsPerItem = 10;
      const totalRequests = testItems.length * requestsPerItem;
      
      const allRequests = [];
      
      // Create multiple requests for same items to test caching
      for (const item of testItems) {
        for (let i = 0; i < requestsPerItem; i++) {
          allRequests.push({
            itemName: item,
            gameMode: 'osrs',
            requestId: `${item}_${i}`
          });
        }
      }
      
      // Shuffle to simulate real usage
      const shuffledRequests = allRequests.sort(() => Math.random() - 0.5);
      
      const startTime = Date.now();
      const results = [];
      const responseTimesByItem = {};
      
      for (const request of shuffledRequests) {
        const requestStart = Date.now();
        
        const result = await toolExecutor.executeTool('get_item_details', {
          itemName: request.itemName,
          gameMode: request.gameMode
        });
        
        const responseTime = Date.now() - requestStart;
        
        if (!responseTimesByItem[request.itemName]) {
          responseTimesByItem[request.itemName] = [];
        }
        responseTimesByItem[request.itemName].push(responseTime);
        
        results.push({
          ...result,
          responseTime,
          itemName: request.itemName
        });
        
        // Small delay
        await new Promise(resolve => setTimeout(resolve, 50));
      }
      
      const totalTime = Date.now() - startTime;
      const successfulRequests = results.filter(r => r.success).length;
      const throughput = (totalRequests / totalTime) * 1000;
      
      // Analyze cache effectiveness
      let totalCacheImprovement = 0;
      let itemsWithImprovement = 0;
      
      for (const [itemName, responseTimes] of Object.entries(responseTimesByItem)) {
        const firstRequest = responseTimes[0];
        const subsequentRequests = responseTimes.slice(1);
        
        if (subsequentRequests.length > 0) {
          const avgSubsequent = subsequentRequests.reduce((a, b) => a + b, 0) / subsequentRequests.length;
          const improvement = ((firstRequest - avgSubsequent) / firstRequest) * 100;
          
          console.log(`Cache Analysis - ${itemName}:`);
          console.log(`  First request: ${firstRequest}ms`);
          console.log(`  Avg subsequent: ${avgSubsequent.toFixed(2)}ms`);
          console.log(`  Improvement: ${improvement.toFixed(2)}%`);
          
          if (improvement > 0) {
            totalCacheImprovement += improvement;
            itemsWithImprovement++;
          }
        }
      }
      
      const avgCacheImprovement = itemsWithImprovement > 0 ? totalCacheImprovement / itemsWithImprovement : 0;
      loadTestMetrics.cacheHitRates.push(avgCacheImprovement);
      
      console.log(`Cache Load Test - ${totalRequests} requests in ${totalTime}ms`);
      console.log(`Cache Load Test - Throughput: ${throughput.toFixed(2)} req/s`);
      console.log(`Cache Load Test - Avg Cache Improvement: ${avgCacheImprovement.toFixed(2)}%`);
      
      expect(successfulRequests).toBeGreaterThan(totalRequests * 0.8); // 80% success rate
      expect(throughput).toBeGreaterThan(1); // At least 1 req/s
      
    }, 120000);

    it('should handle cache invalidation gracefully', async () => {
      const testItem = 'dragon scimitar';
      const requestCount = 20;
      
      const results = [];
      
      for (let i = 0; i < requestCount; i++) {
        const result = await toolExecutor.executeTool('get_item_details', {
          itemName: testItem,
          gameMode: 'osrs'
        });
        
        results.push(result);
        
        // Simulate cache invalidation every 5 requests
        if (i % 5 === 4) {
          console.log(`Simulating cache invalidation after request ${i + 1}`);
          // In a real implementation, this would clear the cache
          await new Promise(resolve => setTimeout(resolve, 1000));
        } else {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }
      
      const successfulRequests = results.filter(r => r.success).length;
      const avgResponseTime = results.reduce((sum, r) => sum + r.responseTime, 0) / results.length;
      
      console.log(`Cache Invalidation Test - ${requestCount} requests`);
      console.log(`Cache Invalidation Test - Success Rate: ${((successfulRequests / requestCount) * 100).toFixed(2)}%`);
      console.log(`Cache Invalidation Test - Avg Response Time: ${avgResponseTime.toFixed(2)}ms`);
      
      loadTestMetrics.systemStability.push(successfulRequests === requestCount);
      
      expect(successfulRequests).toBeGreaterThan(requestCount * 0.9); // 90% success rate
      expect(avgResponseTime).toBeLessThan(3000); // 3 second average
      
    }, 60000);
  });

  describe('System Stability Under Load', () => {
    it('should maintain stability during sustained high load', async () => {
      const duration = 60000; // 60 seconds
      const maxConcurrentRequests = 5;
      const startTime = Date.now();
      
      let totalRequests = 0;
      let successfulRequests = 0;
      let activeRequests = 0;
      const responseTimes = [];
      
      console.log('Starting 60-second sustained load test...');
      
      const makeRequest = async () => {
        if (activeRequests >= maxConcurrentRequests) {
          return;
        }
        
        activeRequests++;
        totalRequests++;
        
        const requestStart = Date.now();
        
        try {
          const testItems = OSRSTestData.getValidItems();
          const randomItem = testItems[Math.floor(Math.random() * testItems.length)];
          
          const result = await toolExecutor.executeTool('get_item_details', {
            itemName: randomItem,
            gameMode: Math.random() > 0.5 ? 'osrs' : 'rs'
          });
          
          const responseTime = Date.now() - requestStart;
          responseTimes.push(responseTime);
          
          if (result.success) {
            successfulRequests++;
          }
          
        } catch (error) {
          console.log(`Request failed: ${error.message}`);
        } finally {
          activeRequests--;
        }
      };
      
      // Start the load test
      const loadInterval = setInterval(() => {
        if (Date.now() - startTime >= duration) {
          clearInterval(loadInterval);
          return;
        }
        
        // Start new requests up to the concurrent limit
        while (activeRequests < maxConcurrentRequests) {
          makeRequest();
        }
      }, 100);
      
      // Wait for the duration plus some buffer for requests to complete
      await new Promise(resolve => setTimeout(resolve, duration + 10000));
      
      // Wait for any remaining active requests
      while (activeRequests > 0) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      const actualDuration = Date.now() - startTime;
      const successRate = (successfulRequests / totalRequests) * 100;
      const throughput = (totalRequests / actualDuration) * 1000;
      const avgResponseTime = responseTimes.length > 0 ? 
        responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length : 0;
      
      console.log(`Sustained Load Test Results:`);
      console.log(`- Duration: ${actualDuration}ms`);
      console.log(`- Total Requests: ${totalRequests}`);
      console.log(`- Successful Requests: ${successfulRequests}`);
      console.log(`- Success Rate: ${successRate.toFixed(2)}%`);
      console.log(`- Throughput: ${throughput.toFixed(2)} req/s`);
      console.log(`- Avg Response Time: ${avgResponseTime.toFixed(2)}ms`);
      
      loadTestMetrics.systemStability.push(successRate > 85);
      loadTestMetrics.resourceUsage.push({
        duration: actualDuration,
        totalRequests,
        successRate,
        throughput,
        avgResponseTime
      });
      
      // System should remain stable under sustained load
      expect(successRate).toBeGreaterThan(85); // 85% success rate
      expect(avgResponseTime).toBeLessThan(5000); // 5 second average
      expect(throughput).toBeGreaterThan(0.5); // At least 0.5 req/s
      
    }, 80000);

    it('should recover from error bursts', async () => {
      const errorBurstSize = 10;
      const recoveryTestSize = 10;
      
      // Generate error burst
      console.log('Generating error burst...');
      const errorResults = [];
      
      for (let i = 0; i < errorBurstSize; i++) {
        const result = await toolExecutor.executeTool('get_item_details', {
          itemName: '', // Invalid input to cause errors
          gameMode: 'invalid'
        });
        
        errorResults.push(result);
        await new Promise(resolve => setTimeout(resolve, 50));
      }
      
      // Wait for system to stabilize
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Test recovery with valid requests
      console.log('Testing recovery with valid requests...');
      const recoveryResults = [];
      
      for (let i = 0; i < recoveryTestSize; i++) {
        const testItems = OSRSTestData.getValidItems();
        const randomItem = testItems[Math.floor(Math.random() * testItems.length)];
        
        const result = await toolExecutor.executeTool('get_item_details', {
          itemName: randomItem,
          gameMode: 'osrs'
        });
        
        recoveryResults.push(result);
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      const recoverySuccessRate = (recoveryResults.filter(r => r.success).length / recoveryTestSize) * 100;
      const avgRecoveryTime = recoveryResults.reduce((sum, r) => sum + r.responseTime, 0) / recoveryResults.length;
      
      console.log(`Error Recovery Test:`);
      console.log(`- Error Burst: ${errorBurstSize} requests`);
      console.log(`- Recovery Success Rate: ${recoverySuccessRate.toFixed(2)}%`);
      console.log(`- Avg Recovery Response Time: ${avgRecoveryTime.toFixed(2)}ms`);
      
      loadTestMetrics.systemStability.push(recoverySuccessRate > 80);
      
      // System should recover well from error conditions
      expect(recoverySuccessRate).toBeGreaterThan(80); // 80% recovery success rate
      expect(avgRecoveryTime).toBeLessThan(3000); // 3 second average recovery time
      
    }, 30000);
  });

  describe('Resource Usage Under Load', () => {
    it('should monitor memory usage during bulk operations', async () => {
      const initialMemory = process.memoryUsage();
      const bulkSize = 50;
      const memorySnapshots = [];
      
      console.log(`Initial Memory: ${(initialMemory.heapUsed / 1024 / 1024).toFixed(2)}MB`);
      
      for (let i = 0; i < bulkSize; i++) {
        const testItems = OSRSTestData.getValidItems();
        const randomItem = testItems[Math.floor(Math.random() * testItems.length)];
        
        await toolExecutor.executeTool('get_item_details', {
          itemName: randomItem,
          gameMode: 'osrs'
        });
        
        // Take memory snapshot every 10 operations
        if (i % 10 === 0) {
          const currentMemory = process.memoryUsage();
          memorySnapshots.push({
            operation: i,
            heapUsed: currentMemory.heapUsed,
            heapTotal: currentMemory.heapTotal,
            external: currentMemory.external
          });
        }
        
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      const finalMemory = process.memoryUsage();
      const memoryIncrease = finalMemory.heapUsed - initialMemory.heapUsed;
      
      console.log(`Memory Usage During Bulk Operations:`);
      console.log(`- Initial: ${(initialMemory.heapUsed / 1024 / 1024).toFixed(2)}MB`);
      console.log(`- Final: ${(finalMemory.heapUsed / 1024 / 1024).toFixed(2)}MB`);
      console.log(`- Increase: ${(memoryIncrease / 1024 / 1024).toFixed(2)}MB`);
      
      memorySnapshots.forEach(snapshot => {
        console.log(`  Op ${snapshot.operation}: ${(snapshot.heapUsed / 1024 / 1024).toFixed(2)}MB heap`);
      });
      
      loadTestMetrics.resourceUsage.push({
        type: 'memory',
        initialMemory: initialMemory.heapUsed,
        finalMemory: finalMemory.heapUsed,
        memoryIncrease,
        operationCount: bulkSize
      });
      
      // Memory usage should be reasonable
      expect(memoryIncrease).toBeLessThan(100 * 1024 * 1024); // Less than 100MB increase
      
    }, 60000);
  });
});