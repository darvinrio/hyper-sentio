import { EthChainId } from "@sentio/sdk/eth";
import { Id, EulerBorrowConfig } from "./types.js";
import {
  MAINNET_TOKENS,
} from "@swell-network/swentio-utils/dist/shared/tokens.js";
import {
  HWHLP_CAMPAIGN,
  HWHLP_INVARIANT,
} from "@swell-network/swentio-utils/dist/shared/points.js";

export const configs: Record<Id, EulerBorrowConfig> = {
  euler_borrow_frontier_usdc_1: {
    network: EthChainId.ETHEREUM,
    debtVaultAddress: "0x3C75C170671acb394804DfAf63e4F9891C121625",
    debtUnderlying: MAINNET_TOKENS.USDC,
    whitelistedCollaterals: [
      "0x4f36Bebf5dDb4b804F9C72644aEe82BAd165BFfc",
      "0x9c6bDF412723ADF2798B163638083783506B26e3",
    ],
    startBlock: 23027602,
    vaultLens: "0x079FA5cdE9c9647D26E79F3520Fbdf9dbCC0E45e",
    // points: [],
    points: [
      HWHLP_INVARIANT,
      HWHLP_CAMPAIGN(),
      HWHLP_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 2 }),
    ],
  },
};
