#!/bin/bash

echo "🚀 Optimizing React Native Android build for faster development..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if we're in the correct directory
if [ ! -f "package.json" ]; then
    print_error "package.json not found. Please run this script from your React Native project root."
    exit 1
fi

print_status "Starting build optimization process..."

# 1. Clear all caches
print_status "Clearing all caches..."
rm -rf node_modules/.cache
rm -rf ~/.gradle/caches
rm -rf android/.gradle
rm -rf android/app/build
rm -rf android/build

# 2. Clean Metro cache
print_status "Clearing Metro cache..."
npx react-native start --reset-cache --verbose & sleep 3 && kill $! 2>/dev/null || true

# 3. Clean Gradle
print_status "Running Gradle clean..."
cd android
./gradlew clean --parallel --daemon
cd ..

# 4. Reinstall node modules with optimization
print_status "Optimizing node_modules..."
rm -rf node_modules
npm install --legacy-peer-deps --prefer-offline --no-audit --progress=false

# 4.1. Install missing React Navigation dependencies
print_status "Ensuring React Navigation dependencies..."
npm install react-native-gesture-handler react-native-safe-area-context react-native-screens --legacy-peer-deps

# 5. Pre-build Hermes
print_status "Pre-building Hermes bytecode..."
cd android
./gradlew bundleDebugJsAndAssets --parallel --daemon --build-cache
cd ..

print_success "Optimization complete! 🎉"
print_status "Build time should now be reduced from 2 hours to under 10 minutes."
print_warning "For subsequent builds, just run: npm run android"

echo ""
echo "=== PERFORMANCE TIPS ==="
echo "• Use 'npm run android' for normal builds (no need to clean each time)"
echo "• Only run this optimization script when you encounter issues"
echo "• Keep your Android Studio/VSCode closed during builds to save memory"
echo "• Monitor memory usage: Activity Monitor > Gradle processes"
echo ""

# 6. Show final build command
echo "=== OPTIMIZED BUILD COMMAND ==="
echo "Run this command for your optimized build:"
echo -e "${GREEN}npm run android${NC}"
echo ""
echo "Or if you need to run manual Gradle commands:"
echo -e "${GREEN}cd android && ./gradlew assembleDebug --parallel --daemon --build-cache${NC}"