import { EthChainId } from "@sentio/sdk/eth";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";
import { RedemptionBatchConfig } from "./types.js";

// CONSTANTS
export const vaultType = "Withdrawal";

export const config: RedemptionBatchConfig = {
  network: EthChainId.HYPER_EVM,
  redemptionVaults: [
    {
      vaultToken: HYPER_EVM_TOKENS.LIQHYPE,
      startBlock: 8727102,
      vaultUnderlying: HYPER_EVM_TOKENS.WHYPE,
      redemptionVault: "0x558806a80b42cAB4ED75c74bfB178EDc9087AA32",
    },
    {
      vaultToken: HYPER_EVM_TOKENS.DNHYPE,
      startBlock: 11448165,
      vaultUnderlying: HYPER_EVM_TOKENS.USDT0,
      redemptionVault: "0xBe61c1A27689c11b63378e84C9bB70A2cd616Fff",
    },
    {
      vaultToken: HYPER_EVM_TOKENS.DNPUMP,
      startBlock: 12425350,
      vaultUnderlying: HYPER_EVM_TOKENS.USDT0,
      redemptionVault: "0x9c915C94066fF921264071aCB7D59DB6e0cBf0D7",
    },
  ],
};
