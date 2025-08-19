import { EthChainId } from "@sentio/sdk/eth";
import { PendleConfig } from "./types.js";

export type Id = "pendle_hwhlp_20260925_1" | "pendle_hwhlp_20261218_999" | "pendle_hwhype_20261218_999";

export const pendleConfigs: Record<Id, PendleConfig> = {
  pendle_hwhlp_20260925_1: {
    network: EthChainId.ETHEREUM,
    SY: "0x86F6817C22a14393550B135710eA58F311E457Ed",
    PT: "0x904673592a3FEbB74a30a73161e8C05A200C8961",
    LP: "0x71d4a6bAc0FE7210309b6A3807cf2BaD13d7C1E1",
    YT: "0x2974797BdD13d94F5B68D44b2b1267cb79795188",
    UNDERLYING: "0x9FD7466f987Fd4C45a5BBDe22ED8aba5BC8D72d1",
    startBlock: 22979965,
    expiry: 1758758400000,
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
  pendle_hwhlp_20261218_999: {
    network: EthChainId.HYPER_EVM,
    SY: "0xc3bc221de037908Fd24c79602b731df848b12157",
    PT: "0xfdF1704a7D60Ab07D9889f33951633e7a80E34a3",
    LP: "0x905A911E627EcCc7A0Ee3A30bb4f7e98501A1fB1",
    YT: "0xC7A567cB16D863B069212cA8Df1797b6aF7b2342",
    UNDERLYING: "0x9FD7466f987Fd4C45a5BBDe22ED8aba5BC8D72d1",
    startBlock: 10380094,
    expiry: 1766016000000,
    symbol: "hwHLP 18 Dec 2026",
    decimals: 6,
    underlyingSymbol: "hwHLP",
    // penpie: {
    //   proxy: "0x6E799758CEE75DAe3d84e09D40dc416eCf713652",
    //   receiptToken: "0xd01FaAc3860BFa003Cd42bcABC080B531547DA7a",
    //   startBlock: 22979965,
    // },
    equilibria: {
      proxy: "0x18C61629E6CBAdB85c29ba7993f251b3EbE2B356",
      rewardPool: "0xeB82e09470809a6C5a7fa346933E9190651B8929",
      startBlock: 10733917,
    },
    minApiTimestamp: 1754400000n,
  },
  pendle_hwhype_20261218_999: {
    network: EthChainId.HYPER_EVM,
    SY: "0x66616297801127ea586A7A87ce9715d374C57f7e",
    PT: "0x02695F8b3fD88CA71a45400efE47Bb8809Ac888A",
    LP: "0xa4517e4B96d0923122B407A6F0B3f58D5EF87A61",
    YT: "0x7B01D7d2c151088B038B7037Df5f5516fD4B698d",
    UNDERLYING: "0x4DE03cA1F02591B717495cfA19913aD56a2f5858",
    startBlock: 11469088,
    expiry: 1766016000000,
    symbol: "hwHYPE 18 Dec 2026",
    decimals: 18,
    underlyingSymbol: "hwHYPE",
    // penpie: {
    //   proxy: "0x6E799758CEE75DAe3d84e09D40dc416eCf713652",
    //   receiptToken: "0xd01FaAc3860BFa003Cd42bcABC080B531547DA7a",
    //   startBlock: 22979965,
    // },
    // equilibria: {
    //   proxy: "0x18C61629E6CBAdB85c29ba7993f251b3EbE2B356",
    //   rewardPool: "0xeB82e09470809a6C5a7fa346933E9190651B8929",
    //   startBlock: 10733917,
    // },
    minApiTimestamp: 1754400000n,
  },
};
