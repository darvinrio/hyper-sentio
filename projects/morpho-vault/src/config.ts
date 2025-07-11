import { EthChainId } from "@sentio/sdk/eth";
import { Id, ERCConfig } from "./types.js";
import { BigDecimal } from "@sentio/sdk";
import { Token } from "@uniswap/sdk-core";

export const configs: Record<Id, ERCConfig> = {
  felix_vault_usdhl_999: {
    network: EthChainId.HYPER_EVM,
    decimals: 18,
    tokenAddress: "0x66c71204B70aE27BE6dC3eb41F9aF5868E68fDb6",
    startBlock: 7852829,
    morphoBlueAddress: "0x68e37dE8d93d3496ae143F2E900490f6280C57cD",
    marketId:
      "0xe500760b79e397869927a5275d64987325faae43326daf6be5a560184e30a521",
    supplyToken: new Token(
      999,
      "0xb50A96253aBDF803D85efcDce07Ad8becBc52BD5",
      6,
      "USDHL",
    ),
    // points: [],
    points: [
      {
        campaignId: "base_campaign",
        pointId: "wave",
        startTimestamp: BigInt(0) * 1000n, // / 2025-03-18T00:00:00 IST
        endTimestamp: BigInt(3749148200) * 1000n, // LARGE value
        baseRatePerHour: BigDecimal(1).div(BigDecimal(24)),
        multiplier: 1,
      },
      {
        campaignId: "lp_campaign",
        pointId: "wave",
        startTimestamp: BigInt(0) * 1000n, // / 2025-03-18T00:00:00 IST
        endTimestamp: BigInt(3749148200) * 1000n, // LARGE value
        baseRatePerHour: BigDecimal(1).div(BigDecimal(24)),
        multiplier: 1.5,
      },
    ],
  },
};
