import { EthChainId } from "@sentio/sdk/eth";
import { Id, MorphoConfig } from "./types.js";
import {
  HWHLP_CAMPAIGN,
  HWHLP_INVARIANT,
} from "@swell-network/swentio-utils/dist/shared/points.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";

export const configs: Record<Id, MorphoConfig> = {
  felix_hwhlp_usdhl_999: {
    // creation tx: https://purrsec.com/tx/0x5370ff97536fb9465b0a980e2dfea471b3d2d13d9a7cd6c850a9ffbacbf5bca3
    network: EthChainId.HYPER_EVM,
    vault: "0x68e37dE8d93d3496ae143F2E900490f6280C57cD",
    startBlock: 7852829,
    marketId:
      "0xe500760b79e397869927a5275d64987325faae43326daf6be5a560184e30a521",
    collateral: {
      token: HYPER_EVM_TOKENS.HWHLP,
      points: [HWHLP_INVARIANT, HWHLP_CAMPAIGN()],
    },
    supply: {
      token: HYPER_EVM_TOKENS.USDHL,
      points: [],
    },
    loan: {
      token: HYPER_EVM_TOKENS.USDHL,
      points: [
        HWHLP_CAMPAIGN(),
        HWHLP_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 1.5 }),
      ],
    },
  },
};
