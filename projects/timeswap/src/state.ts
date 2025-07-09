import { EthContext } from "@sentio/sdk/eth";
import { getERC1155ContractOnContext } from "@sentio/sdk/eth/builtin/erc1155";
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
import { PositionState, PositionType } from "./schema/schema.js";
import { convertStrike } from "./helpers.js";
import { BigDecimal } from "@sentio/sdk";

const config = configs[deploymentID];

export async function getUserState(
  ctx: EthContext,
  address: string,
  triggerEvent: string = "Transfer",
): Promise<[PositionState, PositionState, PositionState, PositionState]> {
  const v2Token = getTimeswapV2TokenContractOnContext(
    ctx,
    config.erc1155TokenAddress,
  );
  const v2LiquidityToken = getTimeswapV2LiquidityTokenContractOnContext(
    ctx,
    config.erc1155LiquidityTokenAddress,
  );

  const createTimeswapV2TokenPosition = (
    position: number,
  ): TimeswapV2TokenPositionStruct => ({
    token0: config.token0.token.address,
    token1: config.token1.token.address,
    strike: config.strike,
    maturity: config.maturity,
    position: position,
  });
  const timeswapV2LiquidityTokenPosition: TimeswapV2LiquidityTokenPositionStruct =
    {
      token0: config.token0.token.address,
      token1: config.token1.token.address,
      strike: config.strike,
      maturity: config.maturity,
    };

  const [long0, long1, short, liquidity] = await Promise.all([
    v2Token.positionOf(address, createTimeswapV2TokenPosition(0)),
    v2Token.positionOf(address, createTimeswapV2TokenPosition(1)),
    v2Token.positionOf(address, createTimeswapV2TokenPosition(2)),
    v2LiquidityToken.positionOf(address, timeswapV2LiquidityTokenPosition),
  ]);
  console.log(`${address} - [${long0},${long1},${short},${liquidity}]`);

  const collateralPosition: PositionState = new PositionState({
    id: address + "_" + PositionType.Collateral,
    address: address,
    type: PositionType.Collateral,
    updatedAt: BigInt(ctx.timestamp.getTime()),
    balance: long0.scaleDown(config.token0.token.decimals),
  });

  // TODO
  /// @dev When strike greater than uint128 then Short is denominated as Token0 (the base token denomination).
  /// @dev When strike is uint128 then Short is denominated as Token1 (the base token denomination).
  const supplyPosition: PositionState = new PositionState({
    id: address + "_" + PositionType.Supply,
    address: address,
    type: PositionType.Supply,
    updatedAt: BigInt(ctx.timestamp.getTime()),
    balance: short.scaleDown(config.token1.token.decimals),
  });

  const conversionRate = convertStrike(
    10n ** BigInt(config.token1.token.decimals),
    config.strike,
  ).scaleDown(config.token1.token.decimals);
  const borrowPosition: PositionState = new PositionState({
    id: address + "_" + PositionType.Collateral,
    address: address,
    type: PositionType.Collateral,
    updatedAt: BigInt(ctx.timestamp.getTime()),
    balance: long0
      .scaleDown(config.token0.token.decimals)
      .times(conversionRate),
  });

  const liquidityPosition: PositionState = new PositionState({
    id: address + "_" + PositionType.Collateral,
    address: address,
    type: PositionType.Collateral,
    updatedAt: BigInt(ctx.timestamp.getTime()),
    balance: liquidity.scaleDown(18),
  });

  return [
    collateralPosition,
    supplyPosition,
    borrowPosition,
    liquidityPosition,
  ];
}
