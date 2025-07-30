import { EthChainId } from "@sentio/sdk/eth";
import { Id, BalConfig } from "./types.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";
import {
  HWHLP_CAMPAIGN,
  HWHLP_INVARIANT,
} from "@swell-network/swentio-utils/dist/shared/points.js";

export const configs: Record<Id, BalConfig> = {
  bal_usdt0_hwhlp_999: {
    network: EthChainId.HYPER_EVM,
    vaultAddress: "0xbA1333333333a1BA1108E8412f11850A5C319bA9",
    poolAddress: "0x768e4F8219095D714bc7dCFD60A5ECE67D32faF9",
    poolDecimals: 18,
    startBlock: 9707269,
    tokens: [
      // USDT0
      {
        token: HYPER_EVM_TOKENS.USDT0,
        points: [
          HWHLP_CAMPAIGN(),
          HWHLP_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 2.5 }),
        ],
      },
      // hwHLP
      {
        token: HYPER_EVM_TOKENS.HWHLP,
        points: [
          HWHLP_INVARIANT,
          HWHLP_CAMPAIGN(),
          HWHLP_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 2.5 }),
        ],
      },
    ],
  },
};
