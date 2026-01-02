# Swentio Utils

Comprehensive utility library for Sentio-based Swell Network ecosystem integrations. This package provides price oracles, APR calculations, token utilities, and cross-chain helpers.

## 📚 Documentation

Detailed guides and references can be found in the **[docs/](./docs/)** folder:

- [Components Overview](./docs/components.md): Architecture and core modules.
- **[Function Glossary](./docs/glossary.md)**: Reference for all available functions.
- [How to Add a Strategy](./docs/how-to-add-strategy.md): Adding new Price or APR strategies.
- **[How to Add Constants](./docs/how-to-add-constant.md)**: Adding new tokens or protocol configs.
- **[How to Add a Component](./docs/how-to-add-component.md)**: Creating new utility modules.

## 🚀 Quick Start

```typescript
import { price, apr, constants, utils } from "@swell-network/swentio-utils";

// Get token price
const usdPrice = await price.getUsdExchangeRate(
  ctx,
  constants.MAINNET_TOKEN_ADDRESSES.RSWETH,
);

// Calculate APR
const aprValue = await apr.getAPR(
  ctx,
  constants.MAINNET_TOKEN_ADDRESSES.RSWETH,
  18,
);
```

## 🏗️ Architecture

This package is built with:

- **Strategy Pattern** - Modular price oracles and APR calculations
- **Type Safety** - Comprehensive TypeScript definitions
- **Cross-Chain Support** - Works across Ethereum, Swellchain, and HyperEVM
- **Extensibility** - Easy to add new tokens, oracles, and strategies

## 🤝 Contributing

If you need to extend this library, please refer to the guides in the `docs/` folder.
Remember to **rebuild** the package after making changes:

```bash
make swentio-utils
```
