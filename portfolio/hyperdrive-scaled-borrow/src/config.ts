import { EthChainId } from "@sentio/sdk/eth";
import { Id, HyperDriveBorrowConfig } from "./types.js";
import {
  HWHLP_CAMPAIGN,
  HWHLP_INVARIANT,
} from "@swell-network/swentio-utils/dist/shared/points.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";

export const configs: Record<Id, HyperDriveBorrowConfig> = {
  hydrive_pioneer_usdt0_999: {
    network: EthChainId.HYPER_EVM,
    marketAddress: "0x9f7DF956f320Bb1626b15066eac946A30dfC5Fe4",
    debtUnderlying: HYPER_EVM_TOKENS.USDT0,
    marketId: 6n,
    startBlock: 11072406,
    pointEarningCollaterals: [
      {
        token: HYPER_EVM_TOKENS.HWHLP,
        points: [HWHLP_INVARIANT, HWHLP_CAMPAIGN()],
      },
    ],
    marketLens: "0x7fB0d63E84D847569ca75A6cdbA283bA1401F9f6",
    accountLens: "0x42D3aF2812E79e051cCbA7aE1C757839Edfb3113",
    // points: [],
    points: [
      HWHLP_CAMPAIGN(),
      HWHLP_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 1.5 }),
    ],
  },
};
