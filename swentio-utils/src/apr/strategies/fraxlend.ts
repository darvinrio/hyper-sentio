import { EthChainId, EthContext } from "@sentio/sdk/eth";
import {
  FRAXLEND_PAIRS,
  MAINNET_TOKEN_ADDRESSES,
  SWELLCHAIN_TOKEN_ADDRESSES,
} from "../../shared/constants.js";
import { getChainBlockAtTimestamp } from "../../shared/utils.js";
import { TokenAPRStrategy } from "../types.js";
import { BigDecimal } from "@sentio/sdk";
import { getFraxLendPairContractOnContext } from "../../types/eth/fraxlendpair.js";

export class FraxLendStrategy implements TokenAPRStrategy {
  private readonly supportedTokens = [FRAXLEND_PAIRS.HWHLP_USDT0];

  canHandle(token: string): boolean {
    return this.supportedTokens.includes(token);
  }

  async calculateAPR(
    ctx: EthContext,
    token: string,
    decimals: number,
  ): Promise<BigDecimal> {
    // const ethBlock = await getChainBlockAtTimestamp(ctx, EthChainId.ETHEREUM);

    const pool = getFraxLendPairContractOnContext(ctx, token);
    const currentRateInfo = await pool.currentRateInfo();
    const pairAccounting = await pool.getPairAccounting();

    const {
      _totalAssetAmount,
      _totalAssetShares,
      _totalBorrowAmount,
      _totalBorrowShares,
      _totalCollateral,
    } = pairAccounting;
    const {
      lastBlock,
      feeToProtocolRate,
      lastTimestamp,
      ratePerSec,
      fullUtilizationRate,
    } = currentRateInfo;

    const ratePrecision = 18;
    const feePrecision = 5;

    const totalSupplyAmount = _totalAssetAmount.scaleDown(decimals);
    const totalBorrowAmount = _totalBorrowAmount.scaleDown(decimals);

    const borrowApr = ratePerSec
      .scaleDown(ratePrecision)
      .times(31536000)
      .times(100);

    const feeToProtocolRateScaled = feeToProtocolRate.scaleDown(feePrecision);
    const supplyToBorrowRatio = totalSupplyAmount.div(totalBorrowAmount);
    const supplyApr = borrowApr
      .times(BigDecimal(1).minus(feeToProtocolRateScaled))
      .div(supplyToBorrowRatio);

    return supplyApr;
  }
}
