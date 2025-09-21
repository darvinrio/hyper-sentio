import { EthChainId } from "@sentio/sdk/eth";
import { Id, EulerBorrowConfig } from "./types.js";
import { MAINNET_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";
import { HWHLP_CAMPAIGN } from "@swell-network/swentio-utils/dist/shared/points.js";

export const configs: Record<Id, EulerBorrowConfig> = {
  euler_frontier_usdc_1: {
    network: EthChainId.ETHEREUM,
    debtVaultAddress: "0x3C75C170671acb394804DfAf63e4F9891C121625",
    debtUnderlying: MAINNET_TOKENS.USDC,
    debtToken: "0xC8AAB6C7F3973C8C79ED89f32cc06b8A8BCDC2EB",
    pointEarningCollaterals: [
      "0x4f36Bebf5dDb4b804F9C72644aEe82BAd165BFfc",
      "0x9c6bDF412723ADF2798B163638083783506B26e3",
    ],
    startBlock: 23027602,
    vaultLens: "0x079FA5cdE9c9647D26E79F3520Fbdf9dbCC0E45e",
    accountLens: "0x94B9D29721f0477402162C93d95B3b4e52425844",
    evc: "0x0C9a3dd6b8F28529d72d7f9cE918D493519EE383",
    earnFactory: "0x59709B029B140C853FE28d277f83C3a65e308aF4",
    // points: [],
    points: [
      HWHLP_CAMPAIGN(),
      HWHLP_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 2 }),
    ],
  },
  euler_frontier_usdt_1: {
    network: EthChainId.ETHEREUM,
    debtVaultAddress: "0x22cC732cbca457F6811295bCE75B01822544bA52",
    debtUnderlying: MAINNET_TOKENS.USDT,
    debtToken: "0xE8EDe8B264e2d0C89bb7E2b8c8CC5F58B83Ac4f6",
    pointEarningCollaterals: [
      "0x4f36Bebf5dDb4b804F9C72644aEe82BAd165BFfc",
      "0x9c6bDF412723ADF2798B163638083783506B26e3",
    ],
    startBlock: 23027602,
    vaultLens: "0x079FA5cdE9c9647D26E79F3520Fbdf9dbCC0E45e",
    accountLens: "0x94B9D29721f0477402162C93d95B3b4e52425844",
    evc: "0x0C9a3dd6b8F28529d72d7f9cE918D493519EE383",
    earnFactory: "0x59709B029B140C853FE28d277f83C3a65e308aF4",
    // points: [],
    points: [
      HWHLP_CAMPAIGN(),
      HWHLP_CAMPAIGN({ campaignId: "lp_campaign", multiplier: 2 }),
    ],
  },
};
