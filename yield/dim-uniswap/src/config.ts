import { EthChainId } from "@sentio/sdk/eth";
import { Id, VeloConcentratedConfig } from "./types.js";
import { FeeAmount } from "@uniswap/v3-sdk";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";
import { isPrjxNFT } from "./prjx.js";
import { HYPEREVM_TRACK_VAULTS } from "@swell-network/swentio-utils/dist/shared/constants.js";

export const configs: Record<Id, VeloConcentratedConfig> = {
  projectx_whype_khype_500_999: {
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
};
