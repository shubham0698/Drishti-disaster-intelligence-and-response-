#!/usr/bin/env bash
# ==============================================================================
# DRISHTI: Disaster Risk Intelligence & Response System
# One-Click Launch Script (Linux / macOS)
# ==============================================================================

set -e

echo "================================================================================"
echo "🛡️  DRISHTI - Disaster Risk Intelligence & Tactical Decision Support System"
echo "    National Disaster Management Authority (NDMA) & NER-EOC Shillong Hub"
echo "================================================================================"

# Check for Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Error: Node.js is not installed. Please install Node.js 18+ to run DRISHTI."
    exit 1
fi

echo "📦 Node.js Version: $(node -v)"
echo "📦 npm Version:     $(npm -v)"

# Install Node dependencies if missing
if [ ! -d "node_modules" ]; then
    echo "🔄 Installing project dependencies (npm install)..."
    npm install
else
    echo "✅ Dependencies already installed."
fi

# Ensure .env exists from .env.example if missing
if [ ! -f ".env" ] && [ -f ".env.example" ]; then
    echo "⚙️ Creating default .env configuration from .env.example..."
    cp .env.example .env
fi

echo ""
echo "🚀 Starting DRISHTI Full-Stack Command Center..."
echo "🌐 Local Access URL: http://localhost:3000"
echo "📡 Server Port:      3000"
echo "================================================================================"
echo "Press Ctrl+C to stop the server."
echo ""

# Run the project
npm run dev
