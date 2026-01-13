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
      oracle: "0x90A0A650F0c403a92Ae22f162b3E61818D6f8f11",
      oracleDecimals: 8,
    },
    {
      vaultToken: HYPER_EVM_TOKENS.LSTHYPE,
      startBlock: 22078199,
      vaultUnderlying: HYPER_EVM_TOKENS.WHYPE,
      redemptionVault: "0x8B04Cd6561AbF2de78112DA30Ccb919fe8D09D98",
      oracle: "0x5eD0eC0b0643dAB621Dc814C8D058e161b9b884b",
      oracleDecimals: 8,
    },
    {
      vaultToken: HYPER_EVM_TOKENS.DNHYPE,
      startBlock: 22071672,
      vaultUnderlying: HYPER_EVM_TOKENS.USDT0,
      redemptionVault: "0xbc63A6057eAEAD49Ea4EC1F07C28659e01058dD1",
      oracle: "0x127c5945C93906Cc36CF32eB7f9504AF66e464B9",
      oracleDecimals: 8,
    },
    {
      vaultToken: HYPER_EVM_TOKENS.DNPUMP,
      startBlock: 22072587,
      vaultUnderlying: HYPER_EVM_TOKENS.USDT0,
      redemptionVault: "0xdAC07cf2a26a52F8c2FC89dBC244a83f0236094C",
      oracle: "0x76a48c429A48346cB5b80544bFfc8132A30deFA8",
      oracleDecimals: 8,
    },
    {
      vaultToken: HYPER_EVM_TOKENS.HBUSDC,
      startBlock: 22014210,
      vaultUnderlying: HYPER_EVM_TOKENS.USDC,
      redemptionVault: "0x10024239474120CE410DD7ce203793c81d438Be3",
      oracle: "0xe0995A641d454c149E6C808BAA37Cb2B38763316",
      oracleDecimals: 8,
    },
    {
      vaultToken: HYPER_EVM_TOKENS.HBUSDT,
      startBlock: 22003596,
      vaultUnderlying: HYPER_EVM_TOKENS.USDT0,
      redemptionVault: "0x240e0b2cb615Ded2FE90fDe265B15988Dc45B1c6",
      oracle: "0x3636a26ec1d512c5eCff42F7Adaa5cE7964C6579",
      oracleDecimals: 8,
    },
  ],
};
