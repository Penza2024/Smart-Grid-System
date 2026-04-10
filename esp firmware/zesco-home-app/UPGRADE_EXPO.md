# Upgrade Expo SDK

Your app is currently on Expo SDK 50, but your Expo Go app is SDK 54. You need to upgrade.

## Option 1: Upgrade to SDK 51 (Recommended)

```bash
cd zesco-home-app

# Upgrade Expo SDK
npx expo install expo@latest

# Upgrade all dependencies to match
npx expo install --fix

# Clear cache and restart
rm -rf node_modules .expo
npm install
npx expo start --clear
```

## Option 2: Use iOS Simulator (No Upgrade Needed)

If you don't want to upgrade, use the iOS simulator which can run any SDK version:

```bash
# Start Expo
npm start

# Press 'i' to open iOS simulator
# The simulator will install the correct Expo Go version automatically
```

## Option 3: Downgrade Expo Go (Not Recommended)

You cannot downgrade Expo Go on physical iOS devices. Only simulators support older versions.

## After Upgrading

1. Delete and reinstall Expo Go app on your phone
2. Or use the simulator
3. Scan the QR code again

## Troubleshooting

If you get dependency errors after upgrading:

```bash
# Remove everything
rm -rf node_modules package-lock.json .expo

# Reinstall
npm install

# Fix dependencies
npx expo-doctor

# Start fresh
npx expo start --clear
```

## What Changed in SDK 51+

- Better performance
- Updated React Native version
- Improved Metro bundler
- Bug fixes and security updates

Your app code should work without changes!
