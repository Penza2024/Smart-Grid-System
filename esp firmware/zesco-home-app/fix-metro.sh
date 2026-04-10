#!/bin/bash

echo "🔧 Fixing Metro Bundler file watcher issues..."
echo ""

# Check if watchman is installed
if ! command -v watchman &> /dev/null; then
    echo "⚠️  Watchman not installed. Installing via Homebrew..."
    if command -v brew &> /dev/null; then
        brew install watchman
    else
        echo "❌ Homebrew not found. Please install Watchman manually:"
        echo "   brew install watchman"
        exit 1
    fi
fi

echo "✅ Watchman installed"

# Clear watchman cache
echo "🧹 Clearing Watchman cache..."
watchman watch-del-all

# Clear Metro cache
echo "🧹 Clearing Metro cache..."
rm -rf node_modules/.cache
rm -rf .expo
rm -rf .expo-shared

# Clear temp files
echo "🧹 Clearing temp files..."
rm -rf /tmp/metro-*
rm -rf /tmp/haste-map-*

# Increase file limit
echo "📈 Increasing file descriptor limit..."
ulimit -n 65536

echo ""
echo "✅ All done! Now run:"
echo "   npm start"
echo ""
echo "If you still have issues, see TROUBLESHOOTING.md"
