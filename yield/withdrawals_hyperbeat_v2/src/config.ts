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
      startBlock: 22264005,
      vaultUnderlying: HYPER_EVM_TOKENS.WHYPE,
      redemptionVault: "0xA03e0e3B7E6204c9A8d237C4fbd30793555A84Fe",
      oracle: "0x1CeaB703956e24b18a0AF6b272E0bF3F499aCa0F",
      oracleDecimals: 8,
    },
    {
      vaultToken: HYPER_EVM_TOKENS.LSTHYPE,
      startBlock: 22078199,
      vaultUnderlying: HYPER_EVM_TOKENS.WHYPE,
      redemptionVault: "0x8B04Cd6561AbF2de78112DA30Ccb919fe8D09D98",
      oracle: "0x2b959a9Deb8e62FaaEA1b226F3bbcbcC0Af31560",
      oracleDecimals: 8,
    },
    {
      vaultToken: HYPER_EVM_TOKENS.DNHYPE,
      startBlock: 22071672,
      vaultUnderlying: HYPER_EVM_TOKENS.USDT0,
      redemptionVault: "0xbc63A6057eAEAD49Ea4EC1F07C28659e01058dD1",
      oracle: "0xEB3459316211aB3e2bfee836B989f50fe08AA469",
      oracleDecimals: 8,
    },
    {
      vaultToken: HYPER_EVM_TOKENS.DNPUMP,
      startBlock: 22072587,
      vaultUnderlying: HYPER_EVM_TOKENS.USDT0,
      redemptionVault: "0xdAC07cf2a26a52F8c2FC89dBC244a83f0236094C",
      oracle: "0x707e99655f24747ceceb298b3aaf7fa721ec77fc",
      oracleDecimals: 8,
    },
    {
      vaultToken: HYPER_EVM_TOKENS.HBUSDC,
      startBlock: 22014210,
      vaultUnderlying: HYPER_EVM_TOKENS.USDC,
      redemptionVault: "0x10024239474120CE410DD7ce203793c81d438Be3",
      oracle: "0xc82CAd78983436BddfcAf0F21316207D87b87462",
      oracleDecimals: 8,
    },
    {
      vaultToken: HYPER_EVM_TOKENS.HBUSDT,
      startBlock: 22003596,
      vaultUnderlying: HYPER_EVM_TOKENS.USDT0,
      redemptionVault: "0x240e0b2cb615Ded2FE90fDe265B15988Dc45B1c6",
      oracle: "0xAc3d811f5ff30Aa3ab4b26760d0560faf379536A",
      oracleDecimals: 8,
    },
  ],
};
