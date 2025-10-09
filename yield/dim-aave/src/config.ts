import { EthChainId } from "@sentio/sdk/eth";
import { Id, VaultConfig } from "./types.js";
import {
  HYPER_EVM_TOKENS,
  MAINNET_TOKENS,
} from "@swell-network/swentio-utils/dist/shared/tokens.js";
import {
  HYPEREVM_TRACK_VAULTS,
  MAINNET_TOKEN_ADDRESSES,
} from "@swell-network/swentio-utils/dist/shared/constants.js";

export const configs: Record<Id, VaultConfig> = {
  hypurrfi_999: {
    network: EthChainId.HYPER_EVM,
    protocol: "HypurrFi",
    lendingPool: "0xceCcE0EB9DD2Ef7996e01e25DD70e461F918A14b",
    configurator: "0x532Bb57DE005EdFd12E7d39a3e9BF8E8A8F544af",
    // startBlock: 76531,
    startBlock: 9855743, // starting from hwHYPE deployment
    prefix: "hy",
    whitelistedAtokens: [
      {
        // hyUSDT0
        aToken: "0x1Ca7e21B2dAa5Ab2eB9de7cf8f34dCf9c8683007",
        underlying: HYPER_EVM_TOKENS.USDT0,
        startBlock: 3593119,
      },
      {
        // hyUSDe
        aToken: "0xe8F7D82A73f13A64d689e7ddAD06139BFb51f9C6",
        underlying: HYPER_EVM_TOKENS.USDE,
        startBlock: 3503064,
      },
      {
        // hyHYPE
        aToken: "0x7C97cd7B57b736c6AD74fAE97C0e21e856251dcf",
        underlying: HYPER_EVM_TOKENS.WHYPE,
        startBlock: 76531,
      },
      {
        // hyUSDHL
        aToken: "0xFd32712A1cb152c03a62D54557fcb1dE372ABfe9",
        underlying: HYPER_EVM_TOKENS.USDHL,
        startBlock: 7073444,
      },
      {
        // hykHYPE
        aToken: "0xCAe9e2A86c146b084169E170E63d340bF34d6b83",
        underlying: HYPER_EVM_TOKENS.KHYPE,
        startBlock: 8404474,
      },
      {
        // hywstHYPE
        aToken: "0xC8b6E0acf159E058E22c564C0C513ec21f8a1Bf5",
        underlying: HYPER_EVM_TOKENS.WSTHYPE,
        startBlock: 131990,
      },
    ],
    whitelistedAddresses: HYPEREVM_TRACK_VAULTS,
  },
  hyperlend_999: {
    network: EthChainId.HYPER_EVM,
    protocol: "HyperLend",
    lendingPool: "0x00A89d7a5A02160f20150EbEA7a2b5E4879A1A8b",
    configurator: "0x8CB4310dD38F6fD59388C9DE225f328092bdC379",
    // startBlock: 779363,
    startBlock: 9855743, // starting from hwHYPE deployment
    prefix: "h",
    whitelistedAtokens: [
      {
        // hUSDe
        aToken: "0x333819c04975554260AaC119948562a0E24C2bd6",
        underlying: HYPER_EVM_TOKENS.USDE,
        startBlock: 3503064,
      },
      {
        // hWHYPE
        aToken: "0x0D745EAA9E70bb8B6e2a0317f85F1d536616bD34",
        underlying: HYPER_EVM_TOKENS.WHYPE,
        startBlock: 823631,
      },
      {
        // hUSDT0
        aToken: "0x10982ad645D5A112606534d8567418Cf64c14cB5",
        underlying: HYPER_EVM_TOKENS.USDT0,
        startBlock: 3635899,
      },
      {
        // hUSDHL
        aToken: "0x0b936DE4370E4B2bE947C01fe0a6FB5f987c4709",
        underlying: HYPER_EVM_TOKENS.USDHL,
        startBlock: 6822542,
      },
      {
        // hykHYPE
        aToken: "0xa55DE93CDE5A34c5521B7584022846829CB74366",
        underlying: HYPER_EVM_TOKENS.KHYPE,
        startBlock: 8506771,
      },
      {
        // hywstHYPE
        aToken: "0x0Ab8AAE3335Ed4B373A33D9023b6A6585b149D33",
        underlying: HYPER_EVM_TOKENS.WSTHYPE,
        startBlock: 1506815,
      },
    ],
    whitelistedAddresses: HYPEREVM_TRACK_VAULTS,
  },
  aave_1: {
    network: EthChainId.ETHEREUM,
    protocol: "Aave",
    lendingPool: "0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2",
    configurator: "0x64b761D848206f447Fe2dd461b0c635Ec39EbB27",
    startBlock: 23433451, // starting from hwUSD deployment
    prefix: "a",
    whitelistedAtokens: [
      {
        // aUSDC
        aToken: "0x98C23E9d8f34FEFb1B7BD6a91B7FF122F4e16F5c",
        underlying: MAINNET_TOKENS.USDC,
        startBlock: 16496802,
      },
      {
        // aUSDT
        aToken: "0x23878914EFE38d27C4D67Ab83ed1b93A74D4086a",
        underlying: MAINNET_TOKENS.USDT,
        startBlock: 16620256,
      },
      {
        // aUSDe
        aToken: "0x4F5923Fc5FD4a93352581b38B7cD26943012DECF",
        underlying: MAINNET_TOKENS.USDE,
        startBlock: 20033499,
      },
    ],
    whitelistedAddresses: [MAINNET_TOKEN_ADDRESSES.HWUSD],
  },
  aave_8453: {
    network: EthChainId.BASE,
    protocol: "Aave",
    lendingPool: "0xA238Dd80C259a72e81d7e4664a9801593F98d1c5",
    configurator: "0x5731a04B1E775f0fdd454Bf70f3335886e9A96be",
    startBlock: 35972908, // starting from hwUSD deployment
    prefix: "a",
    whitelistedAtokens: [
      {
        // aUSDC
        aToken: "0x4e65fE4DbA92790696d040ac24Aa414708F5c0AB",
        underlying: MAINNET_TOKENS.USDC,
        startBlock: 8192239,
      },
    ],
    whitelistedAddresses: [MAINNET_TOKEN_ADDRESSES.HWUSD],
  },
};
