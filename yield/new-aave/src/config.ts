import { EthChainId } from "@sentio/sdk/eth";
import { Id, VaultConfig } from "./types.js";
import { HYPER_EVM_TOKENS } from "@swell-network/swentio-utils/dist/shared/tokens.js";
import { HYPEREVM_TRACK_VAULTS } from "@swell-network/swentio-utils/dist/shared/constants.js";

export const configs: Record<Id, VaultConfig> = {
  hypurrfi_999_v2: {
    network: EthChainId.HYPER_EVM,
    protocol: "HypurrFi",
    lendingPool: "0xceCcE0EB9DD2Ef7996e01e25DD70e461F918A14b",
    configurator: "0x532Bb57DE005EdFd12E7d39a3e9BF8E8A8F544af",
    dataProvider: "0x7b883191011AEAe40581d3Fa1B112413808C9c00",
    addressProvider: "0xA73ff12D177D8F1Ec938c3ba0e87D33524dD5594",
    noStableData: false,
    // startBlock: 76531,
    // startBlock: 77492, // starting from dataProvider deployment
    // startBlock: 9855743, // starting from hwHYPE deployment
    // startBlock: 3270801, // hbUSDT start
    startBlock: 2027830, // hbHYPE start
    prefix: "hy",
    whitelistedAtokens: [
      {
        // hyUSDT0
        aToken: "0x1Ca7e21B2dAa5Ab2eB9de7cf8f34dCf9c8683007",
        underlying: HYPER_EVM_TOKENS.USDT0,
        debt: "0x31f3FBAD8B3D2136546e2032bEC791f6D167d277",
        startBlock: 3593119,
      },
      {
        // hyUSDe
        aToken: "0xe8F7D82A73f13A64d689e7ddAD06139BFb51f9C6",
        underlying: HYPER_EVM_TOKENS.USDE,
        debt: "0x0Ab2d0574aE072a635cB58c36650175F76579E9c",
        startBlock: 3503064,
      },
      {
        // hyHYPE
        aToken: "0x7C97cd7B57b736c6AD74fAE97C0e21e856251dcf",
        underlying: HYPER_EVM_TOKENS.WHYPE,
        debt: "0x37E44F3070b5455f1f5d7aaAd9Fc8590229CC5Cb",
        startBlock: 76531,
      },
      {
        // hyUSDHL
        aToken: "0xFd32712A1cb152c03a62D54557fcb1dE372ABfe9",
        underlying: HYPER_EVM_TOKENS.USDHL,
        yieldAgainst: HYPER_EVM_TOKENS.USDT0,
        debt: "0x54b94844D8db335686A87667D0468272a936D21F",
        startBlock: 7073444,
      },
      {
        // hykHYPE
        aToken: "0xCAe9e2A86c146b084169E170E63d340bF34d6b83",
        underlying: HYPER_EVM_TOKENS.KHYPE,
        yieldAgainst: HYPER_EVM_TOKENS.WHYPE,
        debt: "0x429aB5569EE85B2750683F675278713C6A3e0292",
        startBlock: 8404474,
      },
      {
        // hywstHYPE
        aToken: "0xC8b6E0acf159E058E22c564C0C513ec21f8a1Bf5",
        underlying: HYPER_EVM_TOKENS.WSTHYPE,
        yieldAgainst: HYPER_EVM_TOKENS.WHYPE,
        debt: "0x699898383Dfad4d134e3789F0Ed3090Bd1833df9",
        startBlock: 131990,
      },
      {
        // hyPT-kHYPE
        aToken: "0x68A0d8F2dfe817F3A6Aa85EE430D42BA256fC8f4",
        underlying: HYPER_EVM_TOKENS.PT_KHYPE_13_NOV_2025_999,
        debt: "0x5A2242551E4A94221667a184C0172ccbB6666163",
        startBlock: 12781277,
      },
      {
        // hyPT-kHYPE
        aToken: "0xB55780B08b18A57590e7B2729CaeA5a6818Ba035",
        underlying: HYPER_EVM_TOKENS.PT_KHYPE_19_MAR_2026_999,
        debt: "0xE6F233E286852ee5599213Da8C7E9d418B74D9C9",
        startBlock: 19112600,
      },
      {
        // hybeHYPE
        aToken: "0x3b967db41B6bE6A42B3F42077Ee707aF2F45713e",
        underlying: HYPER_EVM_TOKENS.BEHYPE,
        debt: "0x201153BCfAdFa658d81724Bc7b6688782506871a",
        yieldAgainst: HYPER_EVM_TOKENS.WHYPE,
        startBlock: 13411022,
      },
      {
        // hyUSDC
        aToken: "0x280535137Dd84080d97d0826c577B4019d8e1BEb",
        underlying: HYPER_EVM_TOKENS.USDC,
        debt: "0x27949Aaed7FA3231fAd190B7C035f557f82Dabdc",
        startBlock: 14016434,
      },
      {
        // hyUSDH
        aToken: "0x5F137306A1692207624FB0f012ac19fD42698756",
        underlying: HYPER_EVM_TOKENS.USDH,
        debt: "0x1BD8616684219578F6E95c31be6Eb0e34914c959",
        startBlock: 14839610,
      },
    ],
    whitelistedAddresses: HYPEREVM_TRACK_VAULTS,
  },
  hyperlend_999_v2: {
    network: EthChainId.HYPER_EVM,
    protocol: "HyperLend",
    lendingPool: "0x00A89d7a5A02160f20150EbEA7a2b5E4879A1A8b",
    configurator: "0x8CB4310dD38F6fD59388C9DE225f328092bdC379",
    dataProvider: "0x3Bb92CF81E38484183cc96a4Fb8fBd2d73535807",
    addressProvider: "0x72c98246a98bFe64022a3190e7710E157497170C",
    noStableData: true,
    // startBlock: 779363,
    // startBlock: 823631, // whype deployment
    // startBlock: 779332, // starting from dataProvider deployment
    // startBlock: 9855743, // starting from hwHYPE deployment
    // startBlock: 3270801, // hbUSDT start
    startBlock: 2027830, // hbHYPE start
    prefix: "h",
    whitelistedAtokens: [
      {
        // hUSDe
        aToken: "0x333819c04975554260AaC119948562a0E24C2bd6",
        underlying: HYPER_EVM_TOKENS.USDE,
        debt: "0x1EFA0f7A12cEF73e23dE30b7013a252231Ea50f9",
        startBlock: 3503064,
      },
      {
        // hWHYPE
        aToken: "0x0D745EAA9E70bb8B6e2a0317f85F1d536616bD34",
        underlying: HYPER_EVM_TOKENS.WHYPE,
        debt: "0x747d0d4Ba0a2083651513cd008deb95075683e82",
        startBlock: 823631,
      },
      {
        // hUSDT0
        aToken: "0x10982ad645D5A112606534d8567418Cf64c14cB5",
        underlying: HYPER_EVM_TOKENS.USDT0,
        debt: "0x1EF897622D62335e7FC88Fb0605FbBa28eC0b01d",
        startBlock: 3635899,
      },
      {
        // hUSDHL
        aToken: "0x0b936DE4370E4B2bE947C01fe0a6FB5f987c4709",
        underlying: HYPER_EVM_TOKENS.USDHL,
        debt: "0x94c03Ed369B706Ad6957cF42aFB0b5b02F924099",
        startBlock: 6822542,
      },
      {
        // hkHYPE
        aToken: "0xa55DE93CDE5A34c5521B7584022846829CB74366",
        underlying: HYPER_EVM_TOKENS.KHYPE,
        debt: "0x185697d814330430b8D4B3121fAB9c811B59798D",
        yieldAgainst: HYPER_EVM_TOKENS.WHYPE,
        startBlock: 8506771,
      },
      {
        // hwstHYPE
        aToken: "0x0Ab8AAE3335Ed4B373A33D9023b6A6585b149D33",
        underlying: HYPER_EVM_TOKENS.WSTHYPE,
        debt: "0x45686A849e77CCb909F5d575F51C372bf26103D6",
        yieldAgainst: HYPER_EVM_TOKENS.WHYPE,
        startBlock: 1506815,
      },
      {
        // hbeHYPE
        aToken: "0x48a278aA1eab4de5b74897230Ae57FB9e7B1497A",
        underlying: HYPER_EVM_TOKENS.BEHYPE,
        debt: "0x3f6f19E098e3c0C996d11cE4d4816aC470C40708",
        yieldAgainst: HYPER_EVM_TOKENS.WHYPE,
        startBlock: 13594510,
      },
      {
        // hUSDC
        aToken: "0x744E4f26ee30213989216E1632D9BE3547C4885b",
        underlying: HYPER_EVM_TOKENS.USDC,
        debt: "0xD612513cB3b2C52abCD6d4b338374C09AdA4657d",
        startBlock: 14116474,
      },
      {
        // hPT-kHYPE
        aToken: "0x329FebbBF38A6C202786fCc8Ac02DbD2f40D5a18",
        underlying: HYPER_EVM_TOKENS.PT_KHYPE_13_NOV_2025_999,
        debt: "0x957fb7538cA456824314051A7fc6F0eAC5E7345c",
        startBlock: 9822010,
      },
      {
        // hPT-kHYPE
        aToken: "0x7686fEdD785663e437a409abB55a9BB36fA2DCf2",
        underlying: HYPER_EVM_TOKENS.PT_KHYPE_19_MAR_2026_999,
        debt: "0xffc3d92cFb1F160De9AdecF449a1b41c9e72453C",
        startBlock: 19024516,
      },
    ],
    whitelistedAddresses: HYPEREVM_TRACK_VAULTS,
  },
};
