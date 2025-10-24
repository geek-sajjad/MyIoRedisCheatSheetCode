import { redisClient } from "../config/redis";

async function listOperations(): Promise<void> {
  try {
    console.log("📋 Redis List Operations Example");
    console.log("================================");

    await redisClient.connect();
    await redisClient.flushdb();

    const redis = redisClient.getClient();

    // Basic list operations
    console.log("\n📝 Basic List Operations:");

    // LPUSH - Add elements to the left
    await redis.lpush("shopping_list", "milk", "bread", "eggs");
    console.log("LPUSH: Added milk, bread, eggs to left");

    // RPUSH - Add elements to the right
    await redis.rpush("shopping_list", "cheese", "butter");
    console.log("RPUSH: Added cheese, butter to right");

    // LRANGE - Get elements from list
    const allItems = await redis.lrange("shopping_list", 0, -1);
    console.log("All items:", allItems);

    // LLEN - Get list length
    const listLength = await redis.llen("shopping_list");
    console.log("List length:", listLength);

    // LINDEX - Get element at specific index
    const firstItem = await redis.lindex("shopping_list", 0);
    const lastItem = await redis.lindex("shopping_list", -1);
    console.log("First item:", firstItem);
    console.log("Last item:", lastItem);

    // LPOP/RPOP - Remove elements
    console.log("\n🗑️ Removing Elements:");

    const leftPopped = await redis.lpop("shopping_list");
    console.log("LPOP (left):", leftPopped);

    const rightPopped = await redis.rpop("shopping_list");
    console.log("RPOP (right):", rightPopped);

    const remainingItems = await redis.lrange("shopping_list", 0, -1);
    console.log("Remaining items:", remainingItems);

    // LINSERT - Insert element
    console.log("\n➕ Inserting Elements:");

    await redis.linsert("shopping_list", "BEFORE", "bread", "flour");
    const itemsAfterInsert = await redis.lrange("shopping_list", 0, -1);
    console.log("After inserting flour before bread:", itemsAfterInsert);

    // LREM - Remove elements by value
    await redis.lrem("shopping_list", 1, "eggs");
    const itemsAfterRemoval = await redis.lrange("shopping_list", 0, -1);
    console.log("After removing eggs:", itemsAfterRemoval);

    // LSET - Set element at index
    await redis.lset("shopping_list", 0, "organic_milk");
    const itemsAfterSet = await redis.lrange("shopping_list", 0, -1);
    console.log("After setting first item to organic_milk:", itemsAfterSet);

    // LTRIM - Trim list to specified range
    await redis.ltrim("shopping_list", 0, 2);
    const trimmedItems = await redis.lrange("shopping_list", 0, -1);
    console.log("After trimming to first 3 items:", trimmedItems);

    // Blocking operations
    console.log("\n⏳ Blocking Operations:");

    // Create a separate list for blocking operations
    await redis.lpush("task_queue", "task1", "task2", "task3");

    // BLPOP - Blocking left pop
    console.log("BLPOP example (will timeout after 1 second if no elements):");
    try {
      const blpopResult = await redis.blpop("task_queue", 1);
      console.log("BLPOP result:", blpopResult);
    } catch (error) {
      console.log("BLPOP timeout or error:", (error as Error).message);
    }

    // BRPOP - Blocking right pop
    console.log("BRPOP example:");
    try {
      const brpopResult = await redis.brpop("task_queue", 1);
      console.log("BRPOP result:", brpopResult);
    } catch (error) {
      console.log("BRPOP timeout or error:", (error as Error).message);
    }

    // List as stack (LIFO)
    console.log("\n📚 Stack Operations (LIFO):");

    await redis.lpush("stack", "item1", "item2", "item3");
    const stackPop = await redis.lpop("stack");
    console.log("Stack pop (LIFO):", stackPop);

    // List as queue (FIFO)
    console.log("\n🚶 Queue Operations (FIFO):");

    await redis.lpush("queue", "job1", "job2", "job3");
    const queuePop = await redis.rpop("queue");
    console.log("Queue pop (FIFO):", queuePop);

    // Multiple lists operations
    console.log("\n🔄 Multiple Lists Operations:");

    await redis.lpush("list1", "a", "b", "c");
    await redis.lpush("list2", "x", "y", "z");

    // RPOPLPUSH - Move element from one list to another
    const movedElement = await redis.rpoplpush("list1", "list2");
    console.log("RPOPLPUSH result:", movedElement);

    const list1After = await redis.lrange("list1", 0, -1);
    const list2After = await redis.lrange("list2", 0, -1);
    console.log("List1 after move:", list1After);
    console.log("List2 after move:", list2After);

    console.log("\n✅ List operations completed successfully!");
  } catch (error) {
    console.error("❌ Error in list operations:", error);
  } finally {
    await redisClient.disconnect();
  }
}

// Run the example
if (require.main === module) {
  listOperations().catch(console.error);
}

export { listOperations };
