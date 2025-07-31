import { EthChainId } from "@sentio/sdk/eth";
import { Id, ERCConfig } from "./types.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";
import { HWHLP_CAMPAIGN } from "@swell-network/swentio-utils/dist/shared/points.js";

export const configs: Record<Id, ERCConfig> = {
  felix_vault_usdhl_999: {
    network: EthChainId.HYPER_EVM,
    decimals: 18,
    tokenAddress: "0x66c71204B70aE27BE6dC3eb41F9aF5868E68fDb6",
    startBlock: 7852829,
    morphoBlueAddress: "0x68e37dE8d93d3496ae143F2E900490f6280C57cD",
    marketId:
      "0xe500760b79e397869927a5275d64987325faae43326daf6be5a560184e30a521",
    supplyToken: HYPER_EVM_TOKENS.USDHL,
    // points: [],
    points: [
      HWHLP_CAMPAIGN(),
      HWHLP_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 1.5 }),
    ],
  },
};
