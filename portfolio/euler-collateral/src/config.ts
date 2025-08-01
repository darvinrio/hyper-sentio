import { EthChainId } from "@sentio/sdk/eth";
import { Id, EulerConfig } from "./types.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";
import {
  HWHLP_CAMPAIGN,
  HWHLP_INVARIANT,
} from "@swell-network/swentio-utils/dist/shared/points.js";

export const configs: Record<Id, EulerConfig> = {
  euler_col_hwhlp_1: {
    network: EthChainId.ETHEREUM,
    vaultAddress: "0x4f36Bebf5dDb4b804F9C72644aEe82BAd165BFfc",
    debtAddress: "0xA2A53B53243B1EE42cBa47de6cc0DA1A4C433562",
    symbol: "hwHLP",
    vaultDecimals: 6,
    startBlock: 23027602,
    underlying: HYPER_EVM_TOKENS.HWHLP,
    vaultLens: "0x079FA5cdE9c9647D26E79F3520Fbdf9dbCC0E45e",
    // points: [],
    points: [
      HWHLP_INVARIANT,
      HWHLP_CAMPAIGN(),
      HWHLP_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 1.5 }),
    ],
  },
  euler_col_pthwhlp_1: {
    network: EthChainId.ETHEREUM,
    vaultAddress: "0x9c6bDF412723ADF2798B163638083783506B26e3",
    debtAddress: "0xE8EDe8B264e2d0C89bb7E2b8c8CC5F58B83Ac4f6",
    symbol: "PT-hwHLP",
    vaultDecimals: 6,
    startBlock: 23027602,
    underlying: HYPER_EVM_TOKENS.HWHLP_25_SEP_2025,
    vaultLens: "0x079FA5cdE9c9647D26E79F3520Fbdf9dbCC0E45e",
    // points: [],
    points: [],
  },
};
