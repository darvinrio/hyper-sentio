import { EthChainId } from "@sentio/sdk/eth";
import { Id, VaultConfig } from "./types.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";

const WHITELIST_ADDRESSES = [
  "0x4DE03cA1F02591B717495cfA19913aD56a2f5858", // hwHYPE
  "0x5064D3E2906317905f1d59663D5Fa257c15a704a", // hbUSDT
  "0xd317d8bf73fcb1758baa772819163b452d6e2b01", // hbUSDT
  "0x96C6cBB6251Ee1c257b2162ca0f39AA5Fa44B1FB", // hbHYPE
  "0x197f1a807c3188dd6ce38759acc796721fc35292", // hbHYPE
];

export const configs: Record<Id, VaultConfig> = {
  hypurrfi_999: {
    network: EthChainId.HYPER_EVM,
    protocol: "HypurrFi",
    lendingPool: "0xceCcE0EB9DD2Ef7996e01e25DD70e461F918A14b",
    configurator: "0x532Bb57DE005EdFd12E7d39a3e9BF8E8A8F544af",
    dataProvider: "0x7b883191011AEAe40581d3Fa1B112413808C9c00",
    addressProvider: "0xA73ff12D177D8F1Ec938c3ba0e87D33524dD5594",
    noStableData: false,
    // startBlock: 76531,
    startBlock: 77492, // starting from dataProvider deployment
    // startBlock: 9855743, // starting from hwHYPE deployment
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
        yieldAgainst: HYPER_EVM_TOKENS.USDT0,
        startBlock: 7073444,
      },
      {
        // hykHYPE
        aToken: "0xCAe9e2A86c146b084169E170E63d340bF34d6b83",
        underlying: HYPER_EVM_TOKENS.KHYPE,
        yieldAgainst: HYPER_EVM_TOKENS.WHYPE,
        startBlock: 8404474,
      },
      {
        // hywstHYPE
        aToken: "0xC8b6E0acf159E058E22c564C0C513ec21f8a1Bf5",
        underlying: HYPER_EVM_TOKENS.WSTHYPE,
        yieldAgainst: HYPER_EVM_TOKENS.WHYPE,
        startBlock: 131990,
      },
    ],
    whitelistedAddresses: WHITELIST_ADDRESSES,
  },
  hyperlend_999: {
    network: EthChainId.HYPER_EVM,
    protocol: "HyperLend",
    lendingPool: "0x00A89d7a5A02160f20150EbEA7a2b5E4879A1A8b",
    configurator: "0x8CB4310dD38F6fD59388C9DE225f328092bdC379",
    dataProvider: "0x3Bb92CF81E38484183cc96a4Fb8fBd2d73535807",
    addressProvider: "0x72c98246a98bFe64022a3190e7710E157497170C",
    noStableData: true,
    // startBlock: 779363,
    startBlock: 823631, // whype deployment
    // startBlock: 779332, // starting from dataProvider deployment
    // startBlock: 9855743, // starting from hwHYPE deployment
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
        yieldAgainst: HYPER_EVM_TOKENS.WHYPE,
        startBlock: 8506771,
      },
      {
        // hywstHYPE
        aToken: "0x0Ab8AAE3335Ed4B373A33D9023b6A6585b149D33",
        underlying: HYPER_EVM_TOKENS.WSTHYPE,
        yieldAgainst: HYPER_EVM_TOKENS.WHYPE,
        startBlock: 1506815,
      },
    ],
    whitelistedAddresses: WHITELIST_ADDRESSES,
  },
};
