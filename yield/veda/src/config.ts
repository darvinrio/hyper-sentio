import { EthChainId } from "@sentio/sdk/eth";
import { Id, VaultConfig } from "./types.js";

export const configs: Record<Id, VaultConfig> = {
  hyperbeat_hypeusd_1: {
    network: EthChainId.ETHEREUM,
    vaultName: "HyperBeat hypeUSD",
    vaultType: "Veda",
    decimals: 6,
    vaultAddress: "0x340116F605Ca4264B8bC75aAE1b3C8E42AE3a3AB",
    accountantAddress: "0x9212cA0805D9fEAB6E02a9642f5df33bc970eC13",
    startBlock: 21875292,
  },
  hyperbeat_hypeeth_1: {
    network: EthChainId.ETHEREUM,
    vaultName: "HyperBeat hypeETH",
    vaultType: "Veda",
    decimals: 18,
    vaultAddress: "0x9E3C0D2D70e9A4BF4f9d5F0A6E4930ce76Fed09e",
    accountantAddress: "0xFD3d3AA636E3d0e702449CEE17F902eaf9c0B57e",
    startBlock: 21875538,
  },
  hyperbeat_hypebtc_1: {
    network: EthChainId.ETHEREUM,
    vaultName: "HyperBeat hypeBTC",
    vaultType: "Veda",
    vaultAddress: "0x9920d2075A350ACAaa4c6D00A56ebBEeD021cD7f",
    decimals: 8,
    accountantAddress: "0xE7168910FAd153C123160AE87A84E0edbC393872",
    startBlock: 21875838,
  },
  swell_earneth_1: {
    network: EthChainId.ETHEREUM,
    vaultName: "Swell earnETH",
    vaultType: "Nucleus",
    vaultAddress: "0x9Ed15383940CC380fAEF0a75edacE507cC775f22",
    decimals: 18,
    accountantAddress: "0x411c78BC8c36c3c66784514f28c56209e1DF2755",
    startBlock: 20731885,
  },
  swell_earnbtc_1: {
    network: EthChainId.ETHEREUM,
    vaultName: "Swell earnBTC",
    vaultType: "Nucleus",
    vaultAddress: "0x66E47E6957B85Cf62564610B76dD206BB04d831a",
    decimals: 8,
    accountantAddress: "0x6bBf58f1A95D22f497fD2e7f640fAE94481b1A08",
    startBlock: 21089579,
  },
};
