#!/bin/bash

echo "🚀 Redis Lab Setup Script"
echo "========================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js (v16 or higher) first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    echo "❌ Node.js version 16 or higher is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ npm $(npm -v) detected"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi

# Check if Docker is available
if command -v docker &> /dev/null; then
    echo "🐳 Docker detected"
    echo "📋 You can start Redis using Docker Compose:"
    echo "   docker-compose up -d"
    echo ""
    echo "🌐 Redis Commander will be available at: http://localhost:8081"
    echo "🔗 Redis server will be available at: localhost:6379"
else
    echo "⚠️  Docker not detected"
    echo "📋 Please install Redis server manually:"
    echo "   - Ubuntu/Debian: sudo apt-get install redis-server"
    echo "   - macOS: brew install redis"
    echo "   - Windows: Download from https://redis.io/download"
fi

echo ""
echo "🎉 Setup complete! You can now:"
echo ""
echo "1. Start Redis server (if not using Docker):"
echo "   redis-server"
echo ""
echo "2. Run the main application:"
echo "   npm run dev"
echo ""
echo "3. Try the examples:"
echo "   npm run example:basic"
echo "   npm run example:strings"
echo "   npm run example:lists"
echo "   npm run example:sets"
echo "   npm run example:hashes"
echo "   npm run example:sorted-sets"
echo "   npm run example:pubsub"
echo "   npm run example:transactions"
echo "   npm run example:streams"
echo "   npm run example:performance"
echo ""
echo "📚 Read the README.md for detailed documentation"
echo "Happy learning! 🚀"
