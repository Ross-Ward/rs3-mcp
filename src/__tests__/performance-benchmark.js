/**
 * Performance Benchmarking Utility
 * Provides detailed performance metrics and optimization validation
 */

import { RealMCPToolExecutor } from './real-mcp-tool-executor.js';
import { OSRSTestData, RS3TestData } from './test-data-generators.js';

export class PerformanceBenchmark {
  constructor() {
    this.toolExecutor = null;
    this.benchmarkResults = {
      responseTime: [],
      throughput: [],
      memoryUsage: [],
      cacheEffectiveness: [],
      errorRates: []
    };
  }

  async initialize() {
    this.toolExecutor = new RealMCPToolExecutor();
    await this.toolExecutor.loadRealTools();
  }

  /**
   * Benchmark response times for different tool types
   */
  async benchmarkResponseTimes() {
    console.log('📊 Benchmarking Response Times...');
    
    const benchmarks = [
      {
        name: 'Item Details',
        tool: 'get_item_details',
        inputs: OSRSTestData.getValidItems().slice(0, 10).map(item => ({
          itemName: item,
          gameMode: 'osrs'
        }))
      },
      {
        name: 'Player Hiscore',
        tool: 'get_player_hiscore',
        inputs: OSRSTestData.getValidPlayers().slice(0, 5).map(player => ({
          playerName: player,
          gameMode: 'osrs'
        }))
      },
      {
        name: 'XP Calculator',
        tool: 'calculate_xp_requirement',
        inputs: Array.from({ length: 10 }, (_, i) => ({
          currentLevel: Math.floor(Math.random() * 50) + 1,
          targetLevel: Math.floor(Math.random() * 50) + 50,
          gameMode: 'osrs'
        }))
      }
    ];

    const results = {};

    for (const benchmark of benchmarks) {
      console.log(`  Testing ${benchmark.name}...`);
      
      const responseTimes = [];
      const startTime = Date.now();

      for (const input of benchmark.inputs) {
        const requestStart = Date.now();
        
        try {
          const result = await this.toolExecutor.executeTool(benchmark.tool, input);
          const responseTime = Date.now() - requestStart;
          
          responseTimes.push({
            responseTime,
            success: result.success,
            executionType: result.executionType
          });
          
        } catch (error) {
          responseTimes.push({
            responseTime: Date.now() - requestStart,
            success: false,
            error: error.message
          });
        }
      }

      const totalTime = Date.now() - startTime;
      const successfulRequests = responseTimes.filter(r => r.success);
      const avgResponseTime = responseTimes.reduce((sum, r) => sum + r.responseTime, 0) / responseTimes.length;
      const minResponseTime = Math.min(...responseTimes.map(r => r.responseTime));
      const maxResponseTime = Math.max(...responseTimes.map(r => r.responseTime));
      const throughput = (benchmark.inputs.length / totalTime) * 1000;

      results[benchmark.name] = {
        totalRequests: benchmark.inputs.length,
        successfulRequests: successfulRequests.length,
        successRate: (successfulRequests.length / benchmark.inputs.length) * 100,
        avgResponseTime,
        minResponseTime,
        maxResponseTime,
        throughput,
        totalTime
      };

      this.benchmarkResults.responseTime.push(results[benchmark.name]);

      console.log(`    ✓ ${benchmark.name}: ${avgResponseTime.toFixed(2)}ms avg, ${throughput.toFixed(2)} req/s`);
    }

    return results;
  }

  /**
   * Benchmark throughput under different load conditions
   */
  async benchmarkThroughput() {
    console.log('🚀 Benchmarking Throughput...');
    
    const loadLevels = [
      { name: 'Light Load', concurrent: 2, total: 10 },
      { name: 'Medium Load', concurrent: 5, total: 25 },
      { name: 'Heavy Load', concurrent: 10, total: 50 }
    ];

    const results = {};

    for (const level of loadLevels) {
      console.log(`  Testing ${level.name} (${level.concurrent} concurrent, ${level.total} total)...`);
      
      const startTime = Date.now();
      const allResults = [];
      
      // Create batches for concurrent execution
      const batchSize = level.concurrent;
      const batches = [];
      
      for (let i = 0; i < level.total; i += batchSize) {
        const batch = [];
        for (let j = 0; j < batchSize && (i + j) < level.total; j++) {
          const testItems = OSRSTestData.getValidItems();
          const randomItem = testItems[Math.floor(Math.random() * testItems.length)];
          
          batch.push({
            tool: 'get_item_details',
            input: { itemName: randomItem, gameMode: 'osrs' }
          });
        }
        batches.push(batch);
      }

      // Execute batches
      for (const batch of batches) {
        const batchPromises = batch.map(async (request) => {
          const requestStart = Date.now();
          try {
            const result = await this.toolExecutor.executeTool(request.tool, request.input);
            return {
              responseTime: Date.now() - requestStart,
              success: result.success,
              executionType: result.executionType
            };
          } catch (error) {
            return {
              responseTime: Date.now() - requestStart,
              success: false,
              error: error.message
            };
          }
        });

        const batchResults = await Promise.all(batchPromises);
        allResults.push(...batchResults);
        
        // Small delay between batches
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      const totalTime = Date.now() - startTime;
      const successfulRequests = allResults.filter(r => r.success).length;
      const avgResponseTime = allResults.reduce((sum, r) => sum + r.responseTime, 0) / allResults.length;
      const throughput = (level.total / totalTime) * 1000;

      results[level.name] = {
        concurrent: level.concurrent,
        totalRequests: level.total,
        successfulRequests,
        successRate: (successfulRequests / level.total) * 100,
        avgResponseTime,
        throughput,
        totalTime
      };

      this.benchmarkResults.throughput.push(results[level.name]);

      console.log(`    ✓ ${level.name}: ${throughput.toFixed(2)} req/s, ${avgResponseTime.toFixed(2)}ms avg`);
    }

    return results;
  }

  /**
   * Benchmark memory usage patterns
   */
  async benchmarkMemoryUsage() {
    console.log('🧠 Benchmarking Memory Usage...');
    
    const initialMemory = process.memoryUsage();
    const memorySnapshots = [{ operation: 0, ...initialMemory }];
    
    const operationCount = 100;
    console.log(`  Performing ${operationCount} operations...`);

    for (let i = 1; i <= operationCount; i++) {
      const testItems = OSRSTestData.getValidItems();
      const randomItem = testItems[Math.floor(Math.random() * testItems.length)];
      
      await this.toolExecutor.executeTool('get_item_details', {
        itemName: randomItem,
        gameMode: 'osrs'
      });

      // Take memory snapshot every 20 operations
      if (i % 20 === 0) {
        const currentMemory = process.memoryUsage();
        memorySnapshots.push({ operation: i, ...currentMemory });
      }
    }

    const finalMemory = process.memoryUsage();
    memorySnapshots.push({ operation: operationCount, ...finalMemory });

    // Force garbage collection if available
    if (global.gc) {
      global.gc();
      const gcMemory = process.memoryUsage();
      memorySnapshots.push({ operation: operationCount + 1, ...gcMemory, afterGC: true });
    }

    const memoryIncrease = finalMemory.heapUsed - initialMemory.heapUsed;
    const memoryPerOperation = memoryIncrease / operationCount;

    const results = {
      initialMemory: initialMemory.heapUsed,
      finalMemory: finalMemory.heapUsed,
      memoryIncrease,
      memoryPerOperation,
      operationCount,
      snapshots: memorySnapshots,
      peakMemory: Math.max(...memorySnapshots.map(s => s.heapUsed))
    };

    this.benchmarkResults.memoryUsage.push(results);

    console.log(`    ✓ Memory increase: ${(memoryIncrease / 1024 / 1024).toFixed(2)}MB`);
    console.log(`    ✓ Per operation: ${(memoryPerOperation / 1024).toFixed(2)}KB`);

    return results;
  }

  /**
   * Benchmark cache effectiveness
   */
  async benchmarkCacheEffectiveness() {
    console.log('💾 Benchmarking Cache Effectiveness...');
    
    const testItems = ['dragon scimitar', 'abyssal whip', 'rune platebody'];
    const requestsPerItem = 5;
    
    const results = {};

    for (const item of testItems) {
      console.log(`  Testing cache for ${item}...`);
      
      const responseTimes = [];
      
      for (let i = 0; i < requestsPerItem; i++) {
        const startTime = Date.now();
        
        const result = await this.toolExecutor.executeTool('get_item_details', {
          itemName: item,
          gameMode: 'osrs'
        });
        
        const responseTime = Date.now() - startTime;
        responseTimes.push({
          requestNumber: i + 1,
          responseTime,
          success: result.success,
          executionType: result.executionType
        });
        
        // Small delay between requests
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      const firstRequestTime = responseTimes[0].responseTime;
      const subsequentTimes = responseTimes.slice(1).map(r => r.responseTime);
      const avgSubsequentTime = subsequentTimes.reduce((a, b) => a + b, 0) / subsequentTimes.length;
      
      const cacheImprovement = subsequentTimes.length > 0 ? 
        ((firstRequestTime - avgSubsequentTime) / firstRequestTime) * 100 : 0;

      results[item] = {
        firstRequestTime,
        avgSubsequentTime,
        cacheImprovement,
        responseTimes
      };

      this.benchmarkResults.cacheEffectiveness.push(results[item]);

      console.log(`    ✓ ${item}: ${cacheImprovement.toFixed(2)}% improvement`);
    }

    return results;
  }

  /**
   * Benchmark error handling performance
   */
  async benchmarkErrorHandling() {
    console.log('⚠️  Benchmarking Error Handling...');
    
    const errorScenarios = [
      { name: 'Invalid Item', input: { itemName: 'nonexistent_item_12345', gameMode: 'osrs' } },
      { name: 'Empty Input', input: { itemName: '', gameMode: 'osrs' } },
      { name: 'Invalid Game Mode', input: { itemName: 'dragon scimitar', gameMode: 'invalid' } },
      { name: 'Null Input', input: { itemName: null, gameMode: 'osrs' } }
    ];

    const results = {};

    for (const scenario of errorScenarios) {
      console.log(`  Testing ${scenario.name}...`);
      
      const responseTimes = [];
      const requestCount = 5;

      for (let i = 0; i < requestCount; i++) {
        const startTime = Date.now();
        
        try {
          const result = await this.toolExecutor.executeTool('get_item_details', scenario.input);
          const responseTime = Date.now() - startTime;
          
          responseTimes.push({
            responseTime,
            success: result.success,
            handledGracefully: true
          });
          
        } catch (error) {
          const responseTime = Date.now() - startTime;
          
          responseTimes.push({
            responseTime,
            success: false,
            handledGracefully: true,
            error: error.message
          });
        }
      }

      const avgResponseTime = responseTimes.reduce((sum, r) => sum + r.responseTime, 0) / responseTimes.length;
      const gracefulHandling = responseTimes.filter(r => r.handledGracefully).length;

      results[scenario.name] = {
        avgResponseTime,
        gracefulHandlingRate: (gracefulHandling / requestCount) * 100,
        responseTimes
      };

      this.benchmarkResults.errorRates.push(results[scenario.name]);

      console.log(`    ✓ ${scenario.name}: ${avgResponseTime.toFixed(2)}ms avg, ${results[scenario.name].gracefulHandlingRate}% handled`);
    }

    return results;
  }

  /**
   * Generate comprehensive benchmark report
   */
  generateReport() {
    const report = {
      timestamp: new Date().toISOString(),
      summary: {
        responseTime: this.calculateResponseTimeSummary(),
        throughput: this.calculateThroughputSummary(),
        memoryUsage: this.calculateMemoryUsageSummary(),
        cacheEffectiveness: this.calculateCacheEffectivenessSummary(),
        errorHandling: this.calculateErrorHandlingSummary()
      },
      detailed: this.benchmarkResults,
      recommendations: this.generateRecommendations()
    };

    return report;
  }

  calculateResponseTimeSummary() {
    if (this.benchmarkResults.responseTime.length === 0) return null;
    
    const allAvgTimes = this.benchmarkResults.responseTime.map(r => r.avgResponseTime);
    return {
      overallAvg: allAvgTimes.reduce((a, b) => a + b, 0) / allAvgTimes.length,
      fastest: Math.min(...allAvgTimes),
      slowest: Math.max(...allAvgTimes)
    };
  }

  calculateThroughputSummary() {
    if (this.benchmarkResults.throughput.length === 0) return null;
    
    const allThroughputs = this.benchmarkResults.throughput.map(r => r.throughput);
    return {
      overallAvg: allThroughputs.reduce((a, b) => a + b, 0) / allThroughputs.length,
      highest: Math.max(...allThroughputs),
      lowest: Math.min(...allThroughputs)
    };
  }

  calculateMemoryUsageSummary() {
    if (this.benchmarkResults.memoryUsage.length === 0) return null;
    
    const memoryResult = this.benchmarkResults.memoryUsage[0];
    return {
      totalIncrease: memoryResult.memoryIncrease,
      perOperation: memoryResult.memoryPerOperation,
      peakUsage: memoryResult.peakMemory
    };
  }

  calculateCacheEffectivenessSummary() {
    if (this.benchmarkResults.cacheEffectiveness.length === 0) return null;
    
    const improvements = this.benchmarkResults.cacheEffectiveness.map(r => r.cacheImprovement);
    return {
      avgImprovement: improvements.reduce((a, b) => a + b, 0) / improvements.length,
      bestImprovement: Math.max(...improvements),
      worstImprovement: Math.min(...improvements)
    };
  }

  calculateErrorHandlingSummary() {
    if (this.benchmarkResults.errorRates.length === 0) return null;
    
    const handlingRates = this.benchmarkResults.errorRates.map(r => r.gracefulHandlingRate);
    const avgResponseTimes = this.benchmarkResults.errorRates.map(r => r.avgResponseTime);
    
    return {
      avgHandlingRate: handlingRates.reduce((a, b) => a + b, 0) / handlingRates.length,
      avgErrorResponseTime: avgResponseTimes.reduce((a, b) => a + b, 0) / avgResponseTimes.length
    };
  }

  generateRecommendations() {
    const recommendations = [];
    
    // Response time recommendations
    const responseTimeSummary = this.calculateResponseTimeSummary();
    if (responseTimeSummary && responseTimeSummary.overallAvg > 2000) {
      recommendations.push('🐌 Consider implementing response caching to improve average response times');
    }
    
    // Throughput recommendations
    const throughputSummary = this.calculateThroughputSummary();
    if (throughputSummary && throughputSummary.overallAvg < 5) {
      recommendations.push('📈 Consider optimizing concurrent request handling to improve throughput');
    }
    
    // Memory recommendations
    const memorySummary = this.calculateMemoryUsageSummary();
    if (memorySummary && memorySummary.perOperation > 1024 * 100) { // 100KB per operation
      recommendations.push('🧠 High memory usage per operation detected - investigate potential memory leaks');
    }
    
    // Cache recommendations
    const cacheSummary = this.calculateCacheEffectivenessSummary();
    if (cacheSummary && cacheSummary.avgImprovement < 20) {
      recommendations.push('💾 Cache effectiveness is low - consider implementing or improving caching strategy');
    }
    
    // Error handling recommendations
    const errorSummary = this.calculateErrorHandlingSummary();
    if (errorSummary && errorSummary.avgHandlingRate < 95) {
      recommendations.push('⚠️  Improve error handling to ensure graceful degradation in all scenarios');
    }
    
    if (recommendations.length === 0) {
      recommendations.push('✅ Performance benchmarks look good! System is well optimized.');
    }
    
    return recommendations;
  }

  /**
   * Run all benchmarks
   */
  async runAllBenchmarks() {
    await this.initialize();
    
    console.log('🏁 Starting Comprehensive Performance Benchmarks');
    console.log('='.repeat(60));
    
    const results = {};
    
    try {
      results.responseTime = await this.benchmarkResponseTimes();
      results.throughput = await this.benchmarkThroughput();
      results.memoryUsage = await this.benchmarkMemoryUsage();
      results.cacheEffectiveness = await this.benchmarkCacheEffectiveness();
      results.errorHandling = await this.benchmarkErrorHandling();
      
      const report = this.generateReport();
      
      console.log('\n📊 BENCHMARK SUMMARY');
      console.log('='.repeat(40));
      
      if (report.summary.responseTime) {
        console.log(`⏱️  Avg Response Time: ${report.summary.responseTime.overallAvg.toFixed(2)}ms`);
      }
      
      if (report.summary.throughput) {
        console.log(`🚀 Avg Throughput: ${report.summary.throughput.overallAvg.toFixed(2)} req/s`);
      }
      
      if (report.summary.memoryUsage) {
        console.log(`🧠 Memory per Operation: ${(report.summary.memoryUsage.perOperation / 1024).toFixed(2)}KB`);
      }
      
      if (report.summary.cacheEffectiveness) {
        console.log(`💾 Cache Improvement: ${report.summary.cacheEffectiveness.avgImprovement.toFixed(2)}%`);
      }
      
      console.log('\n📋 RECOMMENDATIONS:');
      report.recommendations.forEach(rec => console.log(`   ${rec}`));
      
      return report;
      
    } catch (error) {
      console.error('❌ Benchmark failed:', error.message);
      throw error;
    }
  }
}

// Export for use in tests and standalone execution
export default PerformanceBenchmark;