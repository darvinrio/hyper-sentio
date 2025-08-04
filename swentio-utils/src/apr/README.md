# Swentio APR Module

The Swentio APR module provides a unified interface for calculating Annual Percentage Rates (APR) across various token types and yield-generating assets. It uses a strategy pattern with a registry system that automatically routes APR calculations to the appropriate strategy based on token address.

## Table of Contents

- [Core Functions](#core-functions)
- [Architecture](#architecture)
- [Usage Examples](#usage-examples)
- [Adding New Assets](#adding-new-assets)
- [Available Strategies](#available-strategies)
- [Helper Functions](#helper-functions)
- [Error Handling](#error-handling)
- [Development Guidelines](#development-guidelines)

## Core Functions

### `getAPR(ctx, token, decimals)`

Calculates the Annual Percentage Rate for a given token using address and decimals (original signature).

**Parameters:**

- `ctx: EthContext` - Ethereum context for blockchain interactions
- `token: string` - Token contract address
- `decimals: number` - Number of decimal places for the token

**Returns:** `Promise<BigDecimal>` - APR as a percentage

**Example:**

```typescript
import { getAPR } from "@swentio/utils/apr";

const apr = await getAPR(ctx, MAINNET_TOKEN_ADDRESSES.RSWETH, 18);
console.log(`APR: ${apr.toString()}%`);
```

### `getAPR(ctx, token)`

Calculates the Annual Percentage Rate for a given token using Uniswap Token object.

**Parameters:**

- `ctx: EthContext` - Ethereum context for blockchain interactions
- `token: Token` - Uniswap Token object containing address and decimals

**Returns:** `Promise<BigDecimal>` - APR as a percentage

**Example:**

```typescript
import { getAPR } from "@swentio/utils/apr";
import { Token } from "@uniswap/sdk-core";

const rswethToken = new Token(1, MAINNET_TOKEN_ADDRESSES.RSWETH, 18, "rswETH");
const apr = await getAPR(ctx, rswethToken);
console.log(`APR: ${apr.toString()}%`);
```

### `getAPR(ctx, tokenConfig)`

Calculates the Annual Percentage Rate for a token configuration object with associated point campaigns.

**Parameters:**

- `ctx: EthContext` - Ethereum context for blockchain interactions
- `tokenConfig: TokenConfig` - Configuration object containing token and points information

**Returns:** `Promise<BigDecimal>` - APR as a percentage

**Example:**

```typescript
import { getAPR } from "@swentio/utils/apr";

const config: TokenConfig = {
  token: new Token(1, MAINNET_TOKEN_ADDRESSES.EZETH, 18, "ezETH"),
  points: [{ campaignId: "campaign1", pointId: "point1", ... }]
};
const apr = await getAPR(ctx, config);
```

## Architecture

The APR system uses a **Strategy Pattern** with the following components:

### 1. TokenRegistry

The central registry that manages all APR calculation strategies and routes requests to appropriate handlers.

### 2. TokenAPRStrategy Interface

All APR strategies implement this interface:

```typescript
interface TokenAPRStrategy {
  canHandle(token: string): boolean;
  calculateAPR(ctx: EthContext, token: string, decimals: number): Promise<BigDecimal>;
}
```

### 3. Strategy Priority

Strategies are executed in order of priority (as defined in `TokenRegistry`):

1. **SWETHStrategy** - Swell liquid staking tokens (rswETH, swETH, mswETH)
2. **BalancerTokenStrategy** - Balancer rate provider tokens
3. **PtPendleAprStrategy** - Pendle principal tokens
4. **SUSDEStrategy** - Ethena sUSDe tokens
5. **ZEROAprStrategy** - Non-yielding tokens (ETH, WETH, stablecoins)
6. **HWHLPStrategy** - Hyperwave HLP tokens
7. **M0Strategy** - M0 protocol tokens
8. **FraxLendStrategy** - FraxLend protocol tokens

## Usage Examples

### Basic APR Calculation

```typescript
import { getAPR } from "@swentio/utils/apr";

async function calculateTokenAPR(ctx: EthContext) {
  // Traditional method - backward compatible
  const rswethApr = await getAPR(ctx, MAINNET_TOKEN_ADDRESSES.RSWETH, 18);
  console.log(`rswETH APR: ${rswethApr.toString()}%`);
  
  // Using Token object
  const ezethToken = new Token(1, MAINNET_TOKEN_ADDRESSES.EZETH, 18, "ezETH");
  const ezethApr = await getAPR(ctx, ezethToken);
  console.log(`ezETH APR: ${ezethApr.toString()}%`);
}
```

### Working with TokenConfig

```typescript
import { getAPR } from "@swentio/utils/apr";
import { TokenConfig } from "@swentio/utils/shared/types";

const tokenConfig: TokenConfig = {
  token: new Token(1, MAINNET_TOKEN_ADDRESSES.PZETH, 18, "pzETH"),
  points: [
    {
      campaignId: "swell-points",
      pointId: "pzeth-staking",
      startTimestamp: BigInt(1640995200),
      endTimestamp: BigInt(1672531200),
      baseRatePerHour: 0.5,
      multiplier: 1.2,
    },
  ],
};

const apr = await getAPR(ctx, tokenConfig);
```

### Cross-Chain APR Calculation

```typescript
// Works with both Mainnet and Swellchain addresses
const mainnetApr = await getAPR(ctx, MAINNET_TOKEN_ADDRESSES.RSWETH, 18);
const swellchainApr = await getAPR(ctx, SWELLCHAIN_TOKEN_ADDRESSES.RSWETH, 18);
// Both use the same strategy automatically
```

## Adding New Assets

To add support for a new asset, you need to add it to the appropriate strategy. Here are the common patterns:

### 1. Adding to Swell Strategy (rswETH, swETH, mswETH)

Edit `src/apr/strategies/swell.ts`:

```typescript
export class SWETHStrategy implements TokenAPRStrategy {
  private readonly supportedTokens = [
    SWELLCHAIN_TOKEN_ADDRESSES.RSWETH,
    MAINNET_TOKEN_ADDRESSES.RSWETH,
    // Add your new Swell token
    MAINNET_TOKEN_ADDRESSES.NEW_SWELL_TOKEN,
    SWELLCHAIN_TOKEN_ADDRESSES.NEW_SWELL_TOKEN,
  ];
  // ... rest of implementation
}
```

### 2. Adding to Balancer Strategy

Edit `src/apr/strategies/balancer.ts`:

```typescript
export class BalancerTokenStrategy implements TokenAPRStrategy {
  private readonly tokenConfig = new Map([
    // Simple rate provider
    [
      MAINNET_TOKEN_ADDRESSES.NEW_TOKEN,
      {
        rateProvider: VAULT_RATE_PROVIDERS.NEW_TOKEN,
      },
    ],
    
    // With historical comparison
    [
      MAINNET_TOKEN_ADDRESSES.COMPLEX_TOKEN,
      {
        rateProvider: VAULT_RATE_PROVIDERS.COMPLEX_TOKEN,
        oldRateProvider: VAULT_RATE_PROVIDERS.COMPLEX_TOKEN_OLD,
      },
    ],
  ]);
}
```

### 3. Adding Zero-APR Tokens

Edit `src/apr/strategies/zero.ts`:

```typescript
export class ZEROAprStrategy implements TokenAPRStrategy {
  private readonly supportedTokens = [
    // Existing tokens
    SWELLCHAIN_TOKEN_ADDRESSES.ETH,
    MAINNET_TOKEN_ADDRESSES.ETH,
    
    // Add your non-yielding token
    MAINNET_TOKEN_ADDRESSES.NEW_STABLECOIN,
    SWELLCHAIN_TOKEN_ADDRESSES.NEW_STABLECOIN,
  ];
}
```

### 4. Creating a New Strategy

For complex APR logic, create a new strategy:

```typescript
// src/apr/strategies/yourStrategy.ts
import { TokenAPRStrategy } from "../types.js";
import { EthContext } from "@sentio/sdk/eth";
import { BigDecimal } from "@sentio/sdk";

export class YourTokenStrategy implements TokenAPRStrategy {
  private readonly supportedTokens = [
    "0x...", // Your token addresses
  ];

  canHandle(token: string): boolean {
    return this.supportedTokens.includes(token);
  }

  async calculateAPR(
    ctx: EthContext,
    token: string,
    decimals: number,
  ): Promise<BigDecimal> {
    // Your APR calculation logic
    // Example: rate-based calculation
    const currentRate = await getCurrentRate(ctx, token);
    const historicalRate = await getHistoricalRate(ctx, token);
    const timeDiff = await getTimeDifference(ctx);
    
    const rateDiff = currentRate.div(historicalRate).minus(1);
    const annualizedAPR = rateDiff.times(365).times(100).div(timeDiff);
    
    return annualizedAPR;
  }
}
```

Then register it in `src/apr/registry/TokenRegistry.ts`:

```typescript
import { YourTokenStrategy } from "../strategies/yourStrategy.js";

export class TokenRegistry {
  private strategies: TokenAPRStrategy[] = [
    new SWETHStrategy(),
    new BalancerTokenStrategy(),
    new YourTokenStrategy(), // Add your strategy
    // Order matters - more specific first
    new ZEROAprStrategy(),
  ];
}
```

### 5. Adding Constants

Add token addresses to `src/shared/constants.ts`:

```typescript
export const MAINNET_TOKEN_ADDRESSES = {
  // ... existing tokens
  NEW_TOKEN: "0x...",
};

export const VAULT_RATE_PROVIDERS = {
  // ... existing providers
  NEW_TOKEN: "0x...",
};
```

## Available Strategies

### SWETHStrategy

Calculates APR for Swell liquid staking tokens using rate-based calculations.

**Supported tokens:** rswETH, swETH, mswETH, SY-rswETH

**Method:** Compares current and historical exchange rates to calculate yield

### BalancerTokenStrategy

Uses Balancer rate providers for yield calculation.

**Supported tokens:** ezETH, pzETH, weETH, rsETH, wstETH

**Method:** Calls `getBalancerRateApr` utility function with rate providers

### PtPendleAprStrategy

Calculates APR for Pendle principal tokens.

**Method:** Uses Pendle-specific yield mechanics

### SUSDEStrategy

Calculates APR for Ethena sUSDe tokens.

**Method:** Uses vesting rewards and total assets calculations

### ZEROAprStrategy

Returns 0% APR for non-yielding tokens.

**Supported tokens:** ETH, WETH, WBTC, USDe, USDT, SWELL

**Method:** Always returns `BigDecimal(0)`

### Additional Strategies

- **HWHLPStrategy** - Hyperwave HLP tokens
- **M0Strategy** - M0 protocol tokens
- **FraxLendStrategy** - FraxLend protocol tokens

## Helper Functions

### Metadata Functions

```typescript
import { getMetadataId } from "@swentio/utils/apr/metadata";

// Get metadata ID for a token
const metadataId = getMetadataId(ctx, MAINNET_TOKEN_ADDRESSES.RSWETH);
const tokenMetadataId = getMetadataId(ctx, tokenObject);
const configMetadataId = getMetadataId(ctx, tokenConfig);
```

### Utility Functions

```typescript
import { bigD2Num } from "@swentio/utils/apr/utils";
import { sumAprOutputArray } from "@swentio/utils/apr/sum";

// Convert BigDecimal to number with specified decimal places
const aprNumber = bigD2Num(aprBigDecimal, 2); // 2 decimal places

// Sum multiple APR outputs
const totalApr = sumAprOutputArray([
  { apr: 5, aprType: "SINGLE", aprMetadata: "rsweth" },
  { apr: [2, 8], aprType: "RANGE", aprMetadata: "points" }
]);
// Returns: { apr: [7, 13], aprType: "RANGE" }
```

## Error Handling

The APR system includes comprehensive error handling:

```typescript
import { FallthroughError } from "@swentio/utils/shared/error";

try {
  const apr = await getAPR(ctx, tokenAddress, decimals);
} catch (error) {
  if (error instanceof FallthroughError) {
    console.log("No APR strategy available for this token");
  } else {
    console.log("APR calculation failed:", error.message);
  }
  // Error details are automatically logged to ctx.eventLogger
}
```

### Error Types

1. **FallthroughError** - No strategy can handle the token
2. **Calculation Errors** - Blockchain calls fail or mathematical errors
3. **Configuration Errors** - Missing rate providers or invalid setup

## Development Guidelines

### 1. Strategy Priority

Place more specific strategies before general ones in the registry:

```typescript
private strategies: TokenAPRStrategy[] = [
  new SWETHStrategy(),           // Most specific first
  new BalancerTokenStrategy(),
  new PtPendleAprStrategy(),
  new SUSDEStrategy(),
  new ZEROAprStrategy(),         // General fallback last
];
```

### 2. Error Handling

- Include meaningful error messages with token addresses
- Log calculation steps for debugging
- Handle edge cases (zero time differences, missing data)

### 3. Cross-Chain Support

When adding cross-chain tokens, ensure the strategy handles different chains correctly:

```typescript
// Example from SWETHStrategy
const ethBlock = await getChainBlockAtTimestamp(ctx, EthChainId.ETHEREUM);
const rswETH = getRswETHContract(EthChainId.ETHEREUM, contractAddress);
```

## Common Patterns

### Rate-Based APR Calculation

```typescript
// Compare current and historical rates
const currentRate = await getRate(ctx, token);
const historicalRate = await getHistoricalRate(ctx, token);
const timeDiff = getCurrentTime() - getHistoricalTime();

const rateDiff = currentRate.div(historicalRate).minus(1);
const apr = rateDiff.times(365).times(100).div(timeDiffInDays);
```

### Multi-Token Support

```typescript
// Support both mainnet and sidechain versions
private readonly supportedTokens = [
  MAINNET_TOKEN_ADDRESSES.TOKEN,
  SWELLCHAIN_TOKEN_ADDRESSES.TOKEN,
  HYPEREVM_TOKEN_ADDRESSES.TOKEN,
];
```

### Backward Compatibility

The module maintains backward compatibility with the original function signature while adding new functionality:

```typescript
// All of these work
const apr1 = await getAPR(ctx, tokenAddress, decimals);  // Original
const apr2 = await getAPR(ctx, tokenObject);             // New
const apr3 = await getAPR(ctx, tokenConfig);             // New
```

This APR module provides a flexible and extensible foundation for yield calculations across the Swell ecosystem. When in doubt, follow the existing patterns and ensure comprehensive error handling.
