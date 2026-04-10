# Troubleshooting Guide

## "EMFILE: too many open files" Error

This is a common macOS issue with Metro Bundler's file watcher.

### Solution 1: Use Metro Config (Already Applied)
We've created `metro.config.js` that prevents Metro from watching parent directories.

### Solution 2: Clear Cache and Restart
```bash
# Clear all caches
npx expo start --clear

# Or manually clear
rm -rf node_modules/.cache
rm -rf .expo
```

### Solution 3: Increase File Limit (If Still Failing)
```bash
# Check current limit
ulimit -n

# Increase temporarily (for current terminal session)
ulimit -n 65536

# Then start Expo
npm start
```

### Solution 4: Install Watchman (Recommended)
Watchman is more efficient at watching files:

```bash
# Install via Homebrew
brew install watchman

# Clear Watchman cache
watchman watch-del-all

# Start Expo
npm start
```

### Solution 5: Move Project Location
If your project is in a deeply nested directory with many parent folders, consider moving it:

```bash
# Move to a simpler location
mv ~/Desktop/project/esp\ firmware/zesco-home-app ~/zesco-home-app
cd ~/zesco-home-app
npm start
```

## "react-native version mismatch" Warning

Already fixed! We updated to `react-native@0.73.6`.

## Metro Bundler Taking Long Time

First time after clearing cache is slow (1-2 minutes). This is normal.

**What's happening:**
- Metro is rebuilding the JavaScript bundle
- All dependencies are being processed
- Cache is being regenerated

**Be patient:** Wait 2-3 minutes on first start.

## App Won't Load on Device

### Check Network
```bash
# Ensure your computer and phone are on same network
ifconfig | grep "inet "

# Your phone should be on same subnet (e.g., 192.168.x.x)
```

### Try Different Connection Method
```bash
# Start with tunnel (slower but more reliable)
npx expo start --tunnel

# Or use LAN
npx expo start --lan

# Or use localhost (simulator only)
npx expo start --localhost
```

## "Cannot connect to Metro" on Physical Device

### Option 1: Use Tunnel Mode
```bash
npx expo start --tunnel
```

### Option 2: Manually Set Dev Server
1. Shake device to open dev menu
2. Tap "Settings"
3. Enter your computer's IP manually
4. Example: `192.168.1.100:8081`

### Option 3: Check Firewall
```bash
# Temporarily disable macOS firewall
# System Preferences → Security & Privacy → Firewall

# Or allow Node.js through firewall
```

## Build Errors

### Clear Everything and Reinstall
```bash
# Remove all caches and dependencies
rm -rf node_modules
rm -rf .expo
rm -rf .expo-shared
rm package-lock.json

# Reinstall
npm install

# Start fresh
npx expo start --clear
```

### Check Node Version
```bash
# Check version
node --version

# Should be 18.x or higher
# If not, install via nvm:
nvm install 18
nvm use 18
```

## iOS Simulator Issues

### Simulator Not Opening
```bash
# Open manually
open -a Simulator

# Then press 'i' in Expo terminal
```

### "Unable to boot simulator"
```bash
# Reset simulator
xcrun simctl erase all

# Restart Xcode
killall Simulator
open -a Simulator
```

## Android Emulator Issues

### Emulator Not Starting
```bash
# List available emulators
emulator -list-avds

# Start specific emulator
emulator -avd Pixel_5_API_33

# Then press 'a' in Expo terminal
```

### "adb not found"
```bash
# Add to PATH (add to ~/.zshrc or ~/.bash_profile)
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/tools
export PATH=$PATH:$ANDROID_HOME/platform-tools

# Reload shell
source ~/.zshrc
```

## Runtime Errors

### "Cannot find module"
```bash
# Reinstall dependencies
rm -rf node_modules
npm install

# Clear Metro cache
npx expo start --clear
```

### "Invariant Violation" or "Element type is invalid"
Usually means a component import is wrong.

**Check:**
- Import statements are correct
- Component names match exports
- No circular dependencies

### WebSocket Connection Fails

**Check ESP32:**
```bash
# Ping ESP32
ping 192.168.1.100

# Test WebSocket with curl
curl http://192.168.1.100/api/energy \
  -H "X-API-Token: YOUR_TOKEN"
```

**Check App Settings:**
- IP address is correct
- Token matches ESP32
- Phone on same WiFi network

## Performance Issues

### App Running Slow

**Development Mode:**
- Development builds are slower
- Enable Fast Refresh: shake device → "Enable Fast Refresh"

**Production Build:**
```bash
# Build optimized version
eas build --platform ios
eas build --platform android
```

### Metro Bundler Using Too Much CPU

```bash
# Reduce workers
npx expo start --max-workers 2

# Or disable minification in dev
# (already disabled by default)
```

## Expo Go vs Development Build

### When to Use Expo Go
- ✅ Quick testing
- ✅ No custom native code
- ✅ Standard Expo modules only

### When to Use Development Build
- ✅ Custom native modules
- ✅ Need specific native features
- ✅ Production-like testing

```bash
# Create development build
npx expo run:ios
npx expo run:android
```

## Still Having Issues?

### Get Detailed Logs

**Metro Bundler:**
```bash
npx expo start --verbose
```

**Device Logs:**
```bash
# iOS
npx react-native log-ios

# Android
npx react-native log-android
```

**Expo Diagnostics:**
```bash
npx expo-doctor
```

### Common Quick Fixes

```bash
# The "turn it off and on again" for React Native:
rm -rf node_modules
rm -rf .expo
rm package-lock.json
npm install
npx expo start --clear
```

### Check Expo Status
Visit [status.expo.dev](https://status.expo.dev) to see if Expo services are down.

### Get Help
- Expo Forums: [forums.expo.dev](https://forums.expo.dev)
- React Native Discord: [reactiflux.com](https://www.reactiflux.com)
- Stack Overflow: Tag with `expo` and `react-native`

## Prevention Tips

### Best Practices

1. **Use Watchman**: `brew install watchman`
2. **Keep Dependencies Updated**: `npm outdated`
3. **Clear Cache Regularly**: `npx expo start --clear`
4. **Use Git**: Commit working states
5. **Avoid Deep Nesting**: Keep project in simple path

### Recommended Setup

```bash
# Install Watchman
brew install watchman

# Use Node 18 LTS
nvm install 18
nvm use 18

# Keep Expo CLI updated
npm install -g expo-cli@latest

# Use Yarn (optional, but faster)
npm install -g yarn
yarn install
```

### Project Structure
```
~/projects/
  └── zesco-home-app/     # Simple path
      ├── src/
      ├── node_modules/
      └── package.json
```

Avoid:
```
~/Desktop/project/esp firmware/zesco-home-app/  # Too nested, spaces in path
```

## Quick Reference

### Start Commands
```bash
npm start              # Normal start
npm start -- --clear   # Clear cache
npm start -- --tunnel  # Use tunnel
npm start -- --lan     # Use LAN
```

### Platform Commands
```bash
npm run ios            # iOS simulator
npm run android        # Android emulator
npm run web            # Web browser
```

### Debugging Commands
```bash
npx expo-doctor        # Check setup
npx expo start -c      # Clear cache
watchman watch-del-all # Clear Watchman
```
