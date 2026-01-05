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
      oracle: "0x1CeaB703956e24b18a0AF6b272E0bF3F499aCa0F",
      oracleDecimals: 8,
    },
    {
      vaultToken: HYPER_EVM_TOKENS.LSTHYPE,
      startBlock: 8117325,
      vaultUnderlying: HYPER_EVM_TOKENS.WHYPE,
      redemptionVault: "0x1eff01e0784ae8d06a17AF29A2300D2A9cdA5440",
      oracle: "0x2b959a9Deb8e62FaaEA1b226F3bbcbcC0Af31560",
      oracleDecimals: 8,
    },
    {
      vaultToken: HYPER_EVM_TOKENS.DNHYPE,
      startBlock: 11448165,
      vaultUnderlying: HYPER_EVM_TOKENS.USDT0,
      redemptionVault: "0xBe61c1A27689c11b63378e84C9bB70A2cd616Fff",
      oracle: "0xEB3459316211aB3e2bfee836B989f50fe08AA469",
      oracleDecimals: 8,
    },
    {
      vaultToken: HYPER_EVM_TOKENS.DNPUMP,
      startBlock: 12425350,
      vaultUnderlying: HYPER_EVM_TOKENS.USDT0,
      redemptionVault: "0x9c915C94066fF921264071aCB7D59DB6e0cBf0D7",
      oracle: "0x707e99655f24747ceceb298b3aaf7fa721ec77fc",
      oracleDecimals: 8,
    },
    {
      vaultToken: HYPER_EVM_TOKENS.HBUSDC,
      startBlock: 10230156,
      vaultUnderlying: HYPER_EVM_TOKENS.USDC,
      redemptionVault: "0xBb820D0c85C0B5D1B0dC8C6D3541fbb1AB4C7a60",
      oracle: "0xc82CAd78983436BddfcAf0F21316207D87b87462",
      oracleDecimals: 8,
    },
    {
      vaultToken: HYPER_EVM_TOKENS.HBUSDT,
      startBlock: 3283154,
      vaultUnderlying: HYPER_EVM_TOKENS.USDT0,
      redemptionVault: "0xC898a5cbDb81F260bd5306D9F9B9A893D0FdF042",
      oracle: "0xAc3d811f5ff30Aa3ab4b26760d0560faf379536A",
      oracleDecimals: 8,
    },
  ],
};
