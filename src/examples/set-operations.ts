import { redisClient } from "../config/redis";

async function setOperations(): Promise<void> {
  try {
    console.log("🔗 Redis Set Operations Example");
    console.log("===============================");

    await redisClient.connect();
    await redisClient.flushdb();

    const redis = redisClient.getClient();

    // Basic set operations
    console.log("\n📝 Basic Set Operations:");

    // SADD - Add members to set
    await redis.sadd("fruits", "apple", "banana", "orange", "grape");
    await redis.sadd("vegetables", "carrot", "broccoli", "spinach", "tomato");
    await redis.sadd("red_items", "apple", "tomato", "cherry", "strawberry");

    // SMEMBERS - Get all members
    const fruits = await redis.smembers("fruits");
    const vegetables = await redis.smembers("vegetables");
    const redItems = await redis.smembers("red_items");

    console.log("Fruits:", fruits);
    console.log("Vegetables:", vegetables);
    console.log("Red items:", redItems);

    // SCARD - Get set cardinality
    const fruitCount = await redis.scard("fruits");
    console.log("Number of fruits:", fruitCount);

    // SISMEMBER - Check if member exists
    const isAppleInFruits = await redis.sismember("fruits", "apple");
    const isPotatoInFruits = await redis.sismember("fruits", "potato");
    console.log("Is apple in fruits?", isAppleInFruits);
    console.log("Is potato in fruits?", isPotatoInFruits);

    // SREM - Remove members
    await redis.srem("fruits", "grape");
    const fruitsAfterRemoval = await redis.smembers("fruits");
    console.log("Fruits after removing grape:", fruitsAfterRemoval);

    // SPOP - Remove and return random member
    const randomFruit = await redis.spop("fruits");
    console.log("Random fruit popped:", randomFruit);
    const remainingFruits = await redis.smembers("fruits");
    console.log("Remaining fruits:", remainingFruits);

    // SRANDMEMBER - Get random member without removing
    const randomFruit2 = await redis.srandmember("fruits");
    console.log("Random fruit (not removed):", randomFruit2);

    // Set operations
    console.log("\n🔄 Set Operations:");

    // SINTER - Intersection
    const intersection = await redis.sinter("fruits", "red_items");
    console.log("Fruits ∩ Red items:", intersection);

    // SUNION - Union
    const union = await redis.sunion("fruits", "vegetables");
    console.log("Fruits ∪ Vegetables:", union);

    // SDIFF - Difference
    const difference = await redis.sdiff("fruits", "red_items");
    console.log("Fruits - Red items:", difference);

    // Store results
    await redis.sinterstore("fruits_and_red", "fruits", "red_items");
    await redis.sunionstore("all_produce", "fruits", "vegetables");
    await redis.sdiffstore("non_red_fruits", "fruits", "red_items");

    const fruitsAndRed = await redis.smembers("fruits_and_red");
    const allProduce = await redis.smembers("all_produce");
    const nonRedFruits = await redis.smembers("non_red_fruits");

    console.log("Fruits and red items (stored):", fruitsAndRed);
    console.log("All produce (stored):", allProduce);
    console.log("Non-red fruits (stored):", nonRedFruits);

    // SMOVE - Move member between sets
    await redis.smove("fruits", "vegetables", "tomato");
    const fruitsAfterMove = await redis.smembers("fruits");
    const vegetablesAfterMove = await redis.smembers("vegetables");
    console.log("Fruits after moving tomato:", fruitsAfterMove);
    console.log("Vegetables after moving tomato:", vegetablesAfterMove);

    // SSCAN - Iterate over set members
    console.log("\n🔍 SSCAN Operations:");

    // Add more items for scanning
    await redis.sadd(
      "numbers",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9",
      "10"
    );

    let cursor = "0";
    const scannedItems: string[] = [];

    do {
      const result = await redis.sscan("numbers", cursor, "COUNT", 3);
      cursor = result[0];
      const items = result[1];
      scannedItems.push(...items);
      console.log(`Scan cursor: ${cursor}, items: ${items}`);
    } while (cursor !== "0");

    console.log("All scanned items:", scannedItems);

    // Practical use cases
    console.log("\n💡 Practical Use Cases:");

    // 1. Tag system
    await redis.sadd(
      "user:123:tags",
      "javascript",
      "nodejs",
      "redis",
      "typescript"
    );
    await redis.sadd(
      "user:456:tags",
      "python",
      "redis",
      "postgresql",
      "docker"
    );

    const user123Tags = await redis.smembers("user:123:tags");
    const user456Tags = await redis.smembers("user:456:tags");
    const commonTags = await redis.sinter("user:123:tags", "user:456:tags");

    console.log("User 123 tags:", user123Tags);
    console.log("User 456 tags:", user456Tags);
    console.log("Common tags:", commonTags);

    // 2. Unique visitors tracking
    await redis.sadd(
      "visitors:today",
      "192.168.1.1",
      "192.168.1.2",
      "192.168.1.3"
    );
    await redis.sadd("visitors:today", "192.168.1.1"); // Duplicate won't be added
    const uniqueVisitors = await redis.scard("visitors:today");
    console.log("Unique visitors today:", uniqueVisitors);

    // 3. Blacklist/Whitelist
    await redis.sadd("blacklist", "spam@example.com", "bot@example.com");
    await redis.sadd("whitelist", "admin@example.com", "support@example.com");

    const isSpamBlocked = await redis.sismember(
      "blacklist",
      "spam@example.com"
    );
    const isAdminAllowed = await redis.sismember(
      "whitelist",
      "admin@example.com"
    );

    console.log("Is spam blocked?", isSpamBlocked);
    console.log("Is admin allowed?", isAdminAllowed);

    console.log("\n✅ Set operations completed successfully!");
  } catch (error) {
    console.error("❌ Error in set operations:", error);
  } finally {
    await redisClient.disconnect();
  }
}

// Run the example
if (require.main === module) {
  setOperations().catch(console.error);
}

export { setOperations };
