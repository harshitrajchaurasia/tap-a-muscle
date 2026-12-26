const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Force tslib to resolve to CJS build.
// Metro's ESM interop wraps ESM as `tslib.default` but tslib only has named
// exports — causing "Cannot destructure '__extends' of 'tslib.default'" error.
// Force certain packages to their CJS builds to avoid `import.meta` usage
// that breaks in Metro's non-module bundle output.
// - tslib: ESM interop wraps as `tslib.default` but tslib only has named exports
// - zustand/middleware: ESM build uses `import.meta.env` in devtools which causes
//   "Cannot use 'import.meta' outside a module" at parse time on web
const originalResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'tslib') {
    return {
      filePath: path.resolve(__dirname, 'node_modules/tslib/tslib.js'),
      type: 'sourceFile',
    };
  }
  // Force zustand ESM middleware → CJS to avoid import.meta
  if (platform === 'web' && moduleName === 'zustand/middleware') {
    return {
      filePath: path.resolve(__dirname, 'node_modules/zustand/middleware.js'),
      type: 'sourceFile',
    };
  }
  if (originalResolveRequest) {
    return originalResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

// Add wasm asset support for expo-sqlite web (wa-sqlite)
config.resolver.assetExts.push('wasm');

// Add COEP and COOP headers to support SharedArrayBuffer
// (required by wa-sqlite's web worker)
config.server.enhanceMiddleware = (middleware) => {
  return (req, res, next) => {
    res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    middleware(req, res, next);
  };
};

module.exports = config;
