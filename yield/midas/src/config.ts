import { EthChainId } from "@sentio/sdk/eth";
import { Id, VaultConfig } from "./types.js";

export const configs: Record<Id, VaultConfig> = {
  hyperbeat_usdt_999: {
    network: EthChainId.HYPER_EVM,
    vaultName: "HyperBeat USDT",
    vaultAddress: "0x5e105266db42f78FA814322Bce7f388B4C2e61eb",
    vaultDecimals: 18,
    oracleAddress: "0xAc3d811f5ff30Aa3ab4b26760d0560faf379536A",
    oracleDecimals: 8,
    startBlock: 3270686,
  },
};
