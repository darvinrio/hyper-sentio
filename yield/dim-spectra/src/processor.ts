import { configs } from "./config.js";
import { deploymentID } from "./deployment.js";
import { EthContext } from "@sentio/sdk/eth";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";
import {
  ERC20Processor,
  getERC20ContractOnContext,
} from "@sentio/sdk/eth/builtin/erc20";
import { bigD2Num } from "@swell-network/swentio-utils/dist/apr/utils.js";
import { sumAprOutputArray } from "@swell-network/swentio-utils/dist/apr/sum.js";
import { AprOutput } from "@swell-network/swentio-utils/dist/apr/types.js";
import { HYPEREVM_TOKEN_ADDRESSES } from "@swell-network/swentio-utils/dist/shared/constants.js";
import { Token } from "@uniswap/sdk-core";
import { getHypeUsdPrice } from "@swell-network/swentio-utils/dist/prices/helpers.js";
import { BigDecimal } from "@sentio/sdk";
import { getCurveLPContractOnContext } from "./types/eth/curvelp.js";

const config = configs[deploymentID];
const vaultType = "ERC20";

const transferFilters = config.whitelistedAddresses?.flatMap((address) => {
  return [
    ERC20Processor.filters.Transfer(null, address),
    ERC20Processor.filters.Transfer(address),
  ];
});

config.whitelistedTokens.map((token) => {
  ERC20Processor.bind({
    address: token.token.address,
    network: config.network,
    startBlock: config.startBlock,
  })
    .onEventTransfer(async (event, ctx) => {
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
});

async function logRates(
  ctx: EthContext,
  token: Token,
  underlyingPrice: BigDecimal,
  addys: string[],
  eventName: string,
) {
  const tokenConfig = config.whitelistedTokens.find(
    (t) => t.token.address === token.address,
  );
  if (!tokenConfig) {
    return;
  }
  const { expiry, underlyingToken, assetToken, lpToken } = tokenConfig;
  const now = BigInt(ctx.timestamp.getTime() / 1000);
  const tokenContract = getERC20ContractOnContext(ctx, token.address);
  const [supply, { rate, apr }] = await Promise.all([
    tokenContract.totalSupply(),
    // getUsdExchangeRate(ctx, token),
    getPTRateApr(ctx, lpToken, underlyingToken, assetToken, expiry),
    // Promise.resolve(BigDecimal(0)), // Temporarily disabling APR calculation
  ]);

  const balancePromises = addys
    ? addys.map((address) => {
        return tokenContract.balanceOf(address);
      })
    : [];
  const balances = await Promise.all(balancePromises);
  const usdPrice = rate.times(underlyingPrice);

  const usdSupply = supply.scaleDown(token.decimals).times(usdPrice);

  const aprBreakdown: AprOutput[] = [
    {
      aprType: "SINGLE" as const,
      apr: bigD2Num(apr),
      aprMetadata: token.symbol ?? "",
    },
  ].filter((item) => item.apr !== 0);
  const aprTotal = sumAprOutputArray(aprBreakdown);
  // const rate = usdPrice.div(underlyingPrice);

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
    lastApr: apr,
    lastRate: rate,
    supply: supply,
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
      lastApr: apr,
      lastRate: rate,
      aprBreakdown: JSON.stringify(aprBreakdown),
      aprTotal: JSON.stringify(aprTotal),
    });
  });
}

async function getPTRateApr(
  ctx: EthContext,
  Lp: string,
  underlying: Token,
  asset: Token,
  expiry: number,
) {
  if (ctx.timestamp.getTime() / 1000 >= expiry) {
    return { rate: BigDecimal(1), apr: BigDecimal(0) };
  }
  const pool = getCurveLPContractOnContext(ctx, Lp);
  const ptIbtRate = pool.get_dy(1, 0, BigInt(10 ** 18));
  const underlyingRate = (await getUsdExchangeRate(ctx, asset)).div(
    await getUsdExchangeRate(ctx, underlying),
  );
  const ptRate = (await ptIbtRate).scaleDown(18).times(underlyingRate);

  const timeToExpiry = ctx.timestamp.getTime() / 1000 - expiry;
  const apr = BigDecimal(1)
    .minus(ptRate)
    .times(31536000)
    .div(timeToExpiry)
    .times(100);
  return { rate: ptRate, apr: apr };
}
