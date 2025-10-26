/**
 * Example usage of the hypercore TypeScript types
 */

import {
  OrderSide,
  SpotPosition,
  VaultPosition,
  PerpPosition,
  State,
  StateUpdate,
  HistoricalOrder,
  HistoricalOrderHelper,
  OrderStatus,
  UserFill,
  UserFillHelper,
  OrderDirection,
  UserFunding,
  UserFundingHelper,
  Tx,
  TxHelper,
  DepositTx,
  WithdrawTx,
  TWAP,
  TWAPHelper,
  TwapStatus,
  UpdateLeverage,
  UpdateLeverageHelper,
} from "./index.js";

// Example: Creating a spot position
const ethPosition: SpotPosition = {
  token: "ETH",
  balance: 2.5,
  usdc_value: 6250.0,
};

// Example: Creating a perp position
const btcPerpPosition: PerpPosition = {
  token: "BTC",
  size: 0.1,
  leverage: 10,
  entry_price: 65000,
  usdc_value: 6500,
};

// Example: Creating a vault position
const vaultPosition: VaultPosition = {
  vault: "0x1234567890123456789012345678901234567890",
  balance: 1000,
  usdc_value: 1000,
};

// Example: Creating a complete state
const userState: State = {
  user: "0xabcdef1234567890abcdef1234567890abcdef12",
  time: Date.now(),
  spot_usdc: 5000,
  perp_usdc: 2000,
  spot_positions: {
    ETH: ethPosition,
  },
  perp_positions: {
    BTC: btcPerpPosition,
  },
  vault_positions: {
    "0x1234567890123456789012345678901234567890": vaultPosition,
  },
};

// Example: Creating a state update
const stateUpdate: StateUpdate = {
  time: BigInt(Date.now()),
  token: "ETH",
  vault: "0x0000000000000000000000000000000000000000",
  is_perp: false,
  delta: 0.5,
};

// Example: Working with historical orders and helper classes
const historicalOrder: HistoricalOrder = {
  name: "HistoricalOrder",
  coin: "BTC",
  side: OrderSide.BUY,
  limitPx: 65000,
  sz: 0.05,
  oid: 12345,
  timestamp: Date.now(),
  triggerCondition: "N/A",
  isTrigger: false,
  triggerPx: 0,
  isPositionTpsl: false,
  reduceOnly: false,
  orderType: "Limit",
  origSz: 0.1,
  tif: "Gtc",
  cloid: null,
  status: OrderStatus.OPEN,
  statusTimestamp: Date.now(),
};

// Using helper class for computed properties
const orderHelper = new HistoricalOrderHelper(historicalOrder);
console.log("Order datetime:", orderHelper.datetime);
console.log("Is buy order:", orderHelper.isBuy);
console.log("Filled amount:", orderHelper.filledAmount);

// Example: User fill with helper
const userFill: UserFill = {
  name: "UserFill",
  coin: "ETH",
  px: 2500,
  sz: 1.0,
  side: OrderSide.BUY,
  time: Date.now() * 1000, // microseconds
  startPosition: 0,
  dir: OrderDirection.OPEN_LONG,
  closedPnl: 0,
  hash: "0xabcdef1234567890",
  oid: 67890,
  crossed: true,
  fee: 2.5,
  tid: 98765,
  feeToken: "USDC",
  twapId: null,
};

const fillHelper = new UserFillHelper(userFill);
console.log("Fill datetime:", fillHelper.datetime);

// Example: Funding event
const funding: UserFunding = {
  name: "UserFunding",
  time: Date.now(),
  hash: "0x1234567890abcdef",
  delta_type: "funding",
  coin: "BTC",
  usdc: -5.25,
  szi: 0.1,
  fundingRate: -0.0001,
  nSamples: 8,
};

const fundingHelper = new UserFundingHelper(funding);
console.log("Funding datetime:", fundingHelper.datetime);

// Example: Transaction with deposit
const depositDelta: DepositTx = {
  type: "deposit",
  usdc: 1000,
};

const transaction: Tx = {
  name: "Tx",
  time: Date.now(),
  hash: "0xfedcba0987654321",
  delta: depositDelta,
};

const txHelper = new TxHelper(transaction);
console.log("Transaction datetime:", txHelper.datetime);
console.log("Transaction name:", txHelper.name);

// Example: TWAP order
const twapOrder: TWAP = {
  name: "TWAP",
  time: Date.now(),
  coin: "ETH",
  user: "0xabcdef1234567890abcdef1234567890abcdef12",
  side: OrderSide.SELL,
  sz: 5.0,
  executedSz: 2.0,
  executedNtl: 5000,
  minutes: 60,
  reduceOnly: false,
  randomize: true,
  timestamp: Date.now(),
  status: TwapStatus.ACTIVATED,
  twapId: 123456,
};

const twapHelper = new TWAPHelper(twapOrder);
console.log("TWAP datetime:", twapHelper.datetime);

// Example: Update leverage
const leverageUpdate: UpdateLeverage = {
  name: "updateLeverage",
  time: Date.now(),
  user: "0xabcdef1234567890abcdef1234567890abcdef12",
  asset: 1,
  isCross: true,
  leverage: 15,
  block: 12345678,
  hash: "0x9876543210fedcba",
  error: null,
};

const leverageHelper = new UpdateLeverageHelper(leverageUpdate);
console.log("Leverage update datetime:", leverageHelper.datetime);

console.log("All examples compiled successfully!");
