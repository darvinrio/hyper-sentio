import { EthChainId, EthContext } from "@sentio/sdk/eth";
import {
  BASE_TOKEN_ADDRESSES,
  MAINNET_TOKEN_ADDRESSES,
  SWELLCHAIN_TOKEN_ADDRESSES,
} from "../../shared/constants.js";
import { getChainBlockAtTimestamp } from "../../shared/utils.js";
import { TokenAPRStrategy } from "../types.js";
import { BigDecimal } from "@sentio/sdk";
import { getSUSDEContract } from "../../types/eth/susde.js";

export class SUSDEStrategy implements TokenAPRStrategy {
  private readonly supportedTokens = [
    SWELLCHAIN_TOKEN_ADDRESSES.SUSDE,
    MAINNET_TOKEN_ADDRESSES.SUSDE,
    BASE_TOKEN_ADDRESSES.SUSDE,
  ];

  canHandle(token: string): boolean {
    return this.supportedTokens.includes(token);
  }

  async calculateAPR(
    ctx: EthContext,
    token: string,
    decimals: number,
  ): Promise<BigDecimal> {
    const ethBlock = await getChainBlockAtTimestamp(ctx, EthChainId.ETHEREUM);
    const susde = getSUSDEContract(
      EthChainId.ETHEREUM,
      MAINNET_TOKEN_ADDRESSES.SUSDE,
    );

    const [rewardsReceived, totalAssets] = await Promise.all([
      susde.vestingAmount({ blockTag: ethBlock }),
      susde.totalAssets({ blockTag: ethBlock }),
    ]);

    return rewardsReceived
      .scaleDown(decimals)
      .times(3 * 365 * 100)
      .div(totalAssets.scaleDown(decimals));
  }
}
