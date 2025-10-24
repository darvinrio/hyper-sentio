import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { TokenOracleStrategy } from "../types.js";
import { FRAXLEND_PAIRS, HYPEREVM_TOKEN_ADDRESSES, MAINNET_TOKEN_ADDRESSES } from "../../shared/constants.js";
import { BigDecimal } from "@sentio/sdk";
import { getBtcEthPrice, getBtcUsdPrice, getEthUsdPrice } from "../helpers.js";
import { getERC4626Contract, getERC4626ContractOnContext } from "../../types/eth/erc4626.js";
import { getERC20Contract, getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";
import { getChainBlockAtTimestamp } from "../../shared/utils.js";

interface ERC4626Mapping {
  rateProvider?: string; // Optional old rate provider for backward compatibility
  denom: "USD" | "ETH" | "BTC"; // What value is returned as
  decimals: bigint;
  chainId?: EthChainId; // Optional, defaults to Ethereum
}

export class ERC4626OracleStrategy implements TokenOracleStrategy {
  name = () => {
    return "ERC4626";
  };
  private readonly tokenToERC4626 = new Map<string, ERC4626Mapping>([
    // USD-denominated feed (most common)
    [
      FRAXLEND_PAIRS.HWHLP_USDT0,
      {
        denom: "USD",
        chainId: EthChainId.HYPER_EVM,
        decimals: 6n,
      },
    ],
    [
      HYPEREVM_TOKEN_ADDRESSES.THBILL,
      {
        rateProvider: MAINNET_TOKEN_ADDRESSES.THBILL,
        denom: "USD",
        chainId: EthChainId.ETHEREUM,
        decimals: 6n,
      },
    ],
    // ETH-denominated feed (less common)
    // Add other tokens as needed
  ]);

  canHandle(token: string): boolean {
    return this.tokenToERC4626.has(token);
  }

  async getEthExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const { rateProvider = token, denom, decimals, chainId = EthChainId.ETHEREUM } =
      this.tokenToERC4626.get(token)!;
    const erc4626Vault = getERC4626Contract(chainId, rateProvider);
    const block = await getChainBlockAtTimestamp(ctx, chainId);
    const sharePrice = await erc4626Vault.convertToAssets(10n ** decimals, {
      blockTag: block,
    });
    const price = sharePrice.scaleDown(decimals);

    if (denom === "ETH") return price;
    if (denom === "USD") {
      // Convert USD to ETH
      const ethUsd = await getEthUsdPrice(ctx);
      return price.div(ethUsd);
    }
    if (denom === "BTC") {
      const btcEth = await getBtcEthPrice(ctx);
      return price.div(btcEth);
    }
    throw new Error(`Unsupported ERC4626 denom: ${denom}`);
  }

  async getUsdExchangeRate(
    ctx: EthContext,
    token: string,
  ): Promise<BigDecimal> {
    const { rateProvider = token, denom, decimals, chainId = EthChainId.ETHEREUM } =
      this.tokenToERC4626.get(token)!;
    const erc4626Vault = getERC4626Contract(chainId, rateProvider);
    const block = await getChainBlockAtTimestamp(ctx, chainId);
    const sharePrice = await erc4626Vault.convertToAssets(10n ** decimals, {
      blockTag: block,
    });
    const price = sharePrice.scaleDown(decimals);

    if (denom === "USD") return price;
    if (denom === "ETH") {
      const ethUsd = await getEthUsdPrice(ctx);
      return price.multipliedBy(ethUsd);
    }
    if (denom === "BTC") {
      const btcUsd = await getBtcUsdPrice(ctx);
      return price.multipliedBy(btcUsd);
    }
    throw new Error(`Unsupported ERC4626 denom: ${denom}`);
  }
}
