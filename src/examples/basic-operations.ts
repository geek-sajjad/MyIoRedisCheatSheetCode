import { redisClient } from "../config/redis";

async function basicOperations(): Promise<void> {
  try {
    console.log("🔧 Basic Redis Operations Example");
    console.log("================================");

    await redisClient.connect();

    // Test connection
    const pong = await redisClient.ping();
    console.log("✅ Ping:", pong);

    // Clear database for clean start
    await redisClient.flushdb();
    console.log("🧹 Database cleared");

    // Basic string operations
    console.log("\n📝 String Operations:");
    const redis = redisClient.getClient();

    // SET and GET
    await redis.set("greeting", "Hello Redis!");
    const greeting = await redis.get("greeting");
    console.log("SET/GET:", greeting);

    // SET with expiration
    await redis.setex("temp_key", 10, "This will expire in 10 seconds");
    const tempValue = await redis.get("temp_key");
    console.log("SETEX:", tempValue);

    // Check TTL
    const ttl = await redis.ttl("temp_key");
    console.log("TTL:", ttl, "seconds");

    // EXISTS
    const exists = await redis.exists("greeting");
    console.log("EXISTS greeting:", exists);

    // DEL
    await redis.del("greeting");
    const existsAfterDel = await redis.exists("greeting");
    console.log("EXISTS greeting after DEL:", existsAfterDel);

    // INCR/DECR
    await redis.set("counter", "0");
    await redis.incr("counter");
    await redis.incrby("counter", 5);
    const counter = await redis.get("counter");
    console.log("INCR/INCRBY:", counter);

    await redis.decr("counter");
    const counterAfterDecr = await redis.get("counter");
    console.log("DECR:", counterAfterDecr);

    // MSET/MGET
    await redis.mset("key1", "value1", "key2", "value2", "key3", "value3");
    const values = await redis.mget("key1", "key2", "key3");
    console.log("MSET/MGET:", values);

    // KEYS pattern
    const allKeys = await redis.keys("*");
    console.log("All keys:", allKeys);

    // Database info
    const info = await redis.info("keyspace");
    console.log("\n📊 Database Info:");
    console.log(info);

    console.log("\n✅ Basic operations completed successfully!");
  } catch (error) {
    console.error("❌ Error in basic operations:", error);
  } finally {
    await redisClient.disconnect();
  }
}

// Run the example
if (require.main === module) {
  basicOperations().catch(console.error);
}

export { basicOperations };
