import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { EthContext, getProvider } from "@sentio/sdk/eth";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import { ERC20Processor } from "@sentio/sdk/eth/builtin/erc20";
import { HYPEREVM_TOKEN_ADDRESSES } from "@swell-network/swentio-utils/dist/shared/constants.js";
import { BigDecimal } from "@sentio/sdk";

const config = configs[deploymentID];
const vaultType = "Native Token";
const protocol = "Native";

ERC20Processor.bind({
  // going with wHYP cause its the oldest
  address: HYPEREVM_TOKEN_ADDRESSES.WHYPE,
  network: config.network,
  startBlock: config.startBlock,
}).onTimeInterval(
  async (_, ctx) => {
    const underlyingPrice = await getUsdExchangeRate(ctx, config.underlying);
    await logRates(
      ctx,
      underlyingPrice,
      config.whitelistedAddresses,
      "TimeInterval",
    );
  },
  4 * 60,
  4 * 60,
);

async function logRates(
  ctx: EthContext,
  underlyingPrice: BigDecimal,
  addys: string[],
  eventName: string,
) {
  const now = BigInt(ctx.timestamp.getTime() / 1000);

  const balancePromises = addys
    ? addys.map((address) => {
        return getNativeBalance(ctx, address);
      })
    : [];
  const balances = await Promise.all(balancePromises);

  const supply = config.totalSupply * 10n ** BigInt(config.underlying.decimals);
  const usdSupply = supply
    .scaleDown(config.underlying.decimals)
    .times(underlyingPrice);

  const vaultName = protocol + " " + config.symbol;
  const protocolId =
    protocol.toLowerCase() +
    "_" +
    (config.symbol ?? "").toLowerCase() +
    "_" +
    ctx.chainId;

  ctx.eventLogger.emit("yieldAPR", {
    protocol_id: protocolId,
    vaultType: vaultType,
    vaultName: vaultName,
    vaultAddress: "0x0000000000000000000000000000000000000000", // Gas Token
    oracleAddress: "0x0000000000000000000000000000000000000000", // Gas Token,
    eventName: eventName,
    lastUpdatedAt: Number(now),
    lastApr: 0,
    lastRate: underlyingPrice,
    supply: supply,
    usdSupply: usdSupply,
    aprBreakdown: JSON.stringify([]),
    aprTotal: JSON.stringify([]),
  });

  balances.map((balance, index) => {
    if (balance === 0n && eventName === "TimeInterval") {
      return;
    }
    const balanceScaled = balance.scaleDown(config.underlying.decimals);
    const usdBalance = balanceScaled.times(underlyingPrice);
    ctx.eventLogger.emit("yieldBalance", {
      protocol_id: protocolId,
      vaultType: vaultType,
      vaultName: vaultName,
      vaultAddress: "0x0000000000000000000000000000000000000000", // Gas Token
      eventName: eventName,
      account: addys?.[index] || "unknown",
      balance: balanceScaled,
      balanceUsd: usdBalance,
      lastUpdatedAt: Number(now),
      lastApr: 0,
      lastRate: underlyingPrice,
      aprBreakdown: JSON.stringify([]),
      aprTotal: JSON.stringify([]),
    });
  });
}

async function getNativeBalance(ctx: EthContext, address: string) {
  const currentBlock = ctx.blockNumber;
  const provider = getProvider(ctx.chainId);
  const balance = await provider.getBalance(address, currentBlock);
  return balance;
}
