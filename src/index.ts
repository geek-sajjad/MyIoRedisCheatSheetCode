import { redisClient } from "./config/redis";

async function main(): Promise<void> {
  try {
    console.log("🚀 Starting Redis Lab...");

    // Connect to Redis
    await redisClient.connect();

    // Test connection
    const pong = await redisClient.ping();
    console.log("Ping response:", pong);

    // Get Redis info
    const info = await redisClient.info();
    console.log("Redis info (first 500 chars):", info.substring(0, 500));

    console.log("✅ Redis Lab setup complete!");
    console.log("📚 Available example scripts:");
    console.log("  npm run example:basic       - Basic Redis operations");
    console.log("  npm run example:strings     - String operations");
    console.log("  npm run example:lists       - List operations");
    console.log("  npm run example:sets        - Set operations");
    console.log("  npm run example:hashes      - Hash operations");
    console.log("  npm run example:sorted-sets - Sorted set operations");
    console.log("  npm run example:pubsub      - Pub/Sub operations");
    console.log("  npm run example:transactions - Transaction operations");
    console.log("  npm run example:streams     - Stream operations");
    console.log("  npm run example:performance - Performance testing");
  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    // Disconnect from Redis
    await redisClient.disconnect();
  }
}

// Run the main function
if (require.main === module) {
  main().catch(console.error);
}

export { redisClient };
