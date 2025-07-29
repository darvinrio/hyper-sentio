# APR Calculation System

## Overview

The APR calculation system calculates Annual Percentage Rates for various tokens using a flexible strategy pattern architecture. It supports multiple input methods and provides backward compatibility with existing implementations.

## Quick Start

```typescript
import { getAPR } from "./apr.js";

// Simple usage
const apr = await getAPR(ctx, MAINNET_TOKEN_ADDRESSES.RSWETH, 18);
console.log(`APR: ${apr.toString()}%`);
```

## Usage Methods

### Method 1: Token Address and Decimals (Original)

```typescript
import { getAPR } from "./apr.js";

// Traditional method - backward compatible
const apr = await getAPR(ctx, MAINNET_TOKEN_ADDRESSES.RSWETH, 18);
console.log(`rswETH APR: ${apr.toString()}%`);
```

### Method 2: Uniswap Token Object

```typescript
import { Token } from "@uniswap/sdk-core";
import { getAPR } from "./apr.js";

// Create Uniswap Token object
const rswethToken = new Token(
  1, // chainId
  MAINNET_TOKEN_ADDRESSES.RSWETH,
  18, // decimals
  "rswETH", // symbol
  "Restaked Swell ETH", // name (optional)
);

const apr = await getAPR(ctx, rswethToken);
```

### Method 3: TokenConfig Object

```typescript
import { TokenConfig } from "../shared/types.js";
import { getAPR } from "./apr.js";

const tokenConfig: TokenConfig = {
  token: new Token(1, MAINNET_TOKEN_ADDRESSES.EZETH, 18, "ezETH"),
  points: [
    {
      campaignId: "swell-points",
      pointId: "ezeth-staking",
      startTimestamp: BigInt(1640995200),
      endTimestamp: BigInt(1672531200),
      baseRatePerHour: 0.5,
      multiplier: 1.2,
    },
  ],
};

const apr = await getAPR(ctx, tokenConfig);
```

## Supported Tokens

### RSW/SW/MSW ETH Tokens

- **Tokens**: rswETH, swETH, mswETH, SY-rswETH
- **Chains**: Mainnet, Swellchain
- **Method**: Rate-based APR calculation using historical price changes

### Balancer Rate Provider Tokens

- **Tokens**: ezETH, pzETH, weETH, rsETH, wstETH, earnBTC, earnETH
- **Method**: Uses Balancer rate providers for APR calculation

### Specialized Tokens

- **sUSDe**: Uses vesting rewards and total assets
- **Zero APR**: ETH, WETH, WBTC, USDe, SWELL tokens return 0%

## Architecture

The system uses a strategy pattern with the following components:

- **`TokenAPRStrategy`**: Base interface for all strategies
- **`TokenRegistry`**: Manages and routes tokens to appropriate strategies
- **Individual strategies**: Handle specific token types (RSWETHStrategy, BalancerTokenStrategy, etc.)

## Adding New Components

### Adding a New Token Strategy

#### 1. Create the Strategy Class

```typescript
class NewTokenStrategy implements TokenAPRStrategy {
  private readonly supportedTokens = [
    SWELLCHAIN_TOKEN_ADDRESSES.NEW_TOKEN,
    MAINNET_TOKEN_ADDRESSES.NEW_TOKEN,
  ];

  canHandle(token: string): boolean {
    return this.supportedTokens.includes(token);
  }

  async calculateAPR(
    ctx: EthContext,
    token: string,
    decimals: number,
  ): Promise<BigDecimal> {
    // Your calculation logic here
    return BigDecimal(0);
  }
}
```

#### 2. Register the Strategy

```typescript
// In TokenRegistry.ts
private strategies: TokenAPRStrategy[] = [
  new RSWETHStrategy(),
  new BalancerTokenStrategy(),
  new SUSDEStrategy(),
  new NewTokenStrategy(), // Add your new strategy
  new ZeroAPRStrategy(),
];
```

### Adding Tokens to Existing Strategies

#### BalancerTokenStrategy - Simple Rate Provider

```typescript
// In BalancerTokenStrategy.ts
private readonly tokenConfig = new Map([
  // Add your new token
  [SWELLCHAIN_TOKEN_ADDRESSES.NEW_TOKEN, {
    rateProvider: VAULT_RATE_PROVIDERS.NEW_TOKEN
  }],
  [MAINNET_TOKEN_ADDRESSES.NEW_TOKEN, {
    rateProvider: VAULT_RATE_PROVIDERS.NEW_TOKEN
  }],
  // ... existing tokens
]);
```

#### BalancerTokenStrategy - With Historical Comparison

```typescript
[SWELLCHAIN_TOKEN_ADDRESSES.NEW_TOKEN, {
  rateProvider: VAULT_RATE_PROVIDERS.NEW_TOKEN,
  oldRateProvider: VAULT_RATE_PROVIDERS.NEW_TOKEN_OLD
}],
```

#### ZeroAPRStrategy - Adding Zero-APR Tokens

```typescript
// In ZeroAPRStrategy.ts
class ZeroAPRStrategy implements TokenAPRStrategy {
  private readonly supportedTokens = [
    // Native tokens
    SWELLCHAIN_TOKEN_ADDRESSES.ETH,
    MAINNET_TOKEN_ADDRESSES.ETH,

    // Add your new zero-APR token here
    SWELLCHAIN_TOKEN_ADDRESSES.NEW_ZERO_TOKEN,
    MAINNET_TOKEN_ADDRESSES.NEW_ZERO_TOKEN,
  ];
}
```

## Error Handling

All APR calculations include comprehensive error handling:

```typescript
try {
  const apr = await getAPR(ctx, tokenAddress, decimals);
} catch (error) {
  console.error("APR calculation failed:", error.message);
  // Error details are automatically logged to ctx.eventLogger
}
```

## Migration from Legacy Implementation

### Before (Legacy)

```typescript
// Old monolithic function
const apr = await getAPR(ctx, MAINNET_TOKEN_ADDRESSES.RSWETH, 18);
```

### After (Current)

```typescript
// Same signature still works - backward compatible
const apr = await getAPR(ctx, MAINNET_TOKEN_ADDRESSES.RSWETH, 18);

// Plus new options available
const token = new Token(1, MAINNET_TOKEN_ADDRESSES.RSWETH, 18);
const aprFromToken = await getAPR(ctx, token);
```

## Testing Your Changes

1. **Add unit tests** for your strategy
2. **Test with both chains** - Swellchain and Mainnet addresses
3. **Verify error handling** for edge cases
4. **Test all input methods** - string, Token object, and TokenConfig

```typescript
// Example test structure
describe("NewTokenStrategy", () => {
  it("should calculate APR correctly", async () => {
    const apr = await getAPR(ctx, MAINNET_TOKEN_ADDRESSES.NEW_TOKEN, 18);
    expect(apr.gt(0)).toBe(true);
  });
});
```

## Architecture Benefits

- **Type Safety**: Multiple input types with TypeScript overloads
- **Maintainability**: Strategy pattern separates concerns
- **Extensibility**: Easy to add new token types
- **Backward Compatibility**: Existing code continues to work
- **Error Handling**: Comprehensive logging and error management
- **Performance**: Efficient token routing and caching

## Strategy Registration Order

⚠️ **Important**: The order of strategies in `TokenRegistry` matters! Place specific strategies before general ones:

```typescript
private strategies: TokenAPRStrategy[] = [
  new RSWETHStrategy(),           // Most specific first
  new BalancerTokenStrategy(),
  new SUSDEStrategy(),
  new FixedAPRStrategy(),        // Fixed rates before zero
  new ZeroAPRStrategy(),         // Zero strategy near end
];
```

More specific strategies should match first to avoid overshadowing by catch-all strategies.
