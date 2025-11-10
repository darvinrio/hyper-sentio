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
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";
import { WHYPEProcessor } from "./types/eth/whype.js";

const config = configs[deploymentID];
const vaultType = "ERC20";

const transferFilters = config.whitelistedAddresses?.flatMap((address) => {
  return [
    ERC20Processor.filters.Transfer(null, address),
    ERC20Processor.filters.Transfer(address),
  ];
});

config.whitelistedTokens.map((token) => {
  if (token.token.address === HYPEREVM_TOKEN_ADDRESSES.WHYPE) {
    // wHYPE is handled separately below
    return;
  }
  ERC20Processor.bind({
    address: token.token.address,
    network: config.network,
    startBlock: config.startBlock,
  }).onEventTransfer(async (event, ctx) => {
    // Filter for whitelisted addresses only
    const affectedAddys = [event.args.from, event.args.to].filter((addy) =>
      config.whitelistedAddresses
        ? config.whitelistedAddresses.includes(addy)
        : false,
    );
    if (affectedAddys.length === 0) {
      return;
    }
    const hypeUsdPrice = await getHypeUsdPrice(ctx);
    const underlyingPrice =
      token.underlyingToken &&
      token.underlyingToken.address === HYPEREVM_TOKEN_ADDRESSES.WHYPE
        ? hypeUsdPrice
        : BigDecimal(1);
    await logRates(
      ctx,
      token.token,
      underlyingPrice,
      affectedAddys,
      event.name,
    );
  }, transferFilters);
});

const depositFilter = config.whitelistedAddresses?.flatMap((address) => {
  return WHYPEProcessor.filters.Deposit(address);
});
const withdrawFilter = config.whitelistedAddresses?.flatMap((address) => {
  return WHYPEProcessor.filters.Withdrawal(address);
});

WHYPEProcessor.bind({
  // going with wHYP cause its the oldest
  address: HYPEREVM_TOKEN_ADDRESSES.WHYPE,
  network: config.network,
  startBlock: config.startBlock,
})
  .onEventDeposit(async (event, ctx) => {
    // Filter for whitelisted addresses only
    const affectedAddys = [event.args.dst].filter((addy) =>
      config.whitelistedAddresses
        ? config.whitelistedAddresses.includes(addy)
        : false,
    );
    if (affectedAddys.length === 0) {
      return;
    }
    const hypeUsdPrice = await getHypeUsdPrice(ctx);
    await logRates(
      ctx,
      HYPER_EVM_TOKENS.WHYPE,
      hypeUsdPrice,
      affectedAddys,
      event.name,
    );
  }, depositFilter)
  .onEventWithdrawal(async (event, ctx) => {
    // Filter for whitelisted addresses only
    const affectedAddys = [event.args.src].filter((addy) =>
      config.whitelistedAddresses
        ? config.whitelistedAddresses.includes(addy)
        : false,
    );
    if (affectedAddys.length === 0) {
      return;
    }
    const hypeUsdPrice = await getHypeUsdPrice(ctx);
    await logRates(
      ctx,
      HYPER_EVM_TOKENS.WHYPE,
      hypeUsdPrice,
      affectedAddys,
      event.name,
    );
  }, withdrawFilter)
  .onEventTransfer(async (event, ctx) => {
    // Filter for whitelisted addresses only
    const affectedAddys = [event.args.src, event.args.dst].filter((addy) =>
      config.whitelistedAddresses
        ? config.whitelistedAddresses.includes(addy)
        : false,
    );
    if (affectedAddys.length === 0) {
      return;
    }
    const hypeUsdPrice = await getHypeUsdPrice(ctx);
    await logRates(
      ctx,
      HYPER_EVM_TOKENS.WHYPE,
      hypeUsdPrice,
      affectedAddys,
      event.name,
    );
  }, transferFilters)
  .onTimeInterval(
    async (_, ctx) => {
      const hypeUsdPrice = await getHypeUsdPrice(ctx);
      const activeTokens = config.whitelistedTokens.filter(
        (token) => ctx.blockNumber >= token.startBlock,
      );
      const logPromises = activeTokens.map((token) => {
        const underlyingPrice =
          token.underlyingToken &&
          token.underlyingToken.address === HYPEREVM_TOKEN_ADDRESSES.WHYPE
            ? hypeUsdPrice
            : BigDecimal(1);
        return logRates(
          ctx,
          token.token,
          underlyingPrice,
          config.whitelistedAddresses || [],
          "TimeInterval",
        );
      });
      await Promise.all(logPromises);
    },
    4 * 60,
    4 * 60,
  );

async function logRates(
  ctx: EthContext,
  token: Token,
  underlyingPrice: BigDecimal,
  addys: string[],
  eventName: string,
) {
  const now = BigInt(ctx.timestamp.getTime() / 1000);
  const tokenContract = getERC20ContractOnContext(ctx, token.address);
  const [supply, usdPrice, underlyingApr] = await Promise.all([
    tokenContract.totalSupply(),
    getUsdExchangeRate(ctx, token),
    getAPR(ctx, token),
    // Promise.resolve(BigDecimal(0)), // Temporarily disabling APR calculation
  ]);

  const balancePromises = addys
    ? addys.map((address) => {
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
  const rate = usdPrice.div(underlyingPrice);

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
    supply: supply.scaleDown(token.decimals),
    usdSupply: usdSupply,
    aprBreakdown: JSON.stringify(aprBreakdown),
    aprTotal: JSON.stringify(aprTotal),
  });

  balances.map((balance, index) => {
    if (balance === 0n && eventName === "TimeInterval") {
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
      account: addys?.[index] || "unknown",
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
