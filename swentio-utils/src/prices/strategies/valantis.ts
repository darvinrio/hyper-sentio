import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { TokenOracleStrategy } from "../types.js";
import { HYPEREVM_TOKEN_ADDRESSES } from "../../shared/constants.js";
import { BigDecimal } from "@sentio/sdk";
import { getBtcEthPrice, getBtcUsdPrice, getEthUsdPrice, getHypeUsdPrice } from "../helpers.js";
import { getValantisLensContractOnContext } from "../../types/eth/valantislens.js";
import { getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";

interface ValantisMapping {
  oracle: string; // Valantis oracle contract address
  denom: "USD" | "ETH" | "BTC" | "HYPE"; // What value is returned as
  chainId?: EthChainId; // Optional, defaults to Ethereum
}
const VALANTIS_LENS = "0x95e88072c3fe908101a13584d7A0ff87DaDd88f3";

export class ValantisOracleStrategy implements TokenOracleStrategy {
  name = () => {
    return "Valantis";
  };
  private readonly tokenToValantis = new Map<string, ValantisMapping>([
    // HYPE denominated feed (most common)
    [
        HYPEREVM_TOKEN_ADDRESSES.KHYPE_AMM_LP,
        {
            oracle: VALANTIS_LENS,
            denom: "HYPE",
            chainId: EthChainId.HYPER_EVM,
        },
    ],
    [
        HYPEREVM_TOKEN_ADDRESSES.WSTHYPE_AMM_LP,
        {
            oracle: VALANTIS_LENS,
            denom: "HYPE",
            chainId: EthChainId.HYPER_EVM,
        },
    ],
  ]);

  canHandle(token: string): boolean {
    return this.tokenToValantis.has(token);
  }


  async getEthExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const usdRate = await this.getUsdExchangeRate(ctx, token);
    const ethUsd = await getEthUsdPrice(ctx);
    return usdRate.div(ethUsd);
  }

  async getUsdExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const valantisLens = getValantisLensContractOnContext(
      ctx,
      VALANTIS_LENS,
    );
    const [token1Balance, tokenSupply, hypeUsdPrice] = await Promise.all([
      valantisLens.getTotalValueToken1(token),
      getERC20ContractOnContext(ctx, token).totalSupply(),
      getHypeUsdPrice(ctx),
    ]);

    const hypeRate = token1Balance.scaleDown(18).div(tokenSupply.scaleDown(18));
    return hypeRate.times(hypeUsdPrice);
  }
}
