import { redisClient } from "../config/redis";

async function hashOperations(): Promise<void> {
  try {
    console.log("🗂️ Redis Hash Operations Example");
    console.log("=================================");

    await redisClient.connect();
    await redisClient.flushdb();

    const redis = redisClient.getClient();

    // Basic hash operations
    console.log("\n📝 Basic Hash Operations:");

    // HSET - Set hash fields
    await redis.hset("user:1001", {
      name: "John Doe",
      email: "john@example.com",
      age: "30",
      city: "New York",
    });

    // HGET - Get hash field
    const userName = await redis.hget("user:1001", "name");
    const userEmail = await redis.hget("user:1001", "email");
    console.log("User name:", userName);
    console.log("User email:", userEmail);

    // HGETALL - Get all fields and values
    const allUserData = await redis.hgetall("user:1001");
    console.log("All user data:", allUserData);

    // HMSET - Set multiple fields (deprecated, use HSET)
    await redis.hset(
      "user:1002",
      "name",
      "Jane Smith",
      "email",
      "jane@example.com",
      "age",
      "25"
    );

    // HMGET - Get multiple fields
    const userFields = await redis.hmget("user:1002", "name", "email", "age");
    console.log("User fields:", userFields);

    // HKEYS - Get all field names
    const fieldNames = await redis.hkeys("user:1001");
    console.log("Field names:", fieldNames);

    // HVALS - Get all values
    const fieldValues = await redis.hvals("user:1001");
    console.log("Field values:", fieldValues);

    // HLEN - Get number of fields
    const fieldCount = await redis.hlen("user:1001");
    console.log("Number of fields:", fieldCount);

    // HEXISTS - Check if field exists
    const nameExists = await redis.hexists("user:1001", "name");
    const phoneExists = await redis.hexists("user:1001", "phone");
    console.log("Name field exists:", nameExists);
    console.log("Phone field exists:", phoneExists);

    // HDEL - Delete fields
    await redis.hdel("user:1001", "city");
    const userDataAfterDel = await redis.hgetall("user:1001");
    console.log("User data after deleting city:", userDataAfterDel);

    // HINCRBY - Increment numeric field
    await redis.hincrby("user:1001", "age", 1);
    const newAge = await redis.hget("user:1001", "age");
    console.log("Age after increment:", newAge);

    // HINCRBYFLOAT - Increment float field
    await redis.hset("user:1001", "score", "95.5");
    await redis.hincrbyfloat("user:1001", "score", 2.5);
    const newScore = await redis.hget("user:1001", "score");
    console.log("Score after increment:", newScore);

    // HSETNX - Set field only if it doesn't exist
    const setNxResult = await redis.hsetnx("user:1001", "phone", "555-1234");
    console.log("HSETNX result for phone:", setNxResult);

    const setNxResult2 = await redis.hsetnx(
      "user:1001",
      "name",
      "Different Name"
    );
    console.log("HSETNX result for name (should be 0):", setNxResult2);

    // HSTRLEN - Get string length of field value
    const nameLength = await redis.hstrlen("user:1001", "name");
    console.log("Name field length:", nameLength);

    // HSCAN - Iterate over hash fields
    console.log("\n🔍 HSCAN Operations:");

    // Add more fields for scanning
    await redis.hset(
      "user:1001",
      "field1",
      "value1",
      "field2",
      "value2",
      "field3",
      "value3"
    );

    let cursor = "0";
    const scannedFields: Record<string, string> = {};

    do {
      const result = await redis.hscan("user:1001", cursor, "COUNT", 2);
      cursor = result[0];
      const fields = result[1];

      // Convert array to object
      for (let i = 0; i < fields.length; i += 2) {
        scannedFields[fields[i]] = fields[i + 1];
      }

      console.log(`Scan cursor: ${cursor}, fields: ${fields}`);
    } while (cursor !== "0");

    console.log("All scanned fields:", scannedFields);

    // Practical use cases
    console.log("\n💡 Practical Use Cases:");

    // 1. User session management
    const sessionId = "session:abc123";
    await redis.hset(sessionId, {
      userId: "1001",
      loginTime: Date.now().toString(),
      ipAddress: "192.168.1.100",
      userAgent: "Mozilla/5.0...",
      lastActivity: Date.now().toString(),
    });

    const sessionData = await redis.hgetall(sessionId);
    console.log("Session data:", sessionData);

    // Update last activity
    await redis.hset(sessionId, "lastActivity", Date.now().toString());

    // 2. Product catalog
    await redis.hset("product:1001", {
      name: "Laptop",
      price: "999.99",
      category: "Electronics",
      stock: "50",
      description: "High-performance laptop",
    });

    await redis.hset("product:1002", {
      name: "Mouse",
      price: "29.99",
      category: "Electronics",
      stock: "200",
      description: "Wireless mouse",
    });

    // Get product info
    const laptopInfo = await redis.hgetall("product:1001");
    console.log("Laptop info:", laptopInfo);

    // Update stock
    await redis.hincrby("product:1001", "stock", -1);
    const updatedStock = await redis.hget("product:1001", "stock");
    console.log("Updated laptop stock:", updatedStock);

    // 3. Configuration management
    await redis.hset("config:app", {
      maxConnections: "1000",
      timeout: "30",
      debug: "false",
      version: "1.2.3",
    });

    const appConfig = await redis.hgetall("config:app");
    console.log("App config:", appConfig);

    // 4. Cache with metadata
    await redis.hset("cache:user:profile", {
      data: JSON.stringify({ name: "John", preferences: { theme: "dark" } }),
      created: Date.now().toString(),
      ttl: "3600",
      hitCount: "0",
    });

    // Increment hit count
    await redis.hincrby("cache:user:profile", "hitCount", 1);
    const cacheData = await redis.hgetall("cache:user:profile");
    console.log("Cache data:", cacheData);

    // 5. Shopping cart
    await redis.hset("cart:user:1001", {
      "item:1001": "2", // 2 laptops
      "item:1002": "1", // 1 mouse
      total: "2029.97",
      updated: Date.now().toString(),
    });

    const cartData = await redis.hgetall("cart:user:1001");
    console.log("Shopping cart:", cartData);

    console.log("\n✅ Hash operations completed successfully!");
  } catch (error) {
    console.error("❌ Error in hash operations:", error);
  } finally {
    await redisClient.disconnect();
  }
}

// Run the example
if (require.main === module) {
  hashOperations().catch(console.error);
}

export { hashOperations };
