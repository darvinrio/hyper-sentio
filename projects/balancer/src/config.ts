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
    poolAddress: "0x69F3ac26f615A3517C8193D7D3faF18BB9F22775",
    poolDecimals: 18,
    startBlock: 6177158,
    tokens: [
      // USDT0
      {
        token: HYPER_EVM_TOKENS.USDT0,
        points: [
          HWHLP_CAMPAIGN(),
          HWHLP_CAMPAIGN({ campaignId: "lp_campaign" }),
        ],
      },
      // hwHLP
      {
        token: HYPER_EVM_TOKENS.HWHLP,
        points: [
          HWHLP_INVARIANT,
          HWHLP_CAMPAIGN(),
          HWHLP_CAMPAIGN({ campaignId: "lp_campaign" }),
        ],
      },
    ],
  },
};
