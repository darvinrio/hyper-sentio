import { EthChainId } from "@sentio/sdk/eth";
import { PendleConfig } from "./types.js";

export type Id =
  | "pendle_hwhlp_20260925_1"
  | "pendle_hwhlp_20251218_1"
  | "pendle_hwhlp_20261218_999"
  | "pendle_hwhype_20251218_999"
  | "pendle_khype_20251113_999"
  | "pendle_vkhype_20251113_999";

export const pendleConfigs: Record<Id, PendleConfig> = {
  pendle_hwhlp_20260925_1: {
    network: EthChainId.ETHEREUM,
    SY: "0x86F6817C22a14393550B135710eA58F311E457Ed",
    PT: "0x904673592a3FEbB74a30a73161e8C05A200C8961",
    LP: "0x71d4a6bAc0FE7210309b6A3807cf2BaD13d7C1E1",
    YT: "0x2974797BdD13d94F5B68D44b2b1267cb79795188",
    UNDERLYING: "0x9FD7466f987Fd4C45a5BBDe22ED8aba5BC8D72d1",
    startBlock: 22979965,
    expiry: 1758758400 * 1000,
    symbol: "hwHLP 25 Sep 2026",
    decimals: 6,
    underlyingSymbol: "hwHLP",
    penpie: {
      proxy: "0x6E799758CEE75DAe3d84e09D40dc416eCf713652",
      receiptToken: "0x47b0Dc8Cf6d9E6076Adf56c23BC07526Dca50e23",
      startBlock: 22981908,
    },
    equilibria: {
      proxy: "0x64627901dAdb46eD7f275fD4FC87d086cfF1e6E3",
      rewardPool: "0xE7B6845f266810b2D6AeD0d0091aC80dd053DB65",
      startBlock: 22981722,
    },
    minApiTimestamp: 1753254000n,
  },
  pendle_hwhlp_20251218_1: {
    network: EthChainId.ETHEREUM,
    SY: "0x86F6817C22a14393550B135710eA58F311E457Ed",
    PT: "0x8d8b981E034B188c754EB5B4b592cedCe7Ad8ab5",
    LP: "0xE5C04b27476a71803fed99A0914a2fc5C37e4cf6",
    YT: "0x07f455484aaE91A490E8a37da281e10ce9f46bbC",
    UNDERLYING: "0x9FD7466f987Fd4C45a5BBDe22ED8aba5BC8D72d1",
    startBlock: 23291050,
    expiry: 1766016000 * 1000,
    symbol: "hwHLP 18 Dec 2025",
    decimals: 6,
    underlyingSymbol: "hwHLP",
    // penpie: {
    //   proxy: "0x6E799758CEE75DAe3d84e09D40dc416eCf713652",
    //   receiptToken: "0x47b0Dc8Cf6d9E6076Adf56c23BC07526Dca50e23",
    //   startBlock: 22981908,
    // },
    equilibria: {
      proxy: "0x64627901dAdb46eD7f275fD4FC87d086cfF1e6E3",
      rewardPool: "0x0E903A1f42B25c11b97C56fbE2099530F3011BdC",
      startBlock: 23332294,
    },
    minApiTimestamp: 1757001600n,
  },
  pendle_hwhlp_20261218_999: {
    network: EthChainId.HYPER_EVM,
    SY: "0xc3bc221de037908Fd24c79602b731df848b12157",
    PT: "0xfdF1704a7D60Ab07D9889f33951633e7a80E34a3",
    LP: "0x905A911E627EcCc7A0Ee3A30bb4f7e98501A1fB1",
    YT: "0xC7A567cB16D863B069212cA8Df1797b6aF7b2342",
    UNDERLYING: "0x9FD7466f987Fd4C45a5BBDe22ED8aba5BC8D72d1",
    startBlock: 10380094,
    expiry: 1766016000 * 1000,
    symbol: "hwHLP 18 Dec 2026",
    decimals: 6,
    underlyingSymbol: "hwHLP",
    penpie: {
      proxy: "0xDAe38aE946F95206d9b687d7d53b2856379A21c0",
      receiptToken: "0x6ab4dc53754f0a26681407601d045676cf888d58",
      startBlock: 11100527,
    },
    equilibria: {
      proxy: "0x18C61629E6CBAdB85c29ba7993f251b3EbE2B356",
      rewardPool: "0xeB82e09470809a6C5a7fa346933E9190651B8929",
      startBlock: 10733917,
    },
    minApiTimestamp: 1754400000n,
  },
  pendle_hwhype_20251218_999: {
    network: EthChainId.HYPER_EVM,
    SY: "0x66616297801127ea586A7A87ce9715d374C57f7e",
    PT: "0x02695F8b3fD88CA71a45400efE47Bb8809Ac888A",
    LP: "0xa4517e4B96d0923122B407A6F0B3f58D5EF87A61",
    YT: "0x7B01D7d2c151088B038B7037Df5f5516fD4B698d",
    UNDERLYING: "0x4DE03cA1F02591B717495cfA19913aD56a2f5858",
    startBlock: 11469088,
    expiry: 1766016000 * 1000,
    symbol: "hwHYPE 18 Dec 2025",
    decimals: 18,
    underlyingSymbol: "hwHYPE",
    penpie: {
      proxy: "0xDAe38aE946F95206d9b687d7d53b2856379A21c0",
      receiptToken: "0x0ca438E1eAaeDbdaE86E52f61001EdC203cd9afE",
      startBlock: 11783970,
    },
    equilibria: {
      proxy: "0x18C61629E6CBAdB85c29ba7993f251b3EbE2B356",
      rewardPool: "0x862FF6E1C03906CF26aC83e9Ec6D5112Dd9d40e7",
      startBlock: 11724373,
    },
    minApiTimestamp: 1755568800n,
  },
  // others
  pendle_khype_20251113_999: {
    network: EthChainId.HYPER_EVM,
    SY: "0x57FC55dFF8CeCa86EE94a6bF255af2f0ED90eB9e",
    PT: "0x311dB0FDe558689550c68355783c95eFDfe25329",
    LP: "0x8867d2b7aDb8609c51810237EcC9A25A2F601B97",
    YT: "0x3f6583Ad479AB6020297ce12c9059D7480Ab6E5A",
    UNDERLYING: "0xfD739d4e423301CE9385c1fb8850539D657C296D",
    startBlock: 9691348,
    expiry: 1762992000 * 1000,
    symbol: "kHYPE 13 Nov 2025",
    decimals: 18,
    underlyingSymbol: "kHYPE",
    penpie: {
      proxy: "0xDAe38aE946F95206d9b687d7d53b2856379A21c0",
      receiptToken: "0xb8f2Daa0459d04c281Be88a95d4d2a65a11dA397",
      startBlock: 10287862,
    },
    equilibria: {
      proxy: "0x18C61629E6CBAdB85c29ba7993f251b3EbE2B356",
      rewardPool: "0xAe73a599d8410bCA08DcfCdEf703c606357cb3b8",
      startBlock: 10733795,
    },
    // minApiTimestamp: 1756724400n,
    minApiTimestamp: 1756033200n,
  },
  pendle_vkhype_20251113_999: {
    network: EthChainId.HYPER_EVM,
    SY: "0x457904B54F47dD7A91253f225237A5B02ca059D6",
    PT: "0x31CC92a2f8c02b8F9f427c48f12E21a848e69847",
    LP: "0x61E4A41853550dc09DC296088AC83d770CD45C5a",
    YT: "0x928294e0A7dbe6bD0779B5769E2c3E4D1b3fEcab",
    UNDERLYING: "0x9BA2EDc44E0A4632EB4723E81d4142353e1bB160",
    startBlock: 10846584,
    expiry: 1762992000 * 1000,
    symbol: "vkHYPE 13 Nov 2025",
    decimals: 18,
    underlyingSymbol: "vkHYPE",
    penpie: {
      proxy: "0xDAe38aE946F95206d9b687d7d53b2856379A21c0",
      receiptToken: "0x739523630dcd6e62e21b4e5a0f66afeaed810256",
      startBlock: 11129989,
    },
    equilibria: {
      proxy: "0x18C61629E6CBAdB85c29ba7993f251b3EbE2B356",
      rewardPool: "0xfc9036Ec4bEfBbA1f839Db5F6C9439751FAB97E0",
      startBlock: 11440479,
    },
    minApiTimestamp: 1756033200n,
  },
};
