# Swell Hyper Sentio

[All README in this repo as mostly AI generated]

This repository contains Sentio Processors for tracking yields, prices, and analytics across the Swell Network ecosystem, including HyperEVM vaults, Hyperwave positions, and multi-chain DeFi integrations.

The repository uses **[@swell-network/swentio-utils](./swentio-utils/README.md)**: a comprehensive utility package providing price oracles, APR calculations, cross-chain helpers, and constants as the single source of truth for ecosystem partners.

## 🚀 Quick Start

### Initial Setup

```bash
# Install dependencies
yarn install

# Format codebase
yarn format

# Build utilities package
make swentio-utils
```

### Deploy a Processor

```bash
# Deploy single processor
./upload.sh <project> <deployment_id>

# Deploy multiple deployments
./upload.sh <project> <deployment_id1> <deployment_id2>

# Examples
./upload.sh balancer mainnet-balancer
./upload.sh pendle-pt ethereum-pt optimism-pt
```

### Using Swentio Utils

```typescript
import { price, apr, constants, utils } from "@swell-network/swentio-utils";

// Get token prices
const usdPrice = await price.getUsdExchangeRate(
  ctx,
  constants.MAINNET_TOKEN_ADDRESSES.RSWETH,
);
const ethPrice = await price.getEthExchangeRate(ctx, tokenAddress);

// Calculate APR
const aprValue = await apr.getAPR(
  ctx,
  constants.MAINNET_TOKEN_ADDRESSES.EZETH,
  18,
);

// Cross-chain operations
const block = await utils.getChainBlockAtTimestamp(
  ctx,
  EthChainId.ETHEREUM,
  timestamp,
);
```

## 🏗️ Creating a New Processor

### 1. Create Processor

```bash
# For portfolio tracking
yarn sentio create <project> -p -d portfolio

# For yield farming
yarn sentio create <project> -p -d yield

# For analytics dashboard
yarn sentio create <project> -p -d dashboards
```

### 2. Add Dependencies

In your `package.json`:

```json
{
  "dependencies": {
    "@swell-network/swentio-utils": "*"
  }
}
```

### 3. Install and Generate

```bash
yarn install
yarn sentio gen
```

### 4. Register with Swell

Add processor path under `swell-network/` in your `sentio.yml`.

## 🔧 Development Workflow

### Building Changes

```bash
# Rebuild utilities after changes
make swentio-utils

# Test specific processor
cd portfolio/balancer && yarn test

# Build all processors
make all
```

### Import Patterns

```typescript
// Correct - use absolute imports
import { getEthUsdPrice } from "@swell-network/swentio-utils/prices/helpers";
import { MAINNET_TOKEN_ADDRESSES } from "@swell-network/swentio-utils/constants";

// Avoid relative imports
// import { getEthUsdPrice } from "../../swentio-utils/...";
```

## 📖 Documentation

### Core Utilities

- **[Swentio Utils](./swentio-utils/README.md)** - Main utility package with comprehensive function reference
- **[Prices Module](./swentio-utils/src/prices/README.md)** - Price oracle system documentation
- **[APR Module](./swentio-utils/src/apr/README.md)** - APR calculation strategies documentation

## 🏗️ Repository Structure

```sh
hyper-sentio/
│
├── swentio-utils/           # 🛠️  Core utilities package
│   ├── src/prices/          #    → Price oracles & strategies
│   ├── src/apr/             #    → APR calculation system
│   ├── src/pendle/          #    → Pendle protocol utilities
│   ├── src/shared/          #    → Constants, types, utils
│   └── README.md            #    → Main package documentation
│
├── dashboards/              # 📊 Analytics & monitoring processors
│   ├── dimensional/         #    → Dimensional analytics
│   ├── glueX/               #    → GlueX protocol tracking
│   └── hyperwave/           #    → Hyperwave analytics
│
├── portfolio/               # 💼 DeFi portfolio tracking processors
│   ├── balancer/            #    → Balancer pools & yields
│   ├── curve/               #    → Curve stable swap pools
│   ├── erc20/               #    → Standard ERC20 token tracking
│   ├── pendle-*/            #    → Pendle PT/YT/LP/SY tracking
│   ├── morpho*/             #    → Morpho lending protocols
│   ├── euler-*/             #    → Euler lending protocols
│   ├── fraxlend/            #    → FraxLend lending pairs
│   ├── hlp/                 #    → Hyperwave Liquidity Provider
│   ├── timeswap/            #    → Timeswap protocol
│   ├── velo_cl/             #    → Velodrome Concentrated Liquidity
│   └── bunni_v4/            #    → Bunni V4 protocol
│
├── yield/                   # 🌾 Yield farming & staking processors
│   ├── midas/               #    → Midas yield strategies
│   ├── sthype/              #    → Swell HYPE staking
│   ├── upshift/             #    → Upshift protocol yields
│   └── veda/                #    → Veda protocol tracking
│
├── mv/                      # 🗃️  Database migration scripts
│   ├── protocol_latest.sql  #    → Latest protocol schema
│   └── test.sql             #    → Test database queries
│
├── upload.sh                # 🚀 Deployment script
├── Makefile                 # 🔧 Build automation
└── package.json             # 📦 Project configuration
```

## 📁 Folder Purposes

### 🛠️ `swentio-utils/`

**Core utility package** - Shared functions, constants, and strategies used across all processors.

- **Price Oracles**: Multi-strategy price fetching (Chainlink, Redstone, Uniswap, etc.)
- **APR Calculations**: Token yield calculations using various strategies
- **Cross-Chain Utils**: Block timestamp helpers, chain interactions
- **Constants**: Token addresses, oracle configurations, protocol helpers
- **Types**: TypeScript definitions for consistent data structures

### 📊 `dashboards/`

**Analytics and monitoring processors** - High-level dashboards and data aggregation.

- `dimensional/` - Dimensional analytics and metrics
- `glueX/` - GlueX protocol monitoring and tracking
- `hyperwave/` - Hyperwave platform analytics and performance metrics

### 💼 `portfolio/`

**DeFi portfolio tracking processors** - Individual protocol integrations for portfolio management.

- **Lending Protocols**: `morpho/`, `morpho-vault/`, `euler-collateral/`, `euler-scaled-borrow/`, `fraxlend/`
- **DEX Protocols**: `balancer/`, `curve/`, `velo_cl/`, `bunni_v4/`
- **Pendle Ecosystem**: `pendle-lp/`, `pendle-pt/`, `pendle-sy/`, `pendle-yt/`
- **Specialized**: `erc20/`, `hlp/`, `timeswap/`

### 🌾 `yield/`

**Yield farming and staking processors** - Focused on yield generation and staking rewards.

- `midas/` - Midas yield optimization strategies
- `sthype/` - Swell HYPE token staking and rewards
- `upshift/` - Upshift protocol yield tracking
- `veda/` - Veda protocol yield analytics

### 🗃️ `mv/`

**Database utilities** - SQL scripts for database operations and migrations.

- Database schema definitions and migration scripts
- Test queries and data validation scripts

## 📊 Key Features

- **🔄 Multi-Chain Support**: Ethereum, Swellchain, HyperEVM, Optimism
- **💰 Comprehensive Pricing**: 13 different price oracle strategies
- **📈 APR Calculations**: 8 specialized APR calculation strategies
- **🛡️ Error Handling**: Robust fallback mechanisms and error recovery
- **⚡ Performance**: Optimized for blockchain interactions and data processing
- **🔧 Type Safety**: Full TypeScript support with comprehensive type definitions
- **📦 Modular Design**: Easily extensible strategy patterns

## 🤝 Contributing

1. **Utility Changes**: Update `swentio-utils/` and rebuild with `make swentio-utils`
2. **New Processors**: Follow the creation guide above
3. **Documentation**: Update relevant README files
4. **Testing**: Ensure all processors build and deploy successfully

## 🔗 Related Resources

- [Sentio Documentation](https://docs.sentio.xyz/)
- [Swell Network](https://swellnetwork.io/)
- [HyperEVM Documentation](https://docs.swellnetwork.io/)

---

**Architecture**: This repository implements a comprehensive data pipeline for DeFi analytics, combining real-time blockchain monitoring with sophisticated yield calculations and cross-chain price discovery across the Swell Network ecosystem.

### Git helper code

```sh
# delete local merged branches
git branch --merged | grep -v '\*' | xargs -n 1 git branch -d
```

```sh
# prune origin deleted branches
git remote prune origin
```
