import { EthChainId } from "@sentio/sdk/eth";
import { FeeAmount } from "@uniswap/v3-sdk";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";
import { HYPEREVM_TRACK_VAULTS } from "@swell-network/swentio-utils/dist/shared/constants.js";
import { Id, VeloConcentratedConfig } from "./types.js";

export const configs: Record<Id, VeloConcentratedConfig> = {
  projectx_whype_khype_100_999: {
    network: EthChainId.HYPER_EVM,
    name: "ProjectX WHYPE-KHYPE 0.05% Pool",
    poolAddress: "0xbe352daF66af94ccF2012a154a67DAEF95FAcB91",
    startBlock: 8411062,
    factory: "0xFf7B3e8C00e57ea31477c32A5B52a58Eea47b072",
    tickSpacing: 1n,
    kittenFee: 100,
    fee: FeeAmount.LOWEST,
    nftManager: "0xeaD19AE861c29bBb2101E834922B2FEee69B9091",
    nftChecker: "prjx",
    token0: HYPER_EVM_TOKENS.WHYPE,
    token1: HYPER_EVM_TOKENS.KHYPE,
    whitelistedAddresses: HYPEREVM_TRACK_VAULTS,
  },
  hyperswap_whype_behype_100_999: {
    network: EthChainId.HYPER_EVM,
    name: "Hyperswap wHYPE-beHYPE 0.01% Pool",
    poolAddress: "0x787AFaeDeA38a8Daa239e3478BF4Fd01fa650b03",
    startBlock: 13296708,
    factory: "0xB1c0fa0B789320044A6F623cFe5eBda9562602E3",
    tickSpacing: 1n,
    kittenFee: 100,
    fee: FeeAmount.LOWEST,
    nftManager: "0x6eDA206207c09e5428F281761DdC0D300851fBC8",
    nftChecker: "prjx",
    token0: HYPER_EVM_TOKENS.WHYPE,
    token1: HYPER_EVM_TOKENS.BEHYPE,
    whitelistedAddresses: HYPEREVM_TRACK_VAULTS,
  },
  hyperswap_whype_wsthype_100_999: {
    network: EthChainId.HYPER_EVM,
    name: "Hyperswap wHYPE-wstHYPE 0.01% Pool",
    poolAddress: "0x8D64d8273a3D50E44Cc0e6F43d927f78754EdefB",
    // startBlock: 38440,
    // startBlock: 3270801, // hbUSDT start
    startBlock: 7406889, // Test
    factory: "0xB1c0fa0B789320044A6F623cFe5eBda9562602E3",
    tickSpacing: 1n,
    kittenFee: 100,
    fee: FeeAmount.LOWEST,
    nftManager: "0x6eDA206207c09e5428F281761DdC0D300851fBC8",
    nftChecker: "prjx",
    token0: HYPER_EVM_TOKENS.WHYPE,
    token1: HYPER_EVM_TOKENS.WSTHYPE,
    whitelistedAddresses: HYPEREVM_TRACK_VAULTS,
  },
};
