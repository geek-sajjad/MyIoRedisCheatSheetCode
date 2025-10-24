import { redisClient } from "../config/redis";

async function transactionOperations(): Promise<void> {
  try {
    console.log("🔄 Redis Transaction Operations Example");
    console.log("======================================");

    await redisClient.connect();
    await redisClient.flushdb();

    const redis = redisClient.getClient();

    // Basic transaction operations
    console.log("\n📝 Basic Transaction Operations:");

    // MULTI/EXEC transaction
    const multi = redis.multi();

    multi.set("key1", "value1");
    multi.set("key2", "value2");
    multi.incr("counter");
    multi.hset("user:1", "name", "John", "age", "30");

    const results = await multi.exec();
    console.log("Transaction results:", results);

    // Verify the results
    const key1 = await redis.get("key1");
    const key2 = await redis.get("key2");
    const counter = await redis.get("counter");
    const userData = await redis.hgetall("user:1");

    console.log("key1:", key1);
    console.log("key2:", key2);
    console.log("counter:", counter);
    console.log("user:1:", userData);

    // DISCARD transaction
    console.log("\n🚫 DISCARD Transaction:");

    const multi2 = redis.multi();
    multi2.set("temp_key", "temp_value");
    multi2.incr("temp_counter");

    await multi2.discard();
    console.log("Transaction discarded");

    const tempKey = await redis.get("temp_key");
    const tempCounter = await redis.get("temp_counter");
    console.log("temp_key (should be null):", tempKey);
    console.log("temp_counter (should be null):", tempCounter);

    // WATCH/MULTI/EXEC with optimistic locking
    console.log("\n👀 WATCH/MULTI/EXEC (Optimistic Locking):");

    // Set initial values
    await redis.set("balance:user1", "100");
    await redis.set("balance:user2", "50");

    // Function to transfer money with optimistic locking
    async function transferMoney(
      fromUser: string,
      toUser: string,
      amount: number
    ): Promise<boolean> {
      const fromKey = `balance:${fromUser}`;
      const toKey = `balance:${toUser}`;

      // Watch the keys
      await redis.watch(fromKey, toKey);

      // Get current balances
      const fromBalance = parseInt((await redis.get(fromKey)) || "0");
      const toBalance = parseInt((await redis.get(toKey)) || "0");

      if (fromBalance < amount) {
        await redis.unwatch();
        return false; // Insufficient funds
      }

      // Start transaction
      const multi = redis.multi();
      multi.set(fromKey, (fromBalance - amount).toString());
      multi.set(toKey, (toBalance + amount).toString());

      const results = await multi.exec();

      if (results === null) {
        console.log("Transaction failed due to key modification");
        return false;
      }

      return true;
    }

    // Perform transfer
    const transferResult = await transferMoney("user1", "user2", 30);
    console.log("Transfer result:", transferResult);

    const user1Balance = await redis.get("balance:user1");
    const user2Balance = await redis.get("balance:user2");
    console.log("User1 balance:", user1Balance);
    console.log("User2 balance:", user2Balance);

    // Simulate concurrent modification
    console.log("\n⚡ Simulating Concurrent Modification:");

    // Set up initial state
    await redis.set("inventory:item1", "10");

    // Function to purchase item with stock check
    async function purchaseItem(
      itemId: string,
      quantity: number
    ): Promise<boolean> {
      const inventoryKey = `inventory:${itemId}`;

      await redis.watch(inventoryKey);

      const currentStock = parseInt((await redis.get(inventoryKey)) || "0");

      if (currentStock < quantity) {
        await redis.unwatch();
        return false; // Insufficient stock
      }

      const multi = redis.multi();
      multi.set(inventoryKey, (currentStock - quantity).toString());

      const results = await multi.exec();

      if (results === null) {
        console.log("Purchase failed due to concurrent modification");
        return false;
      }

      return true;
    }

    // Simulate two concurrent purchases
    const purchase1 = purchaseItem("item1", 5);
    const purchase2 = purchaseItem("item1", 6);

    const [result1, result2] = await Promise.all([purchase1, purchase2]);
    console.log("Purchase 1 result:", result1);
    console.log("Purchase 2 result:", result2);

    const finalStock = await redis.get("inventory:item1");
    console.log("Final stock:", finalStock);

    // Practical use cases
    console.log("\n💡 Practical Use Cases:");

    // 1. Bank account operations
    async function bankTransfer(
      fromAccount: string,
      toAccount: string,
      amount: number
    ): Promise<boolean> {
      const fromKey = `account:${fromAccount}`;
      const toKey = `account:${toAccount}`;

      await redis.watch(fromKey, toKey);

      const fromBalance = parseFloat((await redis.get(fromKey)) || "0");
      const toBalance = parseFloat((await redis.get(toKey)) || "0");

      if (fromBalance < amount) {
        await redis.unwatch();
        return false;
      }

      const multi = redis.multi();
      multi.set(fromKey, (fromBalance - amount).toString());
      multi.set(toKey, (toBalance + amount).toString());
      multi.hset(
        `transaction:${Date.now()}`,
        "from",
        fromAccount,
        "to",
        toAccount,
        "amount",
        amount.toString()
      );

      const results = await multi.exec();
      return results !== null;
    }

    // Set up accounts
    await redis.set("account:123", "1000");
    await redis.set("account:456", "500");

    const transferSuccess = await bankTransfer("123", "456", 200);
    console.log("Bank transfer success:", transferSuccess);

    const account123Balance = await redis.get("account:123");
    const account456Balance = await redis.get("account:456");
    console.log("Account 123 balance:", account123Balance);
    console.log("Account 456 balance:", account456Balance);

    // 2. E-commerce order processing
    async function processOrder(
      orderId: string,
      items: Array<{ id: string; quantity: number }>
    ): Promise<boolean> {
      const inventoryKeys = items.map((item) => `inventory:${item.id}`);

      await redis.watch(...inventoryKeys);

      // Check stock for all items
      const stockChecks = await Promise.all(
        items.map(async (item) => {
          const stock = parseInt(
            (await redis.get(`inventory:${item.id}`)) || "0"
          );
          return stock >= item.quantity;
        })
      );

      if (!stockChecks.every((check) => check)) {
        await redis.unwatch();
        return false; // Insufficient stock
      }

      // Process order
      const multi = redis.multi();

      // Reduce inventory
      items.forEach((item) => {
        multi.decrby(`inventory:${item.id}`, item.quantity);
      });

      // Create order record
      multi.hset(
        `order:${orderId}`,
        "status",
        "confirmed",
        "created",
        Date.now().toString()
      );

      const results = await multi.exec();
      return results !== null;
    }

    // Set up inventory
    await redis.set("inventory:laptop", "5");
    await redis.set("inventory:mouse", "20");
    await redis.set("inventory:keyboard", "15");

    const orderSuccess = await processOrder("ORD001", [
      { id: "laptop", quantity: 2 },
      { id: "mouse", quantity: 3 },
    ]);

    console.log("Order processing success:", orderSuccess);

    const laptopStock = await redis.get("inventory:laptop");
    const mouseStock = await redis.get("inventory:mouse");
    console.log("Laptop stock after order:", laptopStock);
    console.log("Mouse stock after order:", mouseStock);

    // 3. Counter with transaction
    console.log("\n🔢 Counter Operations:");

    const counterMulti = redis.multi();
    counterMulti.incr("global_counter");
    counterMulti.incr("daily_counter");
    counterMulti.hincrby("stats", "total_requests", 1);
    counterMulti.hincrby("stats", "successful_requests", 1);

    const counterResults = await counterMulti.exec();
    console.log("Counter transaction results:", counterResults);

    const globalCounter = await redis.get("global_counter");
    const dailyCounter = await redis.get("daily_counter");
    const stats = await redis.hgetall("stats");

    console.log("Global counter:", globalCounter);
    console.log("Daily counter:", dailyCounter);
    console.log("Stats:", stats);

    console.log("\n✅ Transaction operations completed successfully!");
  } catch (error) {
    console.error("❌ Error in transaction operations:", error);
  } finally {
    await redisClient.disconnect();
  }
}

// Run the example
if (require.main === module) {
  transactionOperations().catch(console.error);
}

export { transactionOperations };
