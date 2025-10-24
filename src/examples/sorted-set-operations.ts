import { redisClient } from "../config/redis";

async function sortedSetOperations(): Promise<void> {
  try {
    console.log("📊 Redis Sorted Set Operations Example");
    console.log("======================================");

    await redisClient.connect();
    await redisClient.flushdb();

    const redis = redisClient.getClient();

    // Basic sorted set operations
    console.log("\n📝 Basic Sorted Set Operations:");

    // ZADD - Add members with scores
    await redis.zadd(
      "leaderboard",
      100,
      "player1",
      200,
      "player2",
      150,
      "player3",
      300,
      "player4"
    );
    console.log("Added players to leaderboard");

    // ZRANGE - Get members by rank (lowest to highest)
    const allPlayers = await redis.zrange("leaderboard", 0, -1);
    console.log("All players (by rank):", allPlayers);

    // ZRANGE with scores
    const playersWithScores = await redis.zrange(
      "leaderboard",
      0,
      -1,
      "WITHSCORES"
    );
    console.log("Players with scores:", playersWithScores);

    // ZREVRANGE - Get members by rank (highest to lowest)
    const topPlayers = await redis.zrevrange("leaderboard", 0, 2);
    console.log("Top 3 players:", topPlayers);

    // ZRANK - Get rank of member
    const player2Rank = await redis.zrank("leaderboard", "player2");
    const player2RevRank = await redis.zrevrank("leaderboard", "player2");
    console.log("Player2 rank (ascending):", player2Rank);
    console.log("Player2 rank (descending):", player2RevRank);

    // ZSCORE - Get score of member
    const player2Score = await redis.zscore("leaderboard", "player2");
    console.log("Player2 score:", player2Score);

    // ZCARD - Get number of members
    const playerCount = await redis.zcard("leaderboard");
    console.log("Number of players:", playerCount);

    // ZCOUNT - Count members within score range
    const playersAbove150 = await redis.zcount("leaderboard", 150, "+inf");
    console.log("Players with score >= 150:", playersAbove150);

    // ZRANGEBYSCORE - Get members within score range
    const playersInRange = await redis.zrangebyscore("leaderboard", 100, 200);
    console.log("Players with score 100-200:", playersInRange);

    // ZREMRANGEBYSCORE - Remove members within score range
    await redis.zremrangebyscore("leaderboard", 0, 100);
    const remainingPlayers = await redis.zrange(
      "leaderboard",
      0,
      -1,
      "WITHSCORES"
    );
    console.log("Players after removing score <= 100:", remainingPlayers);

    // ZREM - Remove specific members
    await redis.zrem("leaderboard", "player3");
    const playersAfterRemoval = await redis.zrange(
      "leaderboard",
      0,
      -1,
      "WITHSCORES"
    );
    console.log("Players after removing player3:", playersAfterRemoval);

    // ZINCRBY - Increment member score
    await redis.zincrby("leaderboard", 50, "player2");
    const updatedPlayer2Score = await redis.zscore("leaderboard", "player2");
    console.log("Player2 score after +50:", updatedPlayer2Score);

    // ZUNIONSTORE - Union of multiple sorted sets
    console.log("\n🔄 Set Operations:");

    await redis.zadd("team_a", 100, "alice", 200, "bob", 150, "charlie");
    await redis.zadd("team_b", 120, "david", 180, "eve", 160, "frank");

    await redis.zunionstore("combined_team", 2, "team_a", "team_b");
    const combinedTeam = await redis.zrange(
      "combined_team",
      0,
      -1,
      "WITHSCORES"
    );
    console.log("Combined team:", combinedTeam);

    // ZINTERSTORE - Intersection of multiple sorted sets
    await redis.zadd("active_players", 150, "alice", 200, "bob", 180, "eve");

    await redis.zinterstore("active_team_a", 2, "team_a", "active_players");
    const activeTeamA = await redis.zrange(
      "active_team_a",
      0,
      -1,
      "WITHSCORES"
    );
    console.log("Active team A players:", activeTeamA);

    // ZSCAN - Iterate over sorted set members
    console.log("\n🔍 ZSCAN Operations:");

    let cursor = "0";
    const scannedMembers: string[] = [];

    do {
      const result = await redis.zscan("leaderboard", cursor, "COUNT", 2);
      cursor = result[0];
      const members = result[1];
      scannedMembers.push(...members);
      console.log(`Scan cursor: ${cursor}, members: ${members}`);
    } while (cursor !== "0");

    console.log("All scanned members:", scannedMembers);

    // Practical use cases
    console.log("\n💡 Practical Use Cases:");

    // 1. Leaderboards and rankings
    await redis.zadd(
      "game_leaderboard",
      1000,
      "gamer1",
      1500,
      "gamer2",
      800,
      "gamer3",
      2000,
      "gamer4"
    );

    const topGamers = await redis.zrevrange(
      "game_leaderboard",
      0,
      2,
      "WITHSCORES"
    );
    console.log("Top 3 gamers:", topGamers);

    // Get player's position
    const gamer2Position = await redis.zrevrank("game_leaderboard", "gamer2");
    console.log("Gamer2 position:", gamer2Position + 1); // +1 because rank is 0-based

    // 2. Time-series data
    const timestamp = Date.now();
    await redis.zadd(
      "events",
      timestamp,
      "user_login",
      timestamp + 1000,
      "page_view",
      timestamp + 2000,
      "purchase"
    );

    const recentEvents = await redis.zrevrangebyscore(
      "events",
      "+inf",
      timestamp - 5000
    );
    console.log("Recent events:", recentEvents);

    // 3. Priority queues
    await redis.zadd(
      "task_queue",
      1,
      "urgent_task",
      5,
      "normal_task",
      10,
      "low_priority_task"
    );

    const nextTask = await redis.zpopmin("task_queue");
    console.log("Next task to process:", nextTask);

    // 4. Rate limiting
    const userId = "user123";
    const currentTime = Date.now();
    const windowSize = 60000; // 1 minute

    // Add current request
    await redis.zadd(`rate_limit:${userId}`, currentTime, `req_${currentTime}`);

    // Remove old requests outside window
    await redis.zremrangebyscore(
      `rate_limit:${userId}`,
      0,
      currentTime - windowSize
    );

    // Count requests in current window
    const requestCount = await redis.zcard(`rate_limit:${userId}`);
    console.log(`User ${userId} requests in last minute:`, requestCount);

    // 5. Geospatial data (using scores as coordinates)
    await redis.zadd(
      "locations",
      40.7128,
      "new_york",
      34.0522,
      "los_angeles",
      51.5074,
      "london"
    );

    const locations = await redis.zrange("locations", 0, -1, "WITHSCORES");
    console.log("Locations with coordinates:", locations);

    // 6. Auto-complete suggestions
    await redis.zadd(
      "suggestions",
      0,
      "apple",
      0,
      "application",
      0,
      "apply",
      0,
      "banana",
      0,
      "band"
    );

    // Get suggestions starting with 'app'
    const appSuggestions = await redis.zrangebylex(
      "suggestions",
      "[app",
      "[app\xff"
    );
    console.log('Suggestions starting with "app":', appSuggestions);

    // 7. Session management with expiration
    const sessionId = "session_abc123";
    const expirationTime = Date.now() + 3600000; // 1 hour

    await redis.zadd("active_sessions", expirationTime, sessionId);

    // Clean up expired sessions
    const expiredSessions = await redis.zremrangebyscore(
      "active_sessions",
      0,
      Date.now()
    );
    console.log("Expired sessions cleaned:", expiredSessions);

    console.log("\n✅ Sorted set operations completed successfully!");
  } catch (error) {
    console.error("❌ Error in sorted set operations:", error);
  } finally {
    await redisClient.disconnect();
  }
}

// Run the example
if (require.main === module) {
  sortedSetOperations().catch(console.error);
}

export { sortedSetOperations };
