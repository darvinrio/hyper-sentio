import { EthContext } from "@sentio/sdk/eth";
import { deploymentID } from "./deployment.js";
import { configs } from "./config.js";
import {
  getTimeswapV2LiquidityTokenContractOnContext,
  TimeswapV2LiquidityTokenPositionStruct,
} from "./types/eth/timeswapv2liquiditytoken.js";
import {
  getTimeswapV2TokenContractOnContext,
  TimeswapV2TokenPositionStruct,
} from "./types/eth/timeswapv2token.js";
import { TimeswapPositionState } from "./schema/schema.js";

const config = configs[deploymentID];

export async function getUserState(
  ctx: EthContext,
  address: string,
  triggerEvent: string = "Transfer",
): Promise<TimeswapPositionState> {
  const v2Token = getTimeswapV2TokenContractOnContext(
    ctx,
    config.v2TimeswapTokenAddress,
  );
  const v2LiquidityToken = getTimeswapV2LiquidityTokenContractOnContext(
    ctx,
    config.v2TimeswapLiquidityTokenAddress,
  );

  const createTimeswapV2TokenPosition = (
    position: number,
  ): TimeswapV2TokenPositionStruct => ({
    token0: config.token0.token.address,
    token1: config.token1.token.address,
    strike: config.strike.rate,
    maturity: config.maturity,
    position: position,
  });
  const timeswapV2LiquidityTokenPosition: TimeswapV2LiquidityTokenPositionStruct =
    {
      token0: config.token0.token.address,
      token1: config.token1.token.address,
      strike: config.strike.rate,
      maturity: config.maturity,
    };

  const [long0, long1, short, liquidity] = await Promise.all([
    v2Token.positionOf(address, createTimeswapV2TokenPosition(0)),
    v2Token.positionOf(address, createTimeswapV2TokenPosition(1)),
    v2Token.positionOf(address, createTimeswapV2TokenPosition(2)),
    v2LiquidityToken.positionOf(address, timeswapV2LiquidityTokenPosition),
  ]);
  if (address === "0xFee2D4498085581DDE097b9924E4E3544682D767") {
    console.log(`${address} - [${long0},${long1},${short},${liquidity}]`);
  }

  const timeswapUserPosition = new TimeswapPositionState({
    id: address,
    updatedAt: BigInt(ctx.timestamp.getTime()),
    collateralBalance: long0.scaleDown(config.token0.token.decimals),
    supplyBalance: short.scaleDown(config.token1.token.decimals),
    liquidityBalance: liquidity.scaleDown(18),
  });

  return timeswapUserPosition;
}
