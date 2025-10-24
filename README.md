# Redis Lab - Node.js TypeScript Redis Learning Project

A comprehensive Node.js TypeScript project for learning and experimenting with Redis using the popular `ioredis` package.

## 🚀 Features

- **Complete Redis Setup**: Ready-to-use Redis client configuration with TypeScript
- **Comprehensive Examples**: Detailed examples for all Redis data types and operations
- **Performance Testing**: Built-in performance benchmarking tools
- **Type Safety**: Full TypeScript support with proper type definitions
- **Modern Tooling**: ESLint, Prettier, and modern development workflow

## 📋 Prerequisites

- Node.js (v16 or higher)
- Redis server (v6 or higher)
- npm or yarn

## 🛠️ Installation

1. **Clone or download this project**

   ```bash
   cd redis-lab
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start Redis server**

   ```bash
   # Using Docker (recommended)
   docker run -d --name redis-server -p 6379:6379 redis:latest

   # Or install Redis locally
   # Ubuntu/Debian: sudo apt-get install redis-server
   # macOS: brew install redis
   # Windows: Download from https://redis.io/download
   ```

4. **Verify Redis connection**
   ```bash
   npm run dev
   ```

## 📚 Available Examples

### Basic Operations

```bash
npm run example:basic
```

Demonstrates fundamental Redis operations like SET, GET, EXISTS, DEL, INCR, and more.

### String Operations

```bash
npm run example:strings
```

Advanced string operations including bit operations, expiration, and conditional operations.

### List Operations

```bash
npm run example:lists
```

Complete list operations including LPUSH, RPUSH, LPOP, RPOP, blocking operations, and use cases like stacks and queues.

### Set Operations

```bash
npm run example:sets
```

Set operations including SADD, SREM, SINTER, SUNION, SDIFF, and practical use cases like tagging systems and unique visitor tracking.

### Hash Operations

```bash
npm run example:hashes
```

Hash operations including HSET, HGET, HGETALL, HINCRBY, and use cases like user sessions, product catalogs, and configuration management.

### Sorted Set Operations

```bash
npm run example:sorted-sets
```

Sorted set operations including ZADD, ZRANGE, ZRANK, ZSCORE, and use cases like leaderboards, time-series data, and priority queues.

### Pub/Sub Operations

```bash
npm run example:pubsub
```

Publish/Subscribe operations including PUBLISH, SUBSCRIBE, PSUBSCRIBE, and real-world use cases like notifications and chat systems.

### Transaction Operations

```bash
npm run example:transactions
```

Transaction operations including MULTI, EXEC, DISCARD, WATCH, and optimistic locking patterns for financial operations and inventory management.

### Stream Operations

```bash
npm run example:streams
```

Stream operations including XADD, XREAD, XGROUP, and use cases like event sourcing, message queues, and real-time analytics.

### Performance Testing

```bash
npm run example:performance
```

Comprehensive performance testing for all Redis operations with benchmarking and optimization recommendations.

## 🏗️ Project Structure

```
redis-lab/
├── src/
│   ├── config/
│   │   └── redis.ts          # Redis client configuration
│   ├── types/
│   │   └── redis.ts          # TypeScript type definitions
│   ├── examples/
│   │   ├── basic-operations.ts
│   │   ├── string-operations.ts
│   │   ├── list-operations.ts
│   │   ├── set-operations.ts
│   │   ├── hash-operations.ts
│   │   ├── sorted-set-operations.ts
│   │   ├── pubsub.ts
│   │   ├── transactions.ts
│   │   ├── streams.ts
│   │   └── performance-test.ts
│   └── index.ts              # Main entry point
├── package.json
├── tsconfig.json
└── README.md
```

## 🔧 Configuration

### Environment Variables

You can configure Redis connection using environment variables:

```bash
export REDIS_HOST=localhost
export REDIS_PORT=6379
export REDIS_PASSWORD=your_password
export REDIS_DB=0
```

### Redis Client Configuration

The Redis client is configured in `src/config/redis.ts` with the following features:

- **Connection Management**: Automatic reconnection and error handling
- **Event Handlers**: Connection status monitoring
- **Type Safety**: Full TypeScript support
- **Flexible Configuration**: Environment-based configuration

## 🚀 Development Scripts

```bash
# Development
npm run dev              # Run main application
npm run dev:watch        # Run with file watching

# Building
npm run build            # Compile TypeScript
npm run start            # Run compiled JavaScript

# Examples
npm run example:basic    # Basic operations
npm run example:strings  # String operations
npm run example:lists    # List operations
npm run example:sets     # Set operations
npm run example:hashes   # Hash operations
npm run example:sorted-sets # Sorted set operations
npm run example:pubsub   # Pub/Sub operations
npm run example:transactions # Transaction operations
npm run example:streams  # Stream operations
npm run example:performance # Performance testing

# Utilities
npm run clean            # Clean build directory
```

## 💡 Learning Path

### Beginner Level

1. Start with `basic-operations.ts` to understand fundamental Redis commands
2. Explore `string-operations.ts` for advanced string manipulation
3. Learn about `list-operations.ts` for sequential data handling

### Intermediate Level

4. Study `set-operations.ts` for unique data collections
5. Master `hash-operations.ts` for structured data storage
6. Understand `sorted-set-operations.ts` for ranked data

### Advanced Level

7. Explore `pubsub.ts` for real-time messaging
8. Learn `transactions.ts` for data consistency
9. Study `streams.ts` for event sourcing and message queues
10. Run `performance-test.ts` for optimization insights

## 🔍 Key Redis Concepts Covered

### Data Types

- **Strings**: Text and binary data
- **Lists**: Ordered collections
- **Sets**: Unique collections
- **Hashes**: Field-value mappings
- **Sorted Sets**: Ranked collections
- **Streams**: Log-like data structures

### Operations

- **CRUD Operations**: Create, Read, Update, Delete
- **Atomic Operations**: Thread-safe operations
- **Transactions**: Multi-command atomicity
- **Pub/Sub**: Message broadcasting
- **Persistence**: Data durability options

### Performance

- **Pipelining**: Batch operations
- **Connection Pooling**: Efficient connection management
- **Memory Optimization**: Data structure efficiency
- **Benchmarking**: Performance measurement

## 🛡️ Best Practices

1. **Use Appropriate Data Structures**: Choose the right Redis data type for your use case
2. **Implement Error Handling**: Always handle connection and operation errors
3. **Monitor Performance**: Use performance testing to optimize operations
4. **Set Expiration**: Use TTL for temporary data
5. **Use Transactions**: Ensure data consistency when needed
6. **Connection Management**: Properly manage Redis connections
7. **Memory Management**: Monitor and optimize memory usage

## 🐛 Troubleshooting

### Common Issues

1. **Connection Refused**

   - Ensure Redis server is running
   - Check host and port configuration
   - Verify firewall settings

2. **Memory Issues**

   - Monitor Redis memory usage
   - Set appropriate maxmemory policy
   - Use data structure optimization

3. **Performance Issues**
   - Use pipelines for bulk operations
   - Optimize data structures
   - Consider Redis clustering

## 📖 Additional Resources

- [Redis Documentation](https://redis.io/documentation)
- [ioredis Documentation](https://github.com/luin/ioredis)
- [Redis Data Types](https://redis.io/docs/data-types/)
- [Redis Commands](https://redis.io/commands/)

## 🤝 Contributing

Feel free to contribute to this project by:

- Adding new examples
- Improving existing code
- Fixing bugs
- Adding documentation

## 📄 License

This project is licensed under the MIT License.

## 🎯 Next Steps

After mastering these examples, consider exploring:

- Redis Modules (RedisJSON, RedisSearch, etc.)
- Redis Clustering
- Redis Sentinel
- Redis Streams for complex event processing
- Redis with different programming languages
- Redis in production environments

Happy learning! 🚀
