import { EthChainId } from "@sentio/sdk/eth";
import { Id, VaultConfig } from "./types.js";

export const configs: Record<Id, VaultConfig> = {
  hypurrfi_hyusdt_999: {
    network: EthChainId.HYPER_EVM,
    vaultName: "HypurrFi hyUSDT",
    decimals: 6,
    aToken: "0x1Ca7e21B2dAa5Ab2eB9de7cf8f34dCf9c8683007",
    underlying: "0xB8CE59FC3717ada4C02eaDF9682A9e934F625ebb",
    lendingPool: "0xceCcE0EB9DD2Ef7996e01e25DD70e461F918A14b",
    startBlock: 3593119,
  },
  hypurrfi_hyhype_999: {
    network: EthChainId.HYPER_EVM,
    vaultName: "HypurrFi hyHYPE",
    decimals: 18,
    aToken: "0x7C97cd7B57b736c6AD74fAE97C0e21e856251dcf",
    underlying: "0x5555555555555555555555555555555555555555",
    lendingPool: "0xceCcE0EB9DD2Ef7996e01e25DD70e461F918A14b",
    startBlock: 3593119,
  },
};
