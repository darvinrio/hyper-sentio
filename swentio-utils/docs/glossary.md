# Function Glossary

This document provides a comprehensive reference for the functions available in `swentio-utils`.

## 💰 Price Functions (`src/prices/price.ts`)

### `getEthExchangeRate`

Retrieves the ETH exchange rate for a given token.

**Signatures:**

```typescript
getEthExchangeRate(ctx: EthContext, token: Token): Promise<BigDecimal>
getEthExchangeRate(ctx: EthContext, token: string): Promise<BigDecimal>
getEthExchangeRate(ctx: EthContext, tokenConfig: TokenConfig): Promise<BigDecimal>
```

| Input   | Type                                 | Description                                                                            |
| :------ | :----------------------------------- | :------------------------------------------------------------------------------------- |
| `ctx`   | `EthContext`                         | Ethereum context for blockchain interactions.                                          |
| `token` | `Token` \| `string` \| `TokenConfig` | The token to price. Can be a Uniswap `Token` object, address string, or `TokenConfig`. |

**Returns:** `Promise<BigDecimal>` - The exchange rate in ETH (e.g., 1 Token = X ETH).

---

### `getUsdExchangeRate`

Retrieves the USD exchange rate for a given token.

**Signatures:**

```typescript
getUsdExchangeRate(ctx: EthContext, token: Token): Promise<BigDecimal>
getUsdExchangeRate(ctx: EthContext, token: string): Promise<BigDecimal>
getUsdExchangeRate(ctx: EthContext, tokenConfig: TokenConfig): Promise<BigDecimal>
```

| Input   | Type                                 | Description                                   |
| :------ | :----------------------------------- | :-------------------------------------------- |
| `ctx`   | `EthContext`                         | Ethereum context for blockchain interactions. |
| `token` | `Token` \| `string` \| `TokenConfig` | The token to price.                           |

**Returns:** `Promise<BigDecimal>` - The exchange rate in USD.

---

### `getHypeExchangeRate`

Retrieves the HYPE exchange rate for a given token.

**Signatures:**

```typescript
getHypeExchangeRate(ctx: EthContext, token: Token): Promise<BigDecimal>
getHypeExchangeRate(ctx: EthContext, token: string): Promise<BigDecimal>
getHypeExchangeRate(ctx: EthContext, tokenConfig: TokenConfig): Promise<BigDecimal>
```

| Input   | Type                                 | Description                                   |
| :------ | :----------------------------------- | :-------------------------------------------- |
| `ctx`   | `EthContext`                         | Ethereum context for blockchain interactions. |
| `token` | `Token` \| `string` \| `TokenConfig` | The token to price.                           |

**Returns:** `Promise<BigDecimal>` - The exchange rate in HYPE.

---

## 💰 Price Helpers (`src/prices/helpers.ts`)

Helper functions for common base asset prices.

### `getEthUsdPrice`

**Signature:** `getEthUsdPrice(ctx: EthContext): Promise<BigDecimal>`
**Returns:** Current ETH price in USD.

### `getBtcUsdPrice`

**Signature:** `getBtcUsdPrice(ctx: EthContext): Promise<BigDecimal>`
**Returns:** Current BTC price in USD.

### `getBtcEthPrice`

**Signature:** `getBtcEthPrice(ctx: EthContext): Promise<BigDecimal>`
**Returns:** Current BTC price in ETH.

### `getHypeUsdPrice`

**Signature:** `getHypeUsdPrice(ctx: EthContext): Promise<BigDecimal>`
**Returns:** Current HYPE token price in USD.

---

## 💰 Price Utilities (`src/prices/utils.ts`)

Low-level utilities for specific oracle types.

### `getChainlinkPrice`

Fetches price from a Chainlink oracle.

**Signature:**

```typescript
getChainlinkPrice(
  ctx: EthContext,
  oracleAddress: string,
  deployedChainId: EthChainId = EthChainId.ETHEREUM,
  targetTimestamp: Date = ctx.timestamp
): Promise<BigDecimal>
```

| Input             | Type         | Description                                       |
| :---------------- | :----------- | :------------------------------------------------ |
| `oracleAddress`   | `string`     | Address of the Chainlink oracle.                  |
| `deployedChainId` | `EthChainId` | Chain ID where oracle is deployed (default: ETH). |
| `targetTimestamp` | `Date`       | Time to fetch price for (default: now).           |

**Returns:** `Promise<BigDecimal>` - Normalized price from oracle.

### `getRedstonePrice`

Fetches price from a Redstone oracle.

**Signature:**

```typescript
getRedstonePrice(
  ctx: EthContext,
  oracleAddress: string,
  deployedChainId: EthChainId = EthChainId.ETHEREUM,
  targetTimestamp: Date = ctx.timestamp
): Promise<BigDecimal>
```

**Returns:** `Promise<BigDecimal>` - Normalized price from oracle.

### `getSlot0Price`

Fetches spot price from Uniswap V3 pool `slot0`.

**Signature:**

```typescript
getSlot0Price(
  poolAddress: string,
  token0: Token,
  token1: Token,
  ctx: EthContext,
  deployedChainId: EthChainId = EthChainId.ETHEREUM,
  targetTimestamp: Date = ctx.timestamp
): Promise<Price<Token, Token>>
```

**Returns:** `Promise<Price>` - Uniswap SDK Price object (token0/token1).

### `getCurveOraclePrice`

Fetches price from Curve StableSwap oracle.

**Signature:**

```typescript
getCurveOraclePrice(
  ctx: EthContext,
  poolAddress: string,
  deployedChainId: EthChainId = EthChainId.ETHEREUM,
  targetTimestamp: Date = ctx.timestamp
): Promise<BigInt>
```

**Returns:** `Promise<BigInt>` - Raw oracle price (usually 18 decimals).

### `getRate`

Generic fetcher for contracts with `getRate()`.

**Signature:**

```typescript
getRate(
  ctx: EthContext,
  rateProvider: string,
  decimals: number = 18,
  deployedChainId: EthChainId = EthChainId.ETHEREUM,
  targetTimestamp: Date = ctx.timestamp
): Promise<BigDecimal>
```

**Returns:** `Promise<BigDecimal>` - Scaled rate.

### `getBalancerRateApr`

Calculates APR from a rate provider (current rate vs 7 days ago).

**Signature:**

```typescript
getBalancerRateApr(
  ctx: EthContext,
  rateProvider: string,
  decimals: number = 18,
  oldRateProvider: string = rateProvider,
  deployedChainId: EthChainId = EthChainId.ETHEREUM,
  targetTimestamp: Date = ctx.timestamp
): Promise<BigDecimal>
```

**Returns:** `Promise<BigDecimal>` - Annualized percentage rate (e.g., 5.0 for 5%).

### `getERC4626Price`

Fetches share price of an ERC4626 vault (`convertToAssets`).

**Signature:**

```typescript
getERC4626Price(
  ctx: EthContext,
  vaultAddress: string,
  deployedChainId: EthChainId = EthChainId.ETHEREUM,
  targetTimestamp: Date = ctx.timestamp,
  decimalsOverride?: bigint
): Promise<BigDecimal>
```

**Returns:** `Promise<BigDecimal>` - Asset price per share.

---

## 📈 APR Functions (`src/apr/apr.ts`)

### `getAPR`

Calculates Annual Percentage Rate for a token.

**Signatures:**

```typescript
getAPR(ctx: EthContext, token: Token): Promise<BigDecimal>
getAPR(ctx: EthContext, token: string, decimals: number): Promise<BigDecimal>
getAPR(ctx: EthContext, tokenConfig: TokenConfig): Promise<BigDecimal>
```

| Input      | Type                | Description                          |
| :--------- | :------------------ | :----------------------------------- |
| `ctx`      | `EthContext`        | Ethereum context.                    |
| `token`    | `Token` \| `string` | Token to calculate APR for.          |
| `decimals` | `number`            | Required if token is string address. |

**Returns:** `Promise<BigDecimal>` - APR as a percentage (e.g., 5.0 = 5%).

---

## 📈 APR Utilities

### `bigD2Num` (`src/apr/utils.ts`)

**Signature:** `bigD2Num(n: BigDecimal, d: number = 4): number`
**Description:** Converts BigDecimal to number with `d` decimal places.

### `sumAprOutputArray` (`src/apr/sum.ts`)

**Signature:** `sumAprOutputArray(aprOutputs: AprOutput[]): TotalAprOutput`
**Description:** Sums multiple APR components (handles ranges and single values).

### `getMetadataId` (`src/apr/metadata.ts`)

**Signature:** `getMetadataId(ctx, token): AprMetaDataId`
**Description:** specialized ID lookup for APR reporting.

---

## 🔄 Pendle Utilities (`src/pendle/utils.ts`)

### `getPTRate`

**Signature:** `getPTRate(ctx: EthContext, market: string): Promise<BigDecimal>`
**Description:** Calculates PT price relative to underlying asset based on implied rate.

### `getPendlePtApy`

**Signature:** `getPendlePtApy(ctx: EthContext, market: string, expiry?: bigint): Promise<BigDecimal>`
**Returns:** Implied APY for the PT.

### `getYTPrice`

**Signature:** `getYTPrice(ctx: EthContext, pendleConfig: PendleConfig): Promise<BigDecimal>`
**Returns:** Calculated YT price (1 - PT Price).

### `getPendleApr`

**Signature:** `getPendleApr(ctx: EthContext, pendleConfig: PendleConfig, triggerEvent: string): Promise<MarketDataPoint>`
**Description:** Fetches historical or realtime APR data for a Pendle market.

---

## 🛠️ Shared Utilities (`src/shared/utils.ts`)

### `getChainBlockAtTimestamp`

Finds block number for any chain at a timestamp.

**Signature:**

```typescript
getChainBlockAtTimestamp(
  ctx: EthContext,
  targetChainId: EthChainId,
  targetTimestamp: Date = ctx.timestamp,
  startBlock: number = 0,
  timestampTolerance: number = ...
): Promise<number>
```

**Returns:** `Promise<number>` - Block number.

### `formatUnixTimestamp`

**Signature:** `formatUnixTimestamp(unixTimestamp: bigint): string`
**Returns:** 'YYYY-MM-DD HH:mm:ss' formatted string.

### `getStartOfHourTimestamp`

**Signature:** `getStartOfHourTimestamp(unixTimestamp: bigint): bigint`
**Returns:** Timestamp for the top of the hour.

### `groupAndSumPoints`

**Signature:** `groupAndSumPoints(points: PointOutput[]): GroupedPoints[]`
**Description:** Aggregates point outputs by Point ID.

---

## 🎯 Points (`src/shared/points.ts`)

Campaign creators for points.

### `HWHLP_CAMPAIGN` / `HWHYPE_CAMPAIGN` / `HWUSD_CAMPAIGN`

Creates a campaign configuration.

**Signature:**

```typescript
CAMPAIGN(options: {
  multiplier?: number;
  campaignId?: string;
  pointId?: string;
  startTimestamp?: bigint;
  endTimestamp?: bigint;
} = {})
```

**Returns:** `PointInfo` object for `TokenConfig`.
