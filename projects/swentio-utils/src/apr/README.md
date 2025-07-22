# APR Token Strategy System

## Overview

This system uses the Strategy Pattern to handle APR calculations for different token types.

## Architecture

- `TokenAPRStrategy`: Base interface for all strategies
- `TokenRegistry`: Manages and routes tokens to appropriate strategies
- Individual strategy implementations for different token types

## Adding a New Token Strategy

### 1. Create the Strategy Class

```ts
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

### 2. Register the Strategy

```ts
// In TokenRegistry.ts
private strategies: TokenAPRStrategy[] = [
  new RSWETHStrategy(),
  new BalancerTokenStrategy(),
  new SUSDEStrategy(),
  new NewTokenStrategy(), // Add your new strategy
  new ZeroAPRStrategy(),
];
```

## Adding Tokens to BalancerTokenStrategy

### Simple Rate Provider Token

```ts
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

### Token Requiring Historical Comparison

```ts
[SWELLCHAIN_TOKEN_ADDRESSES.NEW_TOKEN, {
  rateProvider: VAULT_RATE_PROVIDERS.NEW_TOKEN,
  oldRateProvider: VAULT_RATE_PROVIDERS.NEW_TOKEN_OLD
}],
```

## Adding Tokens to ZeroAPRStrategy

The `ZeroAPRStrategy` handles tokens that don't have APR calculations and should return 0%.

### Adding a Token with Zero APR

```ts
// In ZeroAPRStrategy.ts
class ZeroAPRStrategy implements TokenAPRStrategy {
  private readonly supportedTokens = [
    ...

    // Add your new zero-APR token here
    SWELLCHAIN_TOKEN_ADDRESSES.NEW_ZERO_TOKEN,
    MAINNET_TOKEN_ADDRESSES.NEW_ZERO_TOKEN,
  ];
  ...
}
```

## Testing Your Changes

1. Add unit tests for your strategy
2. Test with both Swellchain and Mainnet addresses
3. Verify error handling for edge cases
