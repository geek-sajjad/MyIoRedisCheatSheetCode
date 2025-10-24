import { redisClient } from "../config/redis";

async function stringOperations(): Promise<void> {
  try {
    console.log("📝 Redis String Operations Example");
    console.log("==================================");

    await redisClient.connect();
    await redisClient.flushdb();

    const redis = redisClient.getClient();

    // Basic string operations
    console.log("\n🔤 Basic String Operations:");

    await redis.set("username", "john_doe");
    await redis.set("email", "john@example.com");
    await redis.set("age", "25");

    const username = await redis.get("username");
    const email = await redis.get("email");
    const age = await redis.get("age");

    console.log("Username:", username);
    console.log("Email:", email);
    console.log("Age:", age);

    // String length
    const usernameLength = await redis.strlen("username");
    console.log("Username length:", usernameLength);

    // Append to string
    await redis.append("username", "_verified");
    const updatedUsername = await redis.get("username");
    console.log("Appended username:", updatedUsername);

    // Get substring
    const substring = await redis.getrange("username", 0, 3);
    console.log("Substring (0-3):", substring);

    // Set substring
    await redis.setrange("username", 0, "jane");
    const modifiedUsername = await redis.get("username");
    console.log("Modified username:", modifiedUsername);

    // Numeric operations
    console.log("\n🔢 Numeric String Operations:");

    await redis.set("score", "100");
    await redis.incr("score");
    await redis.incrby("score", 50);
    await redis.incrbyfloat("score", 0.5);

    const score = await redis.get("score");
    console.log("Final score:", score);

    // Bit operations
    console.log("\n🔲 Bit Operations:");

    await redis.setbit("bitmap", 0, 1);
    await redis.setbit("bitmap", 1, 1);
    await redis.setbit("bitmap", 2, 0);
    await redis.setbit("bitmap", 3, 1);

    const bit0 = await redis.getbit("bitmap", 0);
    const bit1 = await redis.getbit("bitmap", 1);
    const bit2 = await redis.getbit("bitmap", 2);
    const bit3 = await redis.getbit("bitmap", 3);

    console.log("Bits:", bit0, bit1, bit2, bit3);

    const bitCount = await redis.bitcount("bitmap");
    console.log("Bit count:", bitCount);

    // Expiration operations
    console.log("\n⏰ Expiration Operations:");

    await redis.setex("session", 30, "user_session_data");
    const sessionTtl = await redis.ttl("session");
    console.log("Session TTL:", sessionTtl, "seconds");

    await redis.expire("username", 60);
    const usernameTtl = await redis.ttl("username");
    console.log("Username TTL:", usernameTtl, "seconds");

    // Conditional operations
    console.log("\n🔒 Conditional Operations:");

    // SET only if key doesn't exist
    const setNxResult = await redis.setnx("new_key", "new_value");
    console.log("SETNX result:", setNxResult);

    // SET only if key exists
    const setXxResult = await redis.setxx("username", "updated_username");
    console.log("SETXX result:", setXxResult);
    const updatedUsername2 = await redis.get("username");
    console.log("Updated username:", updatedUsername2);

    console.log("\n✅ String operations completed successfully!");
  } catch (error) {
    console.error("❌ Error in string operations:", error);
  } finally {
    await redisClient.disconnect();
  }
}

// Run the example
if (require.main === module) {
  stringOperations().catch(console.error);
}

export { stringOperations };
