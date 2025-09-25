#!/bin/bash

echo "🧹 Deep cleaning React Native project for fresh build..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_status() {
    echo -e "${BLUE}[CLEANUP]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Check if we're in the correct directory
if [ ! -f "package.json" ]; then
    echo -e "${RED}[ERROR]${NC} package.json not found. Please run this script from your React Native project root."
    exit 1
fi

print_status "Starting deep cleanup process..."

# 1. Stop all Metro and React Native processes
print_status "Stopping all React Native processes..."
pkill -f "react-native" || true
pkill -f "metro" || true

# 2. Clear all Node.js caches
print_status "Clearing Node.js and npm caches..."
rm -rf node_modules
rm -rf package-lock.json
rm -rf yarn.lock
npm cache clean --force

# 3. Clear all React Native caches
print_status "Clearing React Native caches..."
rm -rf ~/.cache/react-native-cli
rm -rf $TMPDIR/react-*
rm -rf $TMPDIR/metro-*
rm -rf $TMPDIR/haste-map-*

# 4. Clear all Gradle caches (global and local)
print_status "Clearing all Gradle caches..."
rm -rf ~/.gradle/caches
rm -rf ~/.gradle/daemon
rm -rf android/.gradle
rm -rf android/app/.cxx
rm -rf android/app/build
rm -rf android/build

# 5. Clear iOS caches (if exists)
if [ -d "ios" ]; then
    print_status "Clearing iOS caches..."
    rm -rf ios/build
    rm -rf ios/Pods
    rm -rf ios/Podfile.lock
    rm -rf ios/main.jsbundle
    rm -rf ios/main.jsbundle.map
fi

# 6. Clear Windows caches (if exists)
if [ -d "windows" ]; then
    print_status "Clearing Windows caches..."
    rm -rf windows/x64
    rm -rf windows/example/packages.lock.json
fi

# 7. Install dependencies with proper flags
print_status "Installing dependencies with React version compatibility..."
npm install --legacy-peer-deps --no-audit

print_success "Deep cleanup complete! 🎉"
print_warning "You can now run 'npm run android' for a fresh build"

echo ""
echo "=== NEXT STEPS ==="
echo "1. Run: npm run android"
echo "2. If build fails, check your device is connected: adb devices"
echo "3. Make sure Android Studio/Emulator is running"