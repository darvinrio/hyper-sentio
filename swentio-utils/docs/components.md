# Swentio Utils Components

The `swentio-utils` package is modularized into several key components.

## Core Modules

### 💰 Prices (`src/prices`)

Handles all price Oracle logic. It uses a "Strategy" pattern to find the best way to price a token (e.g., Chainlink, Redstone, Uniswap Spot, Curve Oracle).

### 📈 APR (`src/apr`)

Calculates yields for various tokens. Similar to Prices, it uses a Strategy pattern. Use `apr.getAPR(ctx, token)` to get the annualized yield for any supported token.

### 🛠️ Shared (`src/shared`)

Contains:

- **Constants**: `constants.ts` - All contract addresses.
- **Utils**: `utils.ts` - Helpers for block timestamps, formatting, etc.
- **Types**: `types.ts` - Shared TypeScript interfaces.

### 🔄 Pendle (`src/pendle`)

Specific utilities for the Pendle ecosystem, including PT/YT pricing and rate calculations.

### 🎯 Points (`src/shared/points.ts`)

Standardized configurations for tracking points (e.g., EigenLayer points, Swell Pearls) to ensure consistent logic across dashboards.

## Architecture

The library is designed to be:

- **Stateless**: Functions take a `Context` and return data.
- **Extensible**: New strategies can be added without changing core logic.
- **Type-Safe**: All outputs are strictly typed.
