import { EthChainId } from "@sentio/sdk/eth";
import { TimeswapConfig, Id } from "./types.js";
import { BigDecimal } from "@sentio/sdk";
import { Token } from "@uniswap/sdk-core";

export const configs: Record<Id, TimeswapConfig> = {
  timeswap_hwhlp_usdt0_999: {
    network: EthChainId.HYPER_EVM,
    startBlock: 7487876,
    v2TimeswapTokenAddress: "0x4aA2Bc42FcAC903E5732dFd419EEB09d97Ae287c",
    v2TimeswapLiquidityTokenAddress:
      "0xF2A0624Dc666A097d338b7b0eF8Fe49c81020E09",
    v2TimeswapLPTokenAddress: "0x136397158Ce3ee0e4e530372ec1f3181708e3DBB",
    optionPairAddress: "0x2e758B0770DBFE99a168286D7B662E0850701b21",
    poolPairAddress: "0xb490082C5bD1F60a1F7aAE888db338cB75eb031a",
    strike: {
      rate: 306254130228844617117037146688591390310n,
      zeroToOne: 900000n,
      oneToZero: 1111111n,
    },
    maturity: 1756382400n,
    token0: {
      token: new Token(
        999,
        "0x9FD7466f987Fd4C45a5BBDe22ED8aba5BC8D72d1",
        6,
        "hwHLP",
      ),
      points: [
        {
          campaignId: "invariant",
          pointId: "invariant",
          startTimestamp: BigInt(0) * 1000n, // from beginning
          endTimestamp: BigInt(3749148200) * 1000n, // LARGE value
          baseRatePerHour: 1,
          multiplier: 1,
        },
        {
          campaignId: "base_campaign",
          pointId: "wave",
          startTimestamp: BigInt(0) * 1000n, // / 2025-03-18T00:00:00 IST
          endTimestamp: BigInt(3749148200) * 1000n, // LARGE value
          baseRatePerHour: BigDecimal(1).div(BigDecimal(24)),
          multiplier: 1,
        },
        {
          campaignId: "lp_campaign",
          pointId: "wave",
          startTimestamp: BigInt(0) * 1000n, // / 2025-03-18T00:00:00 IST
          endTimestamp: BigInt(3749148200) * 1000n, // LARGE value
          baseRatePerHour: BigDecimal(1).div(BigDecimal(24)),
          multiplier: 1,
        },
      ],
    },
    token1: {
      token: new Token(
        999,
        "0xB8CE59FC3717ada4C02eaDF9682A9e934F625ebb",
        6,
        "USDT0",
      ),
      points: [
        {
          campaignId: "base_campaign",
          pointId: "wave",
          startTimestamp: BigInt(0) * 1000n, // / 2025-03-18T00:00:00 IST
          endTimestamp: BigInt(3749148200) * 1000n, // LARGE value
          baseRatePerHour: BigDecimal(1).div(BigDecimal(24)),
          multiplier: 1,
        },
        {
          campaignId: "lp_campaign",
          pointId: "wave",
          startTimestamp: BigInt(0) * 1000n, // / 2025-03-18T00:00:00 IST
          endTimestamp: BigInt(3749148200) * 1000n, // LARGE value
          baseRatePerHour: BigDecimal(1).div(BigDecimal(24)),
          multiplier: 1,
        },
      ],
    },
  },
};

export const timeswapAddresses = {
  TimeswapV2OptionFactory: "0x17385e95cb74A20150E4fA092Aa72D57330896C4",
  TimeswapV2PoolFactory: "0x97509c65Ff29C268F0D283A41201Be6b4090354c",
  TimeswapV2Token: "0x4aA2Bc42FcAC903E5732dFd419EEB09d97Ae287c",
  TimeswapV2TokenForLiquidity: "0x136397158Ce3ee0e4e530372ec1f3181708e3DBB",
  TimeswapV2LiquidityToken: "0xF2A0624Dc666A097d338b7b0eF8Fe49c81020E09",
  TimeswapV2Periphery: "0x7C9CaD95558B69234cE339704De4adEB5a5516a2",
  TimeswapV2PeripheryNoDexAddLiquidityGivenPrincipal:
    "0xA12e6D22599bF23277164301298EF3bfB5227c2A",
  TimeswapV2PeripheryNoDexLendGivenPrincipal:
    "0x156D78c88d77E23984f3f2AdD71ac63e36Fb55b3",
  TimeswapV2PeripheryNoDexBorrowGivenPrincipal:
    "0xc0516ddf06fBdeDECeF43Bf469DA8D3b79Fa55c1",
  TimeswapV2PeripheryNoDexBorrowGivenPosition:
    "0xd7C500544DA34DEAFF1F5f5855094383254ff048",
  TimeswapV2PeripheryNoDexCloseLendGivenPosition:
    "0xDBc9DF70705eDad1A606067447f039aFe3e747c5",
  TimeswapV2PeripheryNoDexCloseLendGivenPositionForLiquidity:
    "0xceD5c0e1171B4797a21613329fc692a1Ad6728E4",
  TimeswapV2PeripheryNoDexCloseBorrowGivenPosition:
    "0x9CEC93055811a56A83B722eaFbD30D7e84881e10",
  TimeswapV2PeripheryNoDexCloseBorrowGivenPositionForLiquidity:
    "0x18c6895b0f083279f42131aa4734E061A565a419",
  TimeswapV2PeripheryNoDexCollect: "0x0350c25e47f70d2E8fA5cf04528E2f0b4736EaF2",
  TimeswapV2PeripheryNoDexWithdraw:
    "0x04f25B0Ab6509d4B35113e6ea9a71761a35c26DF",
  TimeswapV2PeripheryNoDexWithdrawForLiquidity:
    "0x16E6e30F24ABaDEf6fDB822ee15897E018E95189",
  TimeswapV2PeripheryNoDexRemoveLiquidityGivenPosition:
    "0x50bC65c41F46Af056421F8985578bFE8213b8E14",
  // Lens
  TimeswapV2PeripheryNoDexQuoterAddLiquidityGivenPrincipal:
    "0xfdfED721F1EE2A3934d7762895B7B768663B343D",
  TimeswapV2PeripheryNoDexQuoterLendGivenPrincipal:
    "0xF37bca1a0A92329D89B0ED7e837A134d5Bc9BC31",
  TimeswapV2PeripheryNoDexQuoterBorrowGivenPrincipal:
    "0x488821EBE99A3A1b40B47b055f6a9D09a6330fEb",
  TimeswapV2PeripheryNoDexQuoterBorrowGivenPosition:
    "0x457172296e844564B24dE9797E858d9F699Ab999",
  TimeswapV2PeripheryNoDexQuoterCloseLendGivenPosition:
    "0x652cEc73952f8818623e323301813DBd4E120E82",
  TimeswapV2PeripheryNoDexQuoterCloseLendGivenPositionForLiquidity:
    "0xbef50fB476eF3fD6384Bb968CE9F89797c9ffC78",
  TimeswapV2PeripheryNoDexQuoterCloseBorrowGivenPosition:
    "0x3c9c2f5C96457F0bcaD8f2b6eE864c984546b507",
  TimeswapV2PeripheryNoDexQuoterCloseBorrowGivenPositionForLiquidity:
    "0x9687c805F0E0845E1B13e1E830b0eF5ca5CdB987",
  TimeswapV2PeripheryNoDexQuoterWithdraw:
    "0x5Ab1a8F2C92Cce401D0AF03BeeD02c3F7c867D6f",
  TimeswapV2PeripheryNoDexQuoterWithdrawForLiquidity:
    "0x779cfB446925565626f807262b7f3934Aae130Fd",
  TimeswapV2PeripheryNoDexQuoterCollect:
    "0x5c997EeD2b6Ec062de7213BEB4282AD2E5963b7C",
  TimeswapV2PeripheryNoDexQuoterRemoveLiquidityGivenPosition:
    "0x3eCaedfD4c2215C43F983651D8F33C21c65bAb0f",
};
