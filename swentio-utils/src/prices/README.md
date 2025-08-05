# Swentio Prices Module

The Swentio prices module provides a unified interface for fetching token prices across multiple oracles and pricing strategies. It uses a strategy pattern with a registry system that automatically routes price requests to the appropriate oracle based on token address.

## Table of Contents

- [Core Functions](#core-functions)
- [Architecture](#architecture)
- [Usage Examples](#usage-examples)
- [Adding New Assets](#adding-new-assets)
- [Available Strategies](#available-strategies)
- [Helper Functions](#helper-functions)
- [Utility Functions](#utility-functions)
- [Error Handling](#error-handling)
- [Development Guidelines](#development-guidelines)

## Core Functions

### `getEthExchangeRate(ctx, token)`

Retrieves the ETH exchange rate for a given token.

**Parameters:**

- `ctx: EthContext` - Ethereum context for blockchain interactions
- `token: string | Token | TokenConfig` - Token address, Uniswap Token object, or TokenConfig

**Returns:** `Promise<BigDecimal>` - Exchange rate in ETH

**Example:**

```typescript
import { getEthExchangeRate } from "@swentio/utils/prices";
import { Token } from "@uniswap/sdk-core";

// Using token address
const ethRate1 = await getEthExchangeRate(
  ctx,
  "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
);

// Using Uniswap Token
const usdcToken = new Token(
  1,
  "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  6,
  "USDC",
);
const ethRate2 = await getEthExchangeRate(ctx, usdcToken);

// Using TokenConfig
const ethRate3 = await getEthExchangeRate(ctx, tokenConfig);
```

### `getUsdExchangeRate(ctx, token)`

Retrieves the USD exchange rate for a given token.

**Parameters:**

- `ctx: EthContext` - Ethereum context for blockchain interactions
- `token: string | Token | TokenConfig` - Token address, Uniswap Token object, or TokenConfig

**Returns:** `Promise<BigDecimal>` - Exchange rate in USD

**Example:**

```typescript
import { getUsdExchangeRate } from "@swentio/utils/prices";

const usdRate = await getUsdExchangeRate(
  ctx,
  "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
);
console.log(`USDC price: $${usdRate.toString()}`);
```

## Architecture

The pricing system uses a **Strategy Pattern** with the following components:

### 1. OracleRegistry

The central registry that manages all pricing strategies and routes requests to appropriate handlers.

### 2. TokenOracleStrategy Interface

All pricing strategies implement this interface:

```typescript
interface TokenOracleStrategy {
  name(): string;
  canHandle(token: string): boolean;
  getEthExchangeRate(ctx: EthContext, token: string): Promise<BigDecimal>;
  getUsdExchangeRate(ctx: EthContext, token: string): Promise<BigDecimal>;
}
```

### 3. Strategy Priority

Strategies are executed in order of priority (as defined in `OracleRegistry`):

1. **RedstoneOracleStrategy** - Redstone oracles
2. **ChainlinkOracleStrategy** - Chainlink price feeds
3. **ERC4626OracleStrategy** - ERC4626 vault shares
4. **BalancerRateOracleStrategy** - Balancer rate providers
5. **PtPendleOracleStrategy** - Pendle PT tokens
6. **SwellEthOracleStrategy** - Swell staking derivatives
7. **LidoOracleStrategy** - Lido staking derivatives
8. **M0Strategy** - M0 protocol tokens
9. **EtherFiOracleStrategy** - EtherFi liquid staking
10. **UniswapOracleStrategy** - Uniswap V3 pools
11. **CurveOracleStrategy** - Curve stable swap pools
12. **FixedRateOracleStrategy** - Fixed price configurations
13. **CoingeckoStrategy** - CoinGecko price API (fallback)

## Usage Examples

### Basic Price Fetching

```typescript
import { getEthExchangeRate, getUsdExchangeRate } from "@swentio/utils/prices";

async function fetchPrices(ctx: EthContext) {
  // Get USDC price in ETH and USD
  const usdcEthRate = await getEthExchangeRate(
    ctx,
    MAINNET_TOKEN_ADDRESSES.USDC,
  );
  const usdcUsdRate = await getUsdExchangeRate(
    ctx,
    MAINNET_TOKEN_ADDRESSES.USDC,
  );

  console.log(`USDC/ETH: ${usdcEthRate.toString()}`);
  console.log(`USDC/USD: ${usdcUsdRate.toString()}`);
}
```

### Historical Price Queries

```typescript
import { getChainlinkPrice } from "@swentio/utils/prices/utils";

// Get historical Chainlink price
const historicalPrice = await getChainlinkPrice(
  ctx,
  "0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419", // ETH/USD oracle
  EthChainId.ETHEREUM,
  new Date("2024-01-01T00:00:00Z"),
);
```

### Cross-Chain Price Fetching

```typescript
// Get price from different chain
const veloPrice = await getUsdExchangeRate(
  ctx,
  SWELLCHAIN_TOKEN_ADDRESSES.XVELO,
);
// This automatically uses Optimism Chainlink oracle for VELO
```

## Adding New Assets

To add support for a new asset, you need to add it to the appropriate strategy. Here are the common patterns:

### 1. Adding a Chainlink-supported Token

Edit `src/prices/strategies/chainlink.ts`:

```typescript
// Add to the tokenToChainlink map
[
  YOUR_TOKEN_ADDRESS,
  {
    oracle: CHAINLINK_ORACLES.YOUR_TOKEN_USD, // Add oracle address to constants
    denom: "USD", // or "ETH" or "BTC"
    chainId: EthChainId.ETHEREUM, // Optional, defaults to Ethereum
    decimals: 18, // Optional, defaults to 18
  },
],
```

### 2. Adding a Fixed-Rate Token

Edit `src/prices/strategies/fixed.ts`:

```typescript
// Add to the tokenToFixed map
[
  YOUR_TOKEN_ADDRESS,
  {
    value: 1.0, // Fixed price value
    baseAsset: "USD", // "USD", "ETH", or "BTC"
    validUntil: 1750000000, // Optional: UNIX timestamp when rate expires
  },
],
```

### 3. Adding a CoinGecko Token

Edit `src/prices/strategies/coingecko.ts`:

```typescript
// Add to the tokenToCoingecko map
[
  YOUR_TOKEN_ADDRESS,
  {
    id: "YOUR_COINGECKO_ID", // CoinGecko token ID
  },
],
```

### 4. Adding Constants

Add token addresses to `src/shared/constants.ts`:

```typescript
export const MAINNET_TOKEN_ADDRESSES = {
  // ... existing tokens
  YOUR_TOKEN: "0x...",
};

export const CHAINLINK_ORACLES = {
  // ... existing oracles
  YOUR_TOKEN_USD: "0x...",
};
```

### 5. Creating a New Strategy

For complex pricing logic, create a new strategy:

```typescript
// src/prices/strategies/yourStrategy.ts
import { TokenOracleStrategy } from "../types.js";
import { EthContext } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";

export class YourOracleStrategy implements TokenOracleStrategy {
  name = () => "YourStrategy";

  private readonly supportedTokens = new Set([
    "0x...", // Your token addresses
  ]);

  canHandle(token: string): boolean {
    return this.supportedTokens.has(token);
  }

  async getEthExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    // Your ETH pricing logic
    return BigDecimal(0);
  }

  async getUsdExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    // Your USD pricing logic
    return BigDecimal(0);
  }
}
```

Then register it in `src/prices/registry/OracleRegistry.ts`:

```typescript
import { YourOracleStrategy } from "../strategies/yourStrategy.js";

export class OracleRegistry {
  private strategies: TokenOracleStrategy[] = [
    // ... existing strategies
    new YourOracleStrategy(),
    // ... rest of strategies
  ];
}
```

## Available Strategies

### ChainlinkOracleStrategy

Uses Chainlink price feeds for reliable, decentralized price data.

**Supported tokens:** WBTC, WETH, XVELO (on Optimism)

### CoingeckoStrategy

Fallback strategy using CoinGecko API for price data.

**Supported tokens:** WHYPE

### FixedRateOracleStrategy

For tokens with fixed exchange rates (like stablecoins or temporarily fixed rates).

**Supported tokens:** SWELL, USDT, USDT0, USDXL

### ERC4626OracleStrategy

For ERC4626 vault shares, calculates price based on share price.

### UniswapOracleStrategy

Uses Uniswap V3 pool slot0 data for spot prices.

### BalancerRateOracleStrategy

Uses Balancer rate providers for pool-based assets.

### Additional Strategies

- **RedstoneOracleStrategy** - Redstone oracle integration
- **PtPendleOracleStrategy** - Pendle principal tokens
- **SwellEthOracleStrategy** - Swell liquid staking tokens
- **LidoOracleStrategy** - Lido staking derivatives
- **CurveOracleStrategy** - Curve stable swap oracle prices
- **EtherFiOracleStrategy** - EtherFi liquid staking
- **M0Strategy** - M0 protocol tokens

## Helper Functions

The module provides convenient helper functions for common price queries:

```typescript
import {
  getEthUsdPrice,
  getBtcUsdPrice,
  getBtcEthPrice,
  getHypeUsdPrice,
} from "@swentio/utils/prices/helpers";

// Get current ETH price in USD
const ethPrice = await getEthUsdPrice(ctx);

// Get current BTC price in USD
const btcPrice = await getBtcUsdPrice(ctx);

// Get BTC/ETH exchange rate
const btcEthRate = await getBtcEthPrice(ctx);

// Get HYPE price in USD
const hypePrice = await getHypeUsdPrice(ctx);
```

## Utility Functions

### Oracle-Specific Utilities

```typescript
import {
  getChainlinkPrice,
  getRedstonePrice,
  getSlot0Price,
  getCurveOraclePrice,
  getRate,
  getBalancerRateApr,
} from "@swentio/utils/prices/utils";

// Chainlink price with custom timestamp
const chainlinkPrice = await getChainlinkPrice(
  ctx,
  "0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419", // ETH/USD oracle
  EthChainId.ETHEREUM,
  new Date("2024-01-01"),
);

// Uniswap V3 spot price
const spotPrice = await getSlot0Price(
  "0x88e6A0c2dDD26FEEb64F039a2c41296FcB3f5640", // ETH/USDC pool
  wethToken,
  usdcToken,
  ctx,
);

// Generic rate provider
const rate = await getRate(ctx, "0x...rateProvider", 18);

// Balancer rate with APR calculation
const apr = await getBalancerRateApr(ctx, "0x...rateProvider");
```

## Error Handling

The pricing system uses a fallback mechanism:

1. **FallthroughError** - Thrown when a strategy should be skipped
2. **Strategy Chain** - If one strategy fails, the next one is tried
3. **Final Error** - If all strategies fail, the last error is thrown

```typescript
import { FallthroughError } from "@swentio/utils/shared/error";

try {
  const price = await getUsdExchangeRate(ctx, tokenAddress);
} catch (error) {
  if (error instanceof FallthroughError) {
    console.log("No pricing strategy available for this token");
  } else {
    console.log("Pricing failed:", error.message);
  }
}
```

## Development Guidelines

### 1. Strategy Priority

Place more reliable strategies (like Chainlink) before fallback strategies (like CoinGecko).

### 2. Error Handling

- Use `FallthroughError` when a strategy should skip to the next one
- Throw regular errors for actual failures
- Include meaningful error messages with token addresses

### 3. Constants Management

Keep all token addresses and oracle addresses in the shared constants file for easy maintenance.

### 4. Cross-Chain Support

When adding cross-chain tokens, specify the correct `chainId` in strategy configurations.

## Common Patterns

### Adding Multi-Chain Support

```typescript
// In strategy implementation
const config = this.tokenToConfig.get(token);
const chainId = config?.chainId || EthChainId.ETHEREUM;
const price = await getSomePrice(ctx, oracleAddress, chainId);
```

### Implementing Rate Conversions

```typescript
// Converting between denominations
if (denom === "USD") return price;
if (denom === "ETH") {
  const ethUsd = await getEthUsdPrice(ctx);
  return price.multipliedBy(ethUsd);
}
```

### Historical Price Support

```typescript
// Most utility functions support custom timestamps
const historicalPrice = await getChainlinkPrice(
  ctx,
  oracleAddress,
  chainId,
  new Date("2024-01-01"),
);
```

This pricing module provides a flexible and extensible foundation for price data across the Swell ecosystem. When in doubt, follow the existing patterns and add comprehensive error handling.
