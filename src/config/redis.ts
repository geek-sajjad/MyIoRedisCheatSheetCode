import Redis from "ioredis";

export interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  db?: number;
  retryDelayOnFailover?: number;
  maxRetriesPerRequest?: number;
  lazyConnect?: boolean;
}

export class RedisClient {
  private redis: Redis;

  constructor(config: RedisConfig) {
    const redisOptions: any = {
      host: config.host,
      port: config.port,
      db: config.db || 0,
      maxRetriesPerRequest: config.maxRetriesPerRequest || 3,
      lazyConnect: config.lazyConnect || true,
    };

    if (config.password) {
      redisOptions.password = config.password;
    }

    this.redis = new Redis(redisOptions);

    this.setupEventHandlers();
  }

  private setupEventHandlers(): void {
    this.redis.on("connect", () => {
      console.log("✅ Redis client connected");
    });

    this.redis.on("ready", () => {
      console.log("🚀 Redis client ready");
    });

    this.redis.on("error", (error) => {
      console.error("❌ Redis client error:", error);
    });

    this.redis.on("close", () => {
      console.log("🔌 Redis client connection closed");
    });

    this.redis.on("reconnecting", () => {
      console.log("🔄 Redis client reconnecting...");
    });
  }

  async connect(): Promise<void> {
    try {
      await this.redis.connect();
    } catch (error) {
      console.error("Failed to connect to Redis:", error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    try {
      await this.redis.disconnect();
    } catch (error) {
      console.error("Failed to disconnect from Redis:", error);
      throw error;
    }
  }

  getClient(): Redis {
    return this.redis;
  }

  async ping(): Promise<string> {
    return await this.redis.ping();
  }

  async info(): Promise<string> {
    return await this.redis.info();
  }

  async flushdb(): Promise<string> {
    return await this.redis.flushdb();
  }

  async flushall(): Promise<string> {
    return await this.redis.flushall();
  }
}

// Default configuration
const envPassword = process.env["REDIS_PASSWORD"];
export const defaultRedisConfig: RedisConfig = {
  host: process.env["REDIS_HOST"] || "localhost",
  port: parseInt(process.env["REDIS_PORT"] || "6379"),
  ...(envPassword && { password: envPassword }),
  db: parseInt(process.env["REDIS_DB"] || "0"),
  retryDelayOnFailover: 100,
  maxRetriesPerRequest: 3,
  lazyConnect: true,
};

// Create default Redis client instance
export const redisClient = new RedisClient(defaultRedisConfig);
