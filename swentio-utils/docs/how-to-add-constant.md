# How to Add Constants

The `swentio-utils` package serves as the single source of truth for all addresses and protocol constants.

## 1. Locate `constants.ts`

Open `swentio-utils/src/shared/constants.ts`.

## 2. Add Your Constant

### Token Addresses

If you are adding a new token, add it to the appropriate chain object:

```typescript
export const MAINNET_TOKEN_ADDRESSES = {
  // ... existing tokens
  NEW_TOKEN: "0x...",
};
```

### Protocol Configurations

For new protocols or specific contract addresses, create a new exported object or add to an existing one:

```typescript
export const NEW_PROTOCOL_CONSTANTS = {
  FACTORY: "0x...",
  ROUTER: "0x...",
};
```

## 3. Rebuild

After adding constants, rebuild the package to make them available to other processors:

```bash
make swentio-utils
```

## 4. Usage

Import the constants in your processor:

```typescript
import { constants } from "@swell-network/swentio-utils";

const address = constants.MAINNET_TOKEN_ADDRESSES.NEW_TOKEN;
```
