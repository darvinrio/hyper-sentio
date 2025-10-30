import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { EthContext } from "@sentio/sdk/eth";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import {
  ERC20Processor,
  getERC20ContractOnContext,
} from "@sentio/sdk/eth/builtin/erc20";
import { getAPR } from "@swell-network/swentio-utils/dist/apr/apr.js";
import { bigD2Num } from "@swell-network/swentio-utils/dist/apr/utils.js";
import { sumAprOutputArray } from "@swell-network/swentio-utils/dist/apr/sum.js";
import { AprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import { HYPEREVM_TOKEN_ADDRESSES } from "@swell-network/swentio-utils/dist/shared/constants.js";
import { Token } from "@uniswap/sdk-core";
import { getHypeUsdPrice } from "@swell-network/swentio-utils/dist/prices/helpers.js";
import { BigDecimal } from "@sentio/sdk";

const config = configs[deploymentID];
const vaultType = "ERC20";

const transferFilters = config.whitelistedAddresses?.flatMap((address) => {
  return [
    ERC20Processor.filters.Transfer(null, address),
    ERC20Processor.filters.Transfer(address),
  ];
});

ERC20Processor.bind({
  // going with wHYP cause its the oldest
  address: HYPEREVM_TOKEN_ADDRESSES.WHYPE,
  network: config.network,
  startBlock: config.startBlock,
}).onTimeInterval(
  async (_, ctx) => {
    const hypeUsdPrice = await getHypeUsdPrice(ctx);
    const activeTokens = config.whitelistedTokens.filter(
      (token) => ctx.blockNumber >= token.startBlock,
    );
    const logPromises = activeTokens.map((token) =>
      logRates(ctx, token.underlying, hypeUsdPrice),
    );
    await Promise.all(logPromises);
  },
  30, // 30 mins post back fill
  4 * 60,
);

async function logRates(
  ctx: EthContext,
  token: Token,
  hypeUsdPrice: BigDecimal,
) {
  const eventName = "TimeInterval";
  const now = BigInt(ctx.timestamp.getTime() / 1000);
  const tokenContract = getERC20ContractOnContext(ctx, token.address);
  const [supply, usdPrice, underlyingApr] = await Promise.all([
    tokenContract.totalSupply(),
    getUsdExchangeRate(ctx, token),
    getAPR(ctx, token),
    // Promise.resolve(BigDecimal(0)), // Temporarily disabling APR calculation
  ]);

  const balancePromises = config.whitelistedAddresses
    ? config.whitelistedAddresses.map((address) => {
        return tokenContract.balanceOf(address);
      })
    : [];
  const balances = await Promise.all(balancePromises);

  const usdSupply = supply.scaleDown(token.decimals).times(usdPrice);

  const aprBreakdown: AprOutput[] = [
    {
      aprType: "SINGLE" as const,
      apr: bigD2Num(underlyingApr),
      aprMetadata: token.symbol ?? "",
    },
  ].filter((item) => item.apr !== 0);
  const aprTotal = sumAprOutputArray(aprBreakdown);
  const rate = usdPrice.div(hypeUsdPrice);

  const vaultName = config.protocol + " " + token.symbol;
  const protocolId =
    config.protocol.toLowerCase() +
    "_" +
    (token.symbol ?? "").toLowerCase() +
    "_" +
    ctx.chainId;

  ctx.eventLogger.emit("yieldAPR", {
    protocol_id: protocolId,
    vaultType: vaultType,
    vaultName: vaultName,
    vaultAddress: token.address,
    oracleAddress: "0x0000000000000000000000000000000000000000", // No oracle address for ERC20',
    eventName: eventName,
    lastUpdatedAt: Number(now),
    lastApr: underlyingApr,
    lastRate: rate,
    supply: supply,
    usdSupply: usdSupply,
    aprBreakdown: JSON.stringify(aprBreakdown),
    aprTotal: JSON.stringify(aprTotal),
  });

  balances.map((balance, index) => {
    if (balance === 0n) {
      return;
    }
    const balanceScaled = balance.scaleDown(token.decimals);
    const usdBalance = balanceScaled.times(usdPrice);
    ctx.eventLogger.emit("yieldBalance", {
      protocol_id: protocolId,
      vaultType: vaultType,
      vaultName: vaultName,
      vaultAddress: token.address,
      eventName: eventName,
      account: config.whitelistedAddresses?.[index] || "unknown",
      balance: balanceScaled,
      balanceUsd: usdBalance,
      lastUpdatedAt: Number(now),
      lastApr: underlyingApr,
      lastRate: rate,
      aprBreakdown: JSON.stringify(aprBreakdown),
      aprTotal: JSON.stringify(aprTotal),
    });
  });
}
