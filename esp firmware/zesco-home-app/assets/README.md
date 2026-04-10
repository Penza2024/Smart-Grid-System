# App Assets

This directory should contain your app icons and splash screens.

## Required Files

- `icon.png` - App icon (1024x1024px)
- `splash.png` - Splash screen (1284x2778px for iOS)
- `adaptive-icon.png` - Android adaptive icon (1024x1024px)
- `favicon.png` - Web favicon (48x48px)

## Quick Setup

For now, you can generate placeholder icons:

```bash
# Install expo-cli if not already installed
npm install -g expo-cli

# Generate default icons
npx expo prebuild --clean
```

Or create your own icons and place them in this directory.

## Icon Guidelines

- Use PNG format
- Transparent background for icon.png
- Solid background color for splash.png
- Follow platform guidelines:
  - iOS: https://developer.apple.com/design/human-interface-guidelines/app-icons
  - Android: https://developer.android.com/guide/practices/ui_guidelines/icon_design_adaptive
