// Redis data types and interfaces

export interface RedisString {
  key: string;
  value: string | number;
  ttl?: number; // Time to live in seconds
}

export interface RedisList {
  key: string;
  values: (string | number)[];
}

export interface RedisSet {
  key: string;
  members: (string | number)[];
}

export interface RedisHash {
  key: string;
  fields: Record<string, string | number>;
}

export interface RedisSortedSetMember {
  score: number;
  member: string | number;
}

export interface RedisSortedSet {
  key: string;
  members: RedisSortedSetMember[];
}

export interface RedisStreamMessage {
  id: string;
  fields: Record<string, string>;
}

export interface RedisStream {
  key: string;
  messages: RedisStreamMessage[];
}

export interface RedisTransaction {
  commands: string[];
  watchKeys?: string[];
}

export interface RedisPubSubMessage {
  channel: string;
  message: string;
}

export interface RedisPerformanceMetrics {
  operation: string;
  duration: number;
  success: boolean;
  error?: string;
}

export interface RedisBenchmarkResult {
  operation: string;
  totalOperations: number;
  totalTime: number;
  operationsPerSecond: number;
  averageLatency: number;
  errors: number;
}

// Utility types
export type RedisKey = string;
export type RedisValue = string | number | Buffer;
export type RedisField = string;
export type RedisScore = number | string;

// Redis command result types
export type RedisCommandResult =
  | string
  | number
  | string[]
  | number[]
  | null
  | boolean;

// Error types
export class RedisError extends Error {
  constructor(message: string, public code?: string) {
    super(message);
    this.name = "RedisError";
  }
}

export class RedisConnectionError extends RedisError {
  constructor(message: string) {
    super(message, "CONNECTION_ERROR");
    this.name = "RedisConnectionError";
  }
}

export class RedisCommandError extends RedisError {
  constructor(message: string) {
    super(message, "COMMAND_ERROR");
    this.name = "RedisCommandError";
  }
}
