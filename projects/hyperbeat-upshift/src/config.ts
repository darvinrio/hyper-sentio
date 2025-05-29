import { EthChainId } from "@sentio/sdk/eth";
import { Id, VaultConfig } from "./types.js";

export const configs: Record<Id, VaultConfig> = {
  hyperbeat_hype: {
    network: EthChainId.HYPER_EVM,
    vaultName: "HyperBeat HYPE",
    decimals: 18,
    vaultAddress: "0x96C6cBB6251Ee1c257b2162ca0f39AA5Fa44B1FB",
    oracleAddress: "0x96C6cBB6251Ee1c257b2162ca0f39AA5Fa44B1FB",
    startBlock: 2027830,
  },
  hyperbeat_ubtc: {
    network: EthChainId.HYPER_EVM,
    vaultName: "HyperBeat UBTC",
    decimals: 8,
    vaultAddress: "0xc061d38903b99aC12713B550C2CB44B221674F94",
    oracleAddress: "0xc061d38903b99aC12713B550C2CB44B221674F94",
    startBlock: 3097929,
  },
};
