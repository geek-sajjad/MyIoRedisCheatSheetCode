import { redisClient } from "../config/redis";
import { RedisBenchmarkResult } from "../types/redis";

async function performanceTest(): Promise<void> {
  try {
    console.log("⚡ Redis Performance Testing Example");
    console.log("=====================================");

    await redisClient.connect();
    await redisClient.flushdb();

    const redis = redisClient.getClient();

    // Performance testing utilities
    async function benchmarkOperation<T>(
      operation: () => Promise<T>,
      operationName: string,
      iterations: number = 1000
    ): Promise<RedisBenchmarkResult> {
      const startTime = Date.now();
      let errors = 0;

      for (let i = 0; i < iterations; i++) {
        try {
          await operation();
        } catch (error) {
          errors++;
        }
      }

      const endTime = Date.now();
      const totalTime = endTime - startTime;
      const operationsPerSecond = Math.round((iterations / totalTime) * 1000);
      const averageLatency = totalTime / iterations;

      return {
        operation: operationName,
        totalOperations: iterations,
        totalTime,
        operationsPerSecond,
        averageLatency,
        errors,
      };
    }

    // Basic operations performance
    console.log("\n📝 Basic Operations Performance:");

    const setResults = await benchmarkOperation(
      () => redis.set(`key:${Math.random()}`, "value"),
      "SET",
      10000
    );

    const getResults = await benchmarkOperation(
      () => redis.get(`key:${Math.floor(Math.random() * 1000)}`),
      "GET",
      10000
    );

    const incrResults = await benchmarkOperation(
      () => redis.incr("counter"),
      "INCR",
      10000
    );

    console.log("SET Results:", setResults);
    console.log("GET Results:", getResults);
    console.log("INCR Results:", incrResults);

    // Hash operations performance
    console.log("\n🗂️ Hash Operations Performance:");

    const hsetResults = await benchmarkOperation(
      () =>
        redis.hset(
          `hash:${Math.random()}`,
          "field1",
          "value1",
          "field2",
          "value2"
        ),
      "HSET",
      5000
    );

    const hgetResults = await benchmarkOperation(
      () => redis.hget(`hash:${Math.floor(Math.random() * 1000)}`, "field1"),
      "HGET",
      5000
    );

    const hgetallResults = await benchmarkOperation(
      () => redis.hgetall(`hash:${Math.floor(Math.random() * 1000)}`),
      "HGETALL",
      5000
    );

    console.log("HSET Results:", hsetResults);
    console.log("HGET Results:", hgetResults);
    console.log("HGETALL Results:", hgetallResults);

    // List operations performance
    console.log("\n📋 List Operations Performance:");

    const lpushResults = await benchmarkOperation(
      () => redis.lpush(`list:${Math.random()}`, "item1", "item2", "item3"),
      "LPUSH",
      3000
    );

    const lrangeResults = await benchmarkOperation(
      () => redis.lrange(`list:${Math.floor(Math.random() * 1000)}`, 0, 10),
      "LRANGE",
      3000
    );

    console.log("LPUSH Results:", lpushResults);
    console.log("LRANGE Results:", lrangeResults);

    // Set operations performance
    console.log("\n🔗 Set Operations Performance:");

    const saddResults = await benchmarkOperation(
      () => redis.sadd(`set:${Math.random()}`, "member1", "member2", "member3"),
      "SADD",
      3000
    );

    const smembersResults = await benchmarkOperation(
      () => redis.smembers(`set:${Math.floor(Math.random() * 1000)}`),
      "SMEMBERS",
      3000
    );

    console.log("SADD Results:", saddResults);
    console.log("SMEMBERS Results:", smembersResults);

    // Sorted set operations performance
    console.log("\n📊 Sorted Set Operations Performance:");

    const zaddResults = await benchmarkOperation(
      () => redis.zadd(`zset:${Math.random()}`, 100, "member1", 200, "member2"),
      "ZADD",
      3000
    );

    const zrangeResults = await benchmarkOperation(
      () => redis.zrange(`zset:${Math.floor(Math.random() * 1000)}`, 0, 10),
      "ZRANGE",
      3000
    );

    console.log("ZADD Results:", zaddResults);
    console.log("ZRANGE Results:", zrangeResults);

    // Pipeline performance
    console.log("\n🚀 Pipeline Performance:");

    const pipelineResults = await benchmarkOperation(
      async () => {
        const pipeline = redis.pipeline();

        for (let i = 0; i < 100; i++) {
          pipeline.set(`pipeline:${i}`, `value${i}`);
        }

        await pipeline.exec();
      },
      "PIPELINE (100 commands)",
      100
    );

    console.log("Pipeline Results:", pipelineResults);

    // Transaction performance
    console.log("\n🔄 Transaction Performance:");

    const transactionResults = await benchmarkOperation(
      async () => {
        const multi = redis.multi();

        for (let i = 0; i < 50; i++) {
          multi.set(`transaction:${i}`, `value${i}`);
        }

        await multi.exec();
      },
      "TRANSACTION (50 commands)",
      100
    );

    console.log("Transaction Results:", transactionResults);

    // Memory usage analysis
    console.log("\n💾 Memory Usage Analysis:");

    const memoryInfo = await redis.memory("USAGE", "key:0");
    console.log("Memory usage for key:0:", memoryInfo);

    const memoryStats = await redis.memory("STATS");
    console.log("Memory stats:", memoryStats);

    // Connection performance
    console.log("\n🔌 Connection Performance:");

    const connectionStart = Date.now();

    // Create multiple connections
    const connections = [];
    for (let i = 0; i < 10; i++) {
      const conn = redisClient.getClient().duplicate();
      await conn.connect();
      connections.push(conn);
    }

    const connectionTime = Date.now() - connectionStart;
    console.log(`Created 10 connections in ${connectionTime}ms`);

    // Test concurrent operations
    const concurrentStart = Date.now();

    const concurrentPromises = connections.map(async (conn, index) => {
      for (let i = 0; i < 100; i++) {
        await conn.set(`concurrent:${index}:${i}`, `value${i}`);
      }
    });

    await Promise.all(concurrentPromises);

    const concurrentTime = Date.now() - concurrentStart;
    console.log(`Concurrent operations completed in ${concurrentTime}ms`);

    // Clean up connections
    await Promise.all(connections.map((conn) => conn.disconnect()));

    // Key expiration performance
    console.log("\n⏰ Key Expiration Performance:");

    const expireResults = await benchmarkOperation(
      () => redis.setex(`expire:${Math.random()}`, 60, "value"),
      "SETEX",
      5000
    );

    console.log("SETEX Results:", expireResults);

    // Pub/Sub performance
    console.log("\n📡 Pub/Sub Performance:");

    const publishResults = await benchmarkOperation(
      () => redis.publish("test_channel", "test message"),
      "PUBLISH",
      2000
    );

    console.log("PUBLISH Results:", publishResults);

    // Stream performance
    console.log("\n🌊 Stream Performance:");

    const xaddResults = await benchmarkOperation(
      () =>
        redis.xadd("test_stream", "*", "field1", "value1", "field2", "value2"),
      "XADD",
      2000
    );

    console.log("XADD Results:", xaddResults);

    // Performance recommendations
    console.log("\n💡 Performance Recommendations:");
    console.log("1. Use pipelines for bulk operations");
    console.log("2. Use appropriate data structures for your use case");
    console.log("3. Consider memory usage vs performance trade-offs");
    console.log("4. Use connection pooling for high-concurrency applications");
    console.log("5. Monitor Redis memory usage and set appropriate limits");
    console.log("6. Use Redis clustering for horizontal scaling");
    console.log("7. Consider using Redis modules for specialized use cases");

    // Clean up
    await redisClient.flushdb();

    console.log("\n✅ Performance testing completed successfully!");
  } catch (error) {
    console.error("❌ Error in performance testing:", error);
  } finally {
    await redisClient.disconnect();
  }
}

// Run the example
if (require.main === module) {
  performanceTest().catch(console.error);
}

export { performanceTest };
