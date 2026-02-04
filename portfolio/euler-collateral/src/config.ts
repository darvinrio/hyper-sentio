import { EthChainId } from "@sentio/sdk/eth";
import { Id, EulerConfig } from "./types.js";
import {
  HYPER_EVM_TOKENS,
  MAINNET_TOKENS,
} from "@swell-network/swentio-utils/dist/shared/tokens.js";
import {
  HWHLP_CAMPAIGN,
  HWHLP_INVARIANT,
  HWHYPE_CAMPAIGN,
  HWHYPE_INVARIANT,
} from "@swell-network/swentio-utils/dist/shared/points.js";

export const configs: Record<Id, EulerConfig> = {
  euler_col_hwhlp_1: {
    network: EthChainId.ETHEREUM,
    vaultAddress: "0x4f36Bebf5dDb4b804F9C72644aEe82BAd165BFfc",
    debtAddress: "0xA2A53B53243B1EE42cBa47de6cc0DA1A4C433562",
    symbol: "hwHLP",
    vaultDecimals: 6,
    startBlock: 23027602,
    underlying: MAINNET_TOKENS.HWHLP,
    vaultLens: "0x079FA5cdE9c9647D26E79F3520Fbdf9dbCC0E45e",
    evc: "0x0C9a3dd6b8F28529d72d7f9cE918D493519EE383",
    // points: [],
    points: [HWHLP_INVARIANT, HWHLP_CAMPAIGN()],
  },
  euler_col_pthwhlp_1: {
    network: EthChainId.ETHEREUM,
    vaultAddress: "0x9c6bDF412723ADF2798B163638083783506B26e3",
    debtAddress: "0xE8EDe8B264e2d0C89bb7E2b8c8CC5F58B83Ac4f6",
    symbol: "PT-hwHLP",
    vaultDecimals: 6,
    startBlock: 23027602,
    underlying: MAINNET_TOKENS.PT_HWHLP_25_SEP_2025_1,
    vaultLens: "0x079FA5cdE9c9647D26E79F3520Fbdf9dbCC0E45e",
    evc: "0x0C9a3dd6b8F28529d72d7f9cE918D493519EE383",
    // points: [],
    points: [],
  },
  mewler_col_hwhype_999: {
    network: EthChainId.HYPER_EVM,
    vaultAddress: "0xBb7DC37dbc108d40BcdD60403EF7bFDD6489071E",
    debtAddress: "0x1cd56e5f8C742b7F1cC4BE313Dc9250Db0dd1814",
    symbol: "hwHYPE",
    vaultDecimals: 18,
    startBlock: 25867784,
    underlying: HYPER_EVM_TOKENS.HWHYPE,
    vaultLens: "0x0eaDDE9EfCf1540dcA8f94e813E12db55f8405a8",
    evc: "0xceAA7cdCD7dDBee8601127a9Abb17A974d613db4",
    // points: [],
    points: [HWHYPE_INVARIANT, HWHYPE_CAMPAIGN()],
  },
};
