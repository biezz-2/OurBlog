#!/bin/bash

# Integration verification script for API Gateway

echo "🧪 API Gateway Integration Test"
echo "================================"
echo ""

# Check if gateway is running
echo "1️⃣ Checking if gateway process exists..."
if pgrep -f "gateway" > /dev/null; then
    echo "✅ Gateway process found"
else
    echo "⚠️  Gateway not running. Start with: cd apps/gateway && npm run dev"
fi
echo ""

# Check if Redis is accessible
echo "2️⃣ Checking Redis connection..."
if command -v redis-cli &> /dev/null; then
    if redis-cli ping &> /dev/null; then
        echo "✅ Redis is accessible"
    else
        echo "⚠️  Redis not accessible. Start with: docker-compose up -d redis"
    fi
else
    echo "⚠️  redis-cli not installed. Check Docker: docker-compose up -d redis"
fi
echo ""

# Test health endpoint (if gateway is running)
echo "3️⃣ Testing health endpoint..."
HEALTH_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/health 2>/dev/null)
if [ "$HEALTH_RESPONSE" = "200" ]; then
    echo "✅ Health check passed (HTTP 200)"
    curl -s http://localhost:8080/health | jq '.' 2>/dev/null || echo ""
else
    echo "⚠️  Health endpoint not accessible (HTTP $HEALTH_RESPONSE)"
    echo "   Start gateway: cd apps/gateway && npm run dev"
fi
echo ""

# Test metrics endpoint
echo "4️⃣ Testing metrics endpoint..."
METRICS_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/metrics 2>/dev/null)
if [ "$METRICS_RESPONSE" = "200" ]; then
    echo "✅ Metrics endpoint accessible (HTTP 200)"
    echo "   View at: http://localhost:8080/metrics"
else
    echo "⚠️  Metrics endpoint not accessible"
fi
echo ""

# Check Docker containers
echo "5️⃣ Checking Docker services..."
if command -v docker-compose &> /dev/null || command -v docker &> /dev/null; then
    docker-compose ps 2>/dev/null || docker ps --filter "name=blog" 2>/dev/null
    echo ""
else
    echo "⚠️  Docker not available"
fi

echo "================================"
echo "📊 Test Summary"
echo "================================"
echo ""
echo "Gateway: http://localhost:8080"
echo "Health: http://localhost:8080/health"
echo "Metrics: http://localhost:8080/metrics"
echo "Prometheus: http://localhost:9090"
echo "Grafana: http://localhost:3002 (admin/admin)"
echo ""
echo "To start all services:"
echo "  docker-compose up -d"
echo ""
echo "To start gateway in dev mode:"
echo "  cd apps/gateway && npm run dev"
