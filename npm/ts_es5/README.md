# Resource Directory (ES5 + TypeScript + Babel + Webpack)

Lightweight, dependency-minimal resource directory page compiled directly from TypeScript to an ES5 UMD bundle (`dist/resource-directory.min.js`) via Babel and Webpack.

## How the Toolchain Works

- **`tsconfig.json` (`tsc --noEmit` & VS Code):** Handles type-checking and editor IntelliSense against TypeScript 7 (`ES2025` target, `isolatedModules: true`). It does not emit intermediate `.js` files.
- **`webpack.config.js` (`babel-loader`):** Loads `./src/resource-directory.ts` directly, strips TypeScript annotations with `@babel/preset-typescript`, and transpiles everything down to ES5 with `@babel/preset-env` (`forceAllTransforms: true`, `ie: "9"`, `ios: "6"`).
- **Mustache.js:** Renders card HTML templates without modern template literal syntax or `unsafe-eval` compilation.

## Quick Start

1. Install dependencies:

   ```bash
   npm install
   ```

2. Type-check and build the minified ES5 bundle:

   ```bash
   npm run build
   ```

   - `npm run typecheck` runs `tsc --noEmit` to verify types.
   - `npm run bundle` runs `webpack --config webpack.config.js` and outputs `dist/resource-directory.min.js`.

3. Serve the directory over HTTP (so `./index.json` loads via `XMLHttpRequest` without `file://` restrictions):

   ```bash
   python3 -m http.server 8080
   ```

   Then open `http://127.0.0.1:8080/resource_directory_bundled.html`.

## ES5 & Legacy Browser Notes

- Keep templates in normal single/double-quoted string arrays (`[...].join("\n")`) rather than ES2015 template literals so older WebKit engines never encounter uncompiled backticks.
- Do not rely on ES6+ built-in globals (`Promise`, `Map`, `Set`, `Array.prototype.includes`, `Object.assign`) unless you explicitly include a polyfill, as `@babel/preset-env` without `useBuiltIns` transforms syntax rather than global runtime APIs.

## Why ES5 Is Needed

- **Legacy browser & device compatibility:**

  Targeting older clients such as iOS 6+ and legacy desktop browsers requires ES5 syntax so older WebKit/JavaScript engines can parse and execute the bundle without syntax errors.

   ```
   AI: Babel Alone Won't Make Modern React + MUI Work on ES5
   ```

- **Safe UMD/script-tag consumption:**

  Emitting an ES5 bundle with `target: ["web", "es5"]` and `library.type: "umd"` lets the page load `dist/...min.js` directly via a standard `<script>` tag without assuming modern ES modules or newer runtime syntax.

- **Separation of type-checking and transpilation:**

  TypeScript 7 (`tsc`) does not support `--target es5`, so keeping `tsconfig.json` on `ES2025` for type-checking while `@babel/preset-env` handles ES5 downleveling lets you use modern TypeScript tooling and editor support while still producing ES5 output.

