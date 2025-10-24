import { redisClient } from "../config/redis";

async function streamOperations(): Promise<void> {
  try {
    console.log("🌊 Redis Stream Operations Example");
    console.log("==================================");

    await redisClient.connect();
    await redisClient.flushdb();

    const redis = redisClient.getClient();

    // Basic stream operations
    console.log("\n📝 Basic Stream Operations:");

    // XADD - Add messages to stream
    const messageId1 = await redis.xadd(
      "events",
      "*",
      "type",
      "user_login",
      "user_id",
      "123",
      "timestamp",
      Date.now().toString()
    );
    const messageId2 = await redis.xadd(
      "events",
      "*",
      "type",
      "page_view",
      "page",
      "/home",
      "user_id",
      "123"
    );
    const messageId3 = await redis.xadd(
      "events",
      "*",
      "type",
      "purchase",
      "amount",
      "99.99",
      "user_id",
      "123"
    );

    console.log("Message IDs:", messageId1, messageId2, messageId3);

    // XREAD - Read messages from stream
    const messages = await redis.xread("COUNT", 10, "STREAMS", "events", "0");
    console.log("Stream messages:", messages);

    // XLEN - Get stream length
    const streamLength = await redis.xlen("events");
    console.log("Stream length:", streamLength);

    // XRANGE - Get messages in range
    const rangeMessages = await redis.xrange("events", "-", "+");
    console.log("Range messages:", rangeMessages);

    // XREVRANGE - Get messages in reverse range
    const revRangeMessages = await redis.xrevrange(
      "events",
      "+",
      "-",
      "COUNT",
      2
    );
    console.log("Reverse range messages (last 2):", revRangeMessages);

    // Consumer groups
    console.log("\n👥 Consumer Groups:");

    // XGROUP CREATE - Create consumer group
    try {
      await redis.xgroup("CREATE", "events", "processors", "0", "MKSTREAM");
      console.log("Created consumer group: processors");
    } catch (error) {
      console.log("Consumer group already exists or error:", error.message);
    }

    // XREADGROUP - Read messages in consumer group
    const groupMessages = await redis.xreadgroup(
      "GROUP",
      "processors",
      "consumer1",
      "COUNT",
      2,
      "STREAMS",
      "events",
      ">"
    );
    console.log("Group messages:", groupMessages);

    // XACK - Acknowledge message processing
    if (groupMessages && groupMessages.length > 0) {
      const streamMessages = groupMessages[0][1];
      if (streamMessages.length > 0) {
        const messageId = streamMessages[0][0];
        await redis.xack("events", "processors", messageId);
        console.log("Acknowledged message:", messageId);
      }
    }

    // XPENDING - Check pending messages
    const pending = await redis.xpending("events", "processors");
    console.log("Pending messages:", pending);

    // XCLAIM - Claim pending messages
    const claimed = await redis.xclaim(
      "events",
      "processors",
      "consumer2",
      0,
      "0"
    );
    console.log("Claimed messages:", claimed);

    // Stream trimming
    console.log("\n✂️ Stream Trimming:");

    // XTRIM - Trim stream to max length
    await redis.xtrim("events", "MAXLEN", 5);
    const trimmedLength = await redis.xlen("events");
    console.log("Stream length after trimming:", trimmedLength);

    // Practical use cases
    console.log("\n💡 Practical Use Cases:");

    // 1. Event sourcing
    async function logEvent(
      streamName: string,
      eventType: string,
      data: Record<string, string>
    ): Promise<string> {
      const fields: string[] = [];
      fields.push("type", eventType);
      fields.push("timestamp", Date.now().toString());

      Object.entries(data).forEach(([key, value]) => {
        fields.push(key, value);
      });

      return await redis.xadd(streamName, "*", ...fields);
    }

    // Log user events
    await logEvent("user:123:events", "profile_updated", {
      field: "email",
      old_value: "old@example.com",
      new_value: "new@example.com",
    });
    await logEvent("user:123:events", "password_changed", {
      ip_address: "192.168.1.100",
    });
    await logEvent("user:123:events", "login", {
      ip_address: "192.168.1.101",
      user_agent: "Mozilla/5.0...",
    });

    const userEvents = await redis.xrange("user:123:events", "-", "+");
    console.log("User events:", userEvents);

    // 2. Message queue
    async function enqueueMessage(
      queueName: string,
      message: Record<string, string>
    ): Promise<string> {
      const fields: string[] = [];
      Object.entries(message).forEach(([key, value]) => {
        fields.push(key, value);
      });

      return await redis.xadd(queueName, "*", ...fields);
    }

    async function processMessages(
      queueName: string,
      groupName: string,
      consumerName: string
    ): Promise<void> {
      try {
        const messages = await redis.xreadgroup(
          "GROUP",
          groupName,
          consumerName,
          "COUNT",
          1,
          "STREAMS",
          queueName,
          ">"
        );

        if (messages && messages.length > 0) {
          const streamMessages = messages[0][1];

          for (const [messageId, fields] of streamMessages) {
            console.log(`Processing message ${messageId}:`, fields);

            // Simulate processing
            await new Promise((resolve) => setTimeout(resolve, 100));

            // Acknowledge message
            await redis.xack(queueName, groupName, messageId);
            console.log(`Acknowledged message ${messageId}`);
          }
        }
      } catch (error) {
        console.log("No messages to process or error:", error.message);
      }
    }

    // Set up message queue
    try {
      await redis.xgroup("CREATE", "task_queue", "workers", "0", "MKSTREAM");
    } catch (error) {
      // Group already exists
    }

    // Enqueue tasks
    await enqueueMessage("task_queue", {
      task: "send_email",
      to: "user@example.com",
      subject: "Welcome!",
    });
    await enqueueMessage("task_queue", {
      task: "process_payment",
      amount: "99.99",
      currency: "USD",
    });
    await enqueueMessage("task_queue", {
      task: "generate_report",
      type: "monthly",
      format: "pdf",
    });

    // Process messages
    await processMessages("task_queue", "workers", "worker1");
    await processMessages("task_queue", "workers", "worker2");

    // 3. Real-time analytics
    async function trackEvent(
      eventType: string,
      properties: Record<string, string>
    ): Promise<string> {
      return await logEvent("analytics", eventType, properties);
    }

    // Track various events
    await trackEvent("page_view", {
      page: "/products",
      user_id: "123",
      session_id: "sess_abc",
    });
    await trackEvent("click", {
      element: "buy_button",
      product_id: "prod_456",
      user_id: "123",
    });
    await trackEvent("conversion", {
      type: "purchase",
      value: "99.99",
      user_id: "123",
    });

    // Process analytics events
    try {
      await redis.xgroup("CREATE", "analytics", "analyzers", "0", "MKSTREAM");
    } catch (error) {
      // Group already exists
    }

    const analyticsMessages = await redis.xreadgroup(
      "GROUP",
      "analyzers",
      "analyzer1",
      "COUNT",
      3,
      "STREAMS",
      "analytics",
      ">"
    );
    console.log("Analytics messages:", analyticsMessages);

    // 4. Audit log
    async function auditLog(
      action: string,
      resource: string,
      details: Record<string, string>
    ): Promise<string> {
      return await logEvent("audit_log", action, { resource, ...details });
    }

    // Log audit events
    await auditLog("CREATE", "user", {
      user_id: "789",
      email: "newuser@example.com",
      created_by: "admin",
    });
    await auditLog("UPDATE", "user", {
      user_id: "789",
      field: "status",
      old_value: "active",
      new_value: "suspended",
      updated_by: "admin",
    });
    await auditLog("DELETE", "user", {
      user_id: "789",
      deleted_by: "admin",
      reason: "policy_violation",
    });

    const auditEvents = await redis.xrange("audit_log", "-", "+");
    console.log("Audit events:", auditEvents);

    // 5. Time-series data
    async function addTimeSeriesData(
      metric: string,
      value: number,
      tags: Record<string, string>
    ): Promise<string> {
      const fields: string[] = [
        "value",
        value.toString(),
        "timestamp",
        Date.now().toString(),
      ];

      Object.entries(tags).forEach(([key, value]) => {
        fields.push(key, value);
      });

      return await redis.xadd(`metrics:${metric}`, "*", ...fields);
    }

    // Add metrics
    await addTimeSeriesData("cpu_usage", 45.2, {
      host: "server1",
      region: "us-east",
    });
    await addTimeSeriesData("memory_usage", 67.8, {
      host: "server1",
      region: "us-east",
    });
    await addTimeSeriesData("cpu_usage", 42.1, {
      host: "server2",
      region: "us-west",
    });

    const cpuMetrics = await redis.xrange("metrics:cpu_usage", "-", "+");
    console.log("CPU metrics:", cpuMetrics);

    console.log("\n✅ Stream operations completed successfully!");
  } catch (error) {
    console.error("❌ Error in stream operations:", error);
  } finally {
    await redisClient.disconnect();
  }
}

// Run the example
if (require.main === module) {
  streamOperations().catch(console.error);
}

export { streamOperations };
