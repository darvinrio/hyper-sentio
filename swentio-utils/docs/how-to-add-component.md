# How to Add a Component

If you need to add a new functional area to `swentio-utils` (e.g., a new protocol integration or a new category of utils):

## 1. Create Directory

Create a new folder in `swentio-utils/src/` (e.g., `swentio-utils/src/new-module/`).

## 2. Implement Logic

Add your TypeScript files. Ensure you export your main functions or classes.

## 3. Create Index

Create an `index.ts` in your new folder to export the public API of that module.

```typescript
// swentio-utils/src/new-module/index.ts
export * from "./my-logic";
export * from "./types";
```

## 4. Export from Root

Update `swentio-utils/src/index.ts` to export your new module. This makes it accessible via `import { newModule } from "@swell-network/swentio-utils"`.

```typescript
// swentio-utils/src/index.ts
export * as newModule from "./new-module/index.js";
```

## 5. Rebuild

Run `make swentio-utils` to generate the build artifacts.
