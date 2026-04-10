const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Prevent Metro from watching parent directories
config.watchFolders = [__dirname];

// Ignore specific patterns
config.resolver.blockList = [
  // Ignore parent directory files
  /\.\.\/.*/,
  // Ignore common problematic directories
  /.*\/\.git\/.*/,
  /.*\/node_modules\/.*\/node_modules\/.*/,
  /.*\/\.pio\/.*/,
  /.*\/\.cache\/.*/,
  /.*\/build\/.*/,
  /.*\/\.kiro\/.*/,
];

// Ensure proper source extensions for web
config.resolver.sourceExts = [...config.resolver.sourceExts, 'jsx', 'js', 'ts', 'tsx', 'json'];

// Disable Hermes for web platform
config.transformer = {
  ...config.transformer,
  getTransformOptions: async () => ({
    transform: {
      experimentalImportSupport: false,
      inlineRequires: true,
    },
  }),
};

module.exports = config;
