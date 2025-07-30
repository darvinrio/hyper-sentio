import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { TokenOracleStrategy } from "../types.js";
import { FRAXLEND_PAIRS } from "../../shared/constants.js";
import { BigDecimal } from "@sentio/sdk";
import { getBtcEthPrice, getBtcUsdPrice, getEthUsdPrice } from "../helpers.js";
import { getERC4626ContractOnContext } from "../../types/eth/erc4626.js";
import { getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";

interface ERC4626Mapping {
  denom: "USD" | "ETH" | "BTC"; // What value is returned as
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
    const { denom, chainId = EthChainId.ETHEREUM } =
      this.tokenToERC4626.get(token)!;
    const erc4626Vault = getERC4626ContractOnContext(ctx, token);
    const erc20Vault = getERC20ContractOnContext(ctx, token);
    const decimals = await erc20Vault.decimals();
    const sharePrice = await erc4626Vault.convertToAssets(10n ** decimals);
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
    const { denom, chainId = EthChainId.ETHEREUM } =
      this.tokenToERC4626.get(token)!;
    const erc4626Vault = getERC4626ContractOnContext(ctx, token);
    const erc20Vault = getERC20ContractOnContext(ctx, token);
    const decimals = await erc20Vault.decimals();
    const sharePrice = await erc4626Vault.convertToAssets(10n ** decimals);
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
