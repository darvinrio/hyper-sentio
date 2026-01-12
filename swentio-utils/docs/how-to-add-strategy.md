# How to Add a Strategy

This guide explains how to add new Price or APR strategies to `swentio-utils`.

## 1. Implement the Strategy Interface

Create a new file in `swentio-utils/src/apr/strategies/` (for APR) or `swentio-utils/src/prices/strategies/` (for Prices).

Your class must implement the `TokenAPRStrategy` or `TokenOracleStrategy` interface.

```typescript
// Example: NewAPRStrategy.ts
import { TokenAPRStrategy, AprOutput } from "../types";
import { EthContext } from "@sentio/sdk/eth";

export class NewAPRStrategy implements TokenAPRStrategy {
  canHandle(token: string): boolean {
    // Return true if this strategy handles the given token address
    // Typically checks against a known constant or list of addresses
    return token.toLowerCase() === "0x...";
  }

  async getAPR(ctx: EthContext, token: string): Promise<AprOutput> {
    // Implement your APR calculation logic here
    return {
      apr: 0.05, // 5%
      aprType: "SINGLE",
      aprMetadata: "new-strategy-rewards",
    };
  }
}
```

## 2. Register the Strategy

Once implemented, you must register your strategy in the Registry so it can be discovered.

### For APR Strategies

Open `swentio-utils/src/apr/registry/TokenRegistry.ts`.

1. Import your new strategy.
2. Add it to the `strategies` array in the `TokenRegistry` class.

```typescript
// swentio-utils/src/apr/registry/TokenRegistry.ts
import { NewAPRStrategy } from "../strategies/NewAPRStrategy.js";

export class TokenRegistry {
  private strategies: TokenAPRStrategy[] = [
    // ... existing strategies
    new NewAPRStrategy(), // <-- Add your strategy here
    new FixedAPRStrategy(), // Keep generic fallbacks last
  ];
  // ...
}
```

### For Price Strategies

Open `swentio-utils/src/prices/registry/PriceRegistry.ts` and follow the same pattern.

## 3. Rebuild

After adding the strategy, rebuild the `swentio-utils` package:

```bash
make swentio-utils
```
