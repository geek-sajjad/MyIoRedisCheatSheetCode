import { redisClient } from "../config/redis";

async function pubSubOperations(): Promise<void> {
  try {
    console.log("📡 Redis Pub/Sub Operations Example");
    console.log("===================================");

    await redisClient.connect();
    await redisClient.flushdb();

    const redis = redisClient.getClient();

    // Basic pub/sub operations
    console.log("\n📝 Basic Pub/Sub Operations:");

    // Create a subscriber client
    const subscriber = redisClient.getClient().duplicate();
    await subscriber.connect();

    // Subscribe to channels
    await subscriber.subscribe("news", "sports", "tech");
    console.log("Subscribed to channels: news, sports, tech");

    // Set up message handler
    subscriber.on("message", (channel: string, message: string) => {
      console.log(`📨 Received on ${channel}: ${message}`);
    });

    // Set up pattern message handler
    subscriber.on(
      "pmessage",
      (pattern: string, channel: string, message: string) => {
        console.log(`🔍 Pattern ${pattern} matched ${channel}: ${message}`);
      }
    );

    // Publish messages
    console.log("\n📤 Publishing Messages:");

    await redis.publish("news", "Breaking: New technology breakthrough!");
    await redis.publish("sports", "Game result: Team A wins 3-1");
    await redis.publish("tech", "New programming language released");

    // Wait a bit for messages to be received
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Pattern subscriptions
    console.log("\n🔍 Pattern Subscriptions:");

    await subscriber.psubscribe("user:*");
    console.log("Subscribed to pattern: user:*");

    await redis.publish("user:123", "User 123 logged in");
    await redis.publish("user:456", "User 456 made a purchase");
    await redis.publish("admin:system", "System maintenance scheduled");

    // Wait for pattern messages
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Unsubscribe from specific channels
    console.log("\n🚫 Unsubscribing:");

    await subscriber.unsubscribe("sports");
    console.log("Unsubscribed from sports channel");

    await redis.publish("sports", "This message will not be received");
    await redis.publish("news", "This news message will be received");

    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Get subscription information
    console.log("\n📊 Subscription Info:");

    const pubsubChannels = await redis.pubsub("CHANNELS");
    console.log("Active channels:", pubsubChannels);

    const pubsubNumsub = await redis.pubsub("NUMSUB", "news", "sports", "tech");
    console.log("Subscriber counts:", pubsubNumsub);

    const pubsubNumpat = await redis.pubsub("NUMPAT");
    console.log("Pattern subscriptions:", pubsubNumpat);

    // Practical use cases
    console.log("\n💡 Practical Use Cases:");

    // 1. Real-time notifications
    const notificationSubscriber = redisClient.getClient().duplicate();
    await notificationSubscriber.connect();

    await notificationSubscriber.subscribe("notifications:user:123");

    notificationSubscriber.on("message", (channel: string, message: string) => {
      const notification = JSON.parse(message);
      console.log(
        `🔔 Notification for user 123: ${notification.type} - ${notification.message}`
      );
    });

    // Send notification
    await redis.publish(
      "notifications:user:123",
      JSON.stringify({
        type: "message",
        message: "You have a new message",
        timestamp: Date.now(),
      })
    );

    await new Promise((resolve) => setTimeout(resolve, 500));

    // 2. Chat system
    const chatSubscriber = redisClient.getClient().duplicate();
    await chatSubscriber.connect();

    await chatSubscriber.subscribe("chat:room:general");

    chatSubscriber.on("message", (channel: string, message: string) => {
      const chatMessage = JSON.parse(message);
      console.log(
        `💬 Chat message from ${chatMessage.user}: ${chatMessage.text}`
      );
    });

    // Send chat messages
    await redis.publish(
      "chat:room:general",
      JSON.stringify({
        user: "Alice",
        text: "Hello everyone!",
        timestamp: Date.now(),
      })
    );

    await redis.publish(
      "chat:room:general",
      JSON.stringify({
        user: "Bob",
        text: "Hi Alice!",
        timestamp: Date.now(),
      })
    );

    await new Promise((resolve) => setTimeout(resolve, 500));

    // 3. Event-driven architecture
    const eventSubscriber = redisClient.getClient().duplicate();
    await eventSubscriber.connect();

    await eventSubscriber.psubscribe("events:*");

    eventSubscriber.on(
      "pmessage",
      (pattern: string, channel: string, message: string) => {
        const event = JSON.parse(message);
        console.log(
          `🎯 Event ${channel}: ${event.action} - ${JSON.stringify(event.data)}`
        );
      }
    );

    // Publish events
    await redis.publish(
      "events:user:created",
      JSON.stringify({
        action: "user_created",
        data: { userId: "789", email: "newuser@example.com" },
        timestamp: Date.now(),
      })
    );

    await redis.publish(
      "events:order:completed",
      JSON.stringify({
        action: "order_completed",
        data: { orderId: "ORD123", amount: 99.99 },
        timestamp: Date.now(),
      })
    );

    await new Promise((resolve) => setTimeout(resolve, 500));

    // 4. System monitoring
    const monitorSubscriber = redisClient.getClient().duplicate();
    await monitorSubscriber.connect();

    await monitorSubscriber.subscribe("monitor:system");

    monitorSubscriber.on("message", (channel: string, message: string) => {
      const metrics = JSON.parse(message);
      console.log(
        `📈 System metrics: CPU ${metrics.cpu}%, Memory ${metrics.memory}%, Disk ${metrics.disk}%`
      );
    });

    // Simulate system metrics
    await redis.publish(
      "monitor:system",
      JSON.stringify({
        cpu: 45,
        memory: 67,
        disk: 23,
        timestamp: Date.now(),
      })
    );

    await new Promise((resolve) => setTimeout(resolve, 500));

    // Clean up
    await subscriber.disconnect();
    await notificationSubscriber.disconnect();
    await chatSubscriber.disconnect();
    await eventSubscriber.disconnect();
    await monitorSubscriber.disconnect();

    console.log("\n✅ Pub/Sub operations completed successfully!");
  } catch (error) {
    console.error("❌ Error in pub/sub operations:", error);
  } finally {
    await redisClient.disconnect();
  }
}

// Run the example
if (require.main === module) {
  pubSubOperations().catch(console.error);
}

export { pubSubOperations };
