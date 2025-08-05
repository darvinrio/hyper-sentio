# Swentio Utils

Comprehensive utility library for Sentio-based Swell Network ecosystem integrations. This package provides price oracles, APR calculations, token utilities, and cross-chain helpers.

## 📚 Documentation

- [Prices Module README](./src/prices/README.md) - Comprehensive price oracle system
- [APR Module README](./src/apr/README.md) - APR calculation strategies

## 🚀 Quick Start

```typescript
import { price, apr, constants, utils } from "@swentio/utils";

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

## 📖 Function Reference

### 💰 Price Functions (`price`)

| Function               | Location              | Description                                                  |
| ---------------------- | --------------------- | ------------------------------------------------------------ |
| `getEthExchangeRate()` | `src/prices/price.ts` | Get token price in ETH (supports Token, string, TokenConfig) |
| `getUsdExchangeRate()` | `src/prices/price.ts` | Get token price in USD (supports Token, string, TokenConfig) |

### 💰 Price Helpers (`priceHelpers`)

| Function            | Location                | Description                  |
| ------------------- | ----------------------- | ---------------------------- |
| `getEthUsdPrice()`  | `src/prices/helpers.ts` | Get current ETH price in USD |
| `getBtcUsdPrice()`  | `src/prices/helpers.ts` | Get current BTC price in USD |
| `getBtcEthPrice()`  | `src/prices/helpers.ts` | Get BTC/ETH exchange rate    |
| `getHypeUsdPrice()` | `src/prices/helpers.ts` | Get HYPE token price in USD  |

### 💰 Price Utilities (`priceUtils`)

| Function                | Location              | Description                                               |
| ----------------------- | --------------------- | --------------------------------------------------------- |
| `getChainlinkPrice()`   | `src/prices/utils.ts` | Fetch price from Chainlink oracle with historical support |
| `getRedstonePrice()`    | `src/prices/utils.ts` | Fetch price from Redstone oracle with historical support  |
| `getSlot0Price()`       | `src/prices/utils.ts` | Get Uniswap V3 spot price from slot0                      |
| `getCurveOraclePrice()` | `src/prices/utils.ts` | Get oracle price from Curve stable swap pool              |
| `getRate()`             | `src/prices/utils.ts` | Generic rate provider function (Balancer, EarnAccountant) |
| `getBalancerRateApr()`  | `src/prices/utils.ts` | Calculate APR from Balancer rate provider                 |

### 📈 APR Functions (`apr`)

| Function   | Location         | Description                                                  |
| ---------- | ---------------- | ------------------------------------------------------------ |
| `getAPR()` | `src/apr/apr.ts` | Calculate APR (supports Token, string+decimals, TokenConfig) |

### 📈 APR Utilities (`aprUtils`)

| Function     | Location           | Description                                                |
| ------------ | ------------------ | ---------------------------------------------------------- |
| `bigD2Num()` | `src/apr/utils.ts` | Convert BigDecimal to number with specified decimal places |

### 📈 APR Helpers (`aprSum`)

| Function              | Location         | Description                                               |
| --------------------- | ---------------- | --------------------------------------------------------- |
| `sumAprOutputArray()` | `src/apr/sum.ts` | Sum multiple APR outputs (handles SINGLE and RANGE types) |

### 📈 APR Metadata (`aprMetadata`)

| Function          | Location              | Description                                                          |
| ----------------- | --------------------- | -------------------------------------------------------------------- |
| `getMetadataId()` | `src/apr/metadata.ts` | Get APR metadata ID for tokens (supports Token, string, TokenConfig) |

### 🔄 Pendle Utilities (`pendleUtils`)

| Function         | Location              | Description                                              |
| ---------------- | --------------------- | -------------------------------------------------------- |
| `getPTRate()`    | `src/pendle/utils.ts` | Calculate PT (Principal Token) to underlying asset ratio |
| `getYTPrice()`   | `src/pendle/utils.ts` | Calculate YT (Yield Token) price                         |
| `getPendleApr()` | `src/pendle/utils.ts` | Fetch historical Pendle market APR data from API         |

### 🛠️ Shared Utilities (`utils`)

| Function                     | Location              | Description                                            |
| ---------------------------- | --------------------- | ------------------------------------------------------ |
| `getChainBlockAtTimestamp()` | `src/shared/utils.ts` | Get block number for any chain at specific timestamp   |
| `groupAndSumPoints()`        | `src/shared/utils.ts` | Group and aggregate point outputs by pointId           |
| `isTokenConfig()`            | `src/shared/utils.ts` | Type guard to check if object is TokenConfig           |
| `formatUnixTimestamp()`      | `src/shared/utils.ts` | Convert Unix timestamp to 'YYYY-MM-DD HH:mm:ss' format |
| `getStartOfHourTimestamp()`  | `src/shared/utils.ts` | Get timestamp for beginning of hour                    |

### 🎯 Points System (`points`)

| Function/Constant   | Location               | Description                                                |
| ------------------- | ---------------------- | ---------------------------------------------------------- |
| `HWHLP_INVARIANT`   | `src/shared/points.ts` | Default Hyperwave HLP point configuration                  |
| `HWHYPE_INVARIANT`  | `src/shared/points.ts` | Default Hyperwave HYPE point configuration                 |
| `HWHLP_CAMPAIGN()`  | `src/shared/points.ts` | Create customizable HWHLP campaign (rate: 1/24 per hour)   |
| `HWHYPE_CAMPAIGN()` | `src/shared/points.ts` | Create customizable HWHYPE campaign (rate: 50/24 per hour) |

## 🏗️ Constants (`constants`)

### Token Addresses

| Constant                     | Description                      |
| ---------------------------- | -------------------------------- |
| `MAINNET_TOKEN_ADDRESSES`    | Ethereum mainnet token addresses |
| `SWELLCHAIN_TOKEN_ADDRESSES` | Swellchain token addresses       |
| `HYPEREVM_TOKEN_ADDRESSES`   | HyperEVM token addresses         |

### Protocol Configurations

| Constant               | Description                                |
| ---------------------- | ------------------------------------------ |
| `CHAINLINK_ORACLES`    | Chainlink price oracle addresses           |
| `REDSTONE_ORACLES`     | Redstone price oracle addresses            |
| `VAULT_RATE_PROVIDERS` | Balancer and vault rate provider addresses |
| `UNISWAP_V3_POOLS`     | Uniswap V3 pool addresses                  |
| `CURVE_POOLS`          | Curve pool addresses                       |

### Protocol Helpers

| Constant              | Description                          |
| --------------------- | ------------------------------------ |
| `FRAXLEND_PAIRS`      | FraxLend lending pair configurations |
| `BALANCER_HELPERS`    | Balancer protocol helper contracts   |
| `VELO_HELPERS`        | Velodrome DEX helper contracts       |
| `UNISWAP_HELPERS`     | Uniswap helper contracts             |
| `EULER_HELPERS`       | Euler protocol helper contracts      |
| `MORPHO_HELPERS`      | Morpho protocol helper contracts     |
| `MORPHO_MARKETS`      | Morpho lending market addresses      |
| `PANCAKESWAP_HELPERS` | PancakeSwap helper contracts         |
| `AMBIENT_DEPLOYMENTS` | Ambient DEX deployment addresses     |
| `EARN_ACCOUNTANTS`    | Earn protocol accountant contracts   |
| `PENDLE_PTS`          | Pendle principal token addresses     |
| `SYMBIOTIC_CONSTANTS` | Symbiotic protocol configuration     |

## 🔧 Type Definitions (`types`)

The package includes comprehensive TypeScript type definitions for:

- `TokenConfig` - Token with associated point campaigns
- `PointInfo` - Point campaign configuration
- `PointOutput` - Point calculation results
- `GroupedPoints` - Aggregated point data
- `TokenAPRStrategy` - APR calculation strategy interface
- `TokenOracleStrategy` - Price oracle strategy interface
- `AprOutput` - APR calculation results (single/range)
- `TotalAprOutput` - Aggregated APR results
- `PendleConfig` - Pendle protocol configuration

## 📋 Usage Examples

### Price Queries

```typescript
import { price, priceHelpers, priceUtils, constants } from "@swentio/utils";

// Basic price fetching
const ethPrice = await price.getEthExchangeRate(
  ctx,
  constants.MAINNET_TOKEN_ADDRESSES.USDC,
);
const usdPrice = await price.getUsdExchangeRate(
  ctx,
  constants.MAINNET_TOKEN_ADDRESSES.RSWETH,
);

// Helper functions
const ethUsdRate = await priceHelpers.getEthUsdPrice(ctx);
const btcUsdRate = await priceHelpers.getBtcUsdPrice(ctx);

// Oracle-specific pricing
const chainlinkPrice = await priceUtils.getChainlinkPrice(
  ctx,
  constants.CHAINLINK_ORACLES.ETH_USD,
  EthChainId.ETHEREUM,
  new Date("2024-01-01"),
);
```

### APR Calculations

```typescript
import { apr, aprUtils, aprSum, constants } from "@swentio/utils";

// Basic APR calculation
const aprValue = await apr.getAPR(
  ctx,
  constants.MAINNET_TOKEN_ADDRESSES.RSWETH,
  18,
);

// Using Token object
const token = new Token(
  1,
  constants.MAINNET_TOKEN_ADDRESSES.EZETH,
  18,
  "ezETH",
);
const tokenApr = await apr.getAPR(ctx, token);

// Utility functions
const aprAsNumber = aprUtils.bigD2Num(aprValue, 2); // 2 decimal places

// Sum multiple APR sources
const totalApr = aprSum.sumAprOutputArray([
  { apr: 5, aprType: "SINGLE", aprMetadata: "staking" },
  { apr: [2, 8], aprType: "RANGE", aprMetadata: "rewards" },
]);
```

### Cross-Chain Operations

```typescript
import { utils, constants } from "@swentio/utils";

// Get block number for different chain at specific time
const ethBlock = await utils.getChainBlockAtTimestamp(
  ctx,
  EthChainId.ETHEREUM,
  new Date("2024-01-01T00:00:00Z"),
);

const swellBlock = await utils.getChainBlockAtTimestamp(
  ctx,
  EthChainId.SWELL_MAINNET,
);
```

### Point Systems

```typescript
import { points } from "@swentio/utils";

// Create custom campaigns
const hwhlpCampaign = points.HWHLP_CAMPAIGN({
  campaignId: "special_promo",
  multiplier: 2.5,
  startTimestamp: BigInt(Date.now()),
  endTimestamp: BigInt(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
});

const hwhypeCampaign = points.HWHYPE_CAMPAIGN({
  campaignId: "bonus_round",
  multiplier: 1.5,
});
```

## 🏛️ Architecture

This package is built with:

- **Strategy Pattern** - Modular price oracles and APR calculations
- **Type Safety** - Comprehensive TypeScript definitions
- **Cross-Chain Support** - Works across Ethereum, Swellchain, and HyperEVM
- **Extensibility** - Easy to add new tokens, oracles, and strategies
- **Error Handling** - Robust fallback mechanisms
- **Performance** - Optimized for blockchain interactions

## 🔗 Integration

Each module is designed to work independently or together:

- **Prices** provide the foundation for all value calculations
- **APR** calculations use prices for yield computations
- **Utils** provide cross-chain and timestamp utilities
- **Constants** offer standardized addresses and configurations
- **Types** ensure type safety across all modules

This creates a cohesive ecosystem for Swell Network integrations with Sentio.
