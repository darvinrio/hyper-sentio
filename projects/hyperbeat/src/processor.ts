import { EthChainId, EthContext, GlobalProcessor } from "@sentio/sdk/eth";
import { Vaults } from "./config.js";
import {
  FeedAggregatorProcessorTemplate,
  getFeedAggregatorContractOnContext,
} from "./types/eth/feedaggregator.js";
import {
  getTokenizedAccountContractOnContext,
  TokenizedAccountProcessorTemplate,
} from "./types/eth/tokenizedaccount.js";
import { LogLevel } from "@sentio/sdk";

const midasTemplate = new FeedAggregatorProcessorTemplate()
  .onEventAnswerUpdated(async (event, ctx) => {
    const { data, roundId, timestamp } = event.args;
    ctx.eventLogger.emit("midasAprDebug", {
      vaultName: "test",
      vaultAddress: "0x00",
      oracleAddress: ctx.address,
      eventName: "AnswerUpdated",
      roundId: roundId,
      answer: data.scaleDown(8),
      startedAt: timestamp,
      updatedAt: timestamp,
      answeredInRound: roundId,
    })
  })
  // .onTimeInterval(
  //   async (_, ctx) => {
  //     await midasApr(ctx, "test", "0x00", ctx.address, "TimeInterval");
  //   },
  //   24 * 60,
  //   24 * 60,
  // );

const upshiftTemplate = new TokenizedAccountProcessorTemplate()
  .onEventDeposit(async (event, ctx) => {
    const { assets, owner, sender, shares } = event.args;
    ctx.eventLogger.emit("upshiftAprDebug", {
      vaultName: "test",
      vaultAddress: ctx.address,
      eventName: "Deposit",
      assets: assets.scaleDown(18),
      owner: owner,
      sender: sender,
      shares: shares.scaleDown(18),
    })
  })
  .onEventWithdrawalRequested(async (event, ctx) => {
    const { assets, ownerAddr, receiverAddr, shares } = event.args;
    ctx.eventLogger.emit("upshiftAprDebug", {
      vaultName: "test",
      vaultAddress: ctx.address,
      eventName: "WithdrawalRequested",
      assets: assets.scaleDown(18),
      ownerAddr,
      receiverAddr,
      shares: shares.scaleDown(18),
    })
  })
  // .onEventFeesCollected(async (event, ctx) => {
  //   await upShiftApr(ctx, "test", ctx.address, "FeesCollected");
  // })
  // .onTrace("0x1f4f519c", async (trace, ctx) => {
  //   await upShiftApr(ctx, "test", ctx.address, "updateTotalAssets");
  // })
  // .onTimeInterval(
  //   async (_, ctx) => {
  //     await upShiftApr(ctx, "test", ctx.address, "FeesCollected");
  //   },
  //   24 * 60,
  //   24 * 60,
  // );

let flag = 1; // Set to 1 to enable processing, 0 to disable
const startBlock = 2027830; // Replace with the actual start block number

GlobalProcessor.bind({
  network: EthChainId.HYPER_EVM,
  startBlock: startBlock, // Start processing from the current block
}).onTimeInterval(
  async (_, ctx) => {
    // run processor loading once
    if (flag === 0) {
      return;
    }
    for (const [vaultName, config] of Object.entries(Vaults)) {
      const { tokenAddress, vaultType, oracleAddress } = config;

      if (vaultType === "Midas") {
        midasTemplate.bind(
          {
            address: oracleAddress,
            startBlock: startBlock, // Start processing from the current block
          },
          ctx,
        );
      }

      if (vaultType === "UpShift") {
        upshiftTemplate.bind(
          {
            address: oracleAddress,
            startBlock: startBlock, // Start processing from the current block
          },
          ctx,
        );
      }
    }
    flag = 0; // Set to 0 to disable further processing
  },
  24 * 60,
  24 * 60,
);

// async function midasApr(
//   ctx: EthContext,
//   vaultName: string,
//   vaultAddress: string,
//   oracleAddress: string,
//   eventName: string,
// ) {
//   const oracle = getFeedAggregatorContractOnContext(ctx, oracleAddress);
//   const latestRoundData = await oracle.latestRoundData();
//   const { roundId, answer, startedAt, updatedAt, answeredInRound } =
//     latestRoundData;
//   const preveiousRoundData = await oracle.getRoundData(roundId - 1n);
//   const { answer: previousAnswer, updatedAt: previousUpdatedAt } =
//     preveiousRoundData;
//   const apr =
//     ((Number(answer) - Number(previousAnswer)) / Number(previousAnswer)) * 100;
//   const duration = Number(updatedAt) - Number(previousUpdatedAt);
//   const annualizedApr = (apr / duration) * 365 * 24 * 60 * 60; // Convert to annualized APR

//   ctx.eventLogger.emit("midasAprDebug", {
//     vaultName,
//     vaultAddress,
//     oracleAddress,
//     eventName,
//     roundId: roundId.toString(),
//     answer: Number(answer),
//     previousAnswer: Number(previousAnswer),
//     startedAt: Number(startedAt),
//     updatedAt: Number(updatedAt),
//     answeredInRound: answeredInRound.toString(),
//     apr: annualizedApr,
//     severity: LogLevel.DEBUG,
//   });

//   ctx.eventLogger.emit("yieldAPR", {
//     vaultType: "Midas",
//     vaultName,
//     vaultAddress,
//     oracleAddress,
//     eventName,
//     lastUpdatedAt: Number(updatedAt),
//     lastApr: annualizedApr,
//     lastRate: answer.scaleDown(8),
//   });
// }

// async function upShiftApr(
//   ctx: EthContext,
//   vaultName: string,
//   vaultAddress: string,
//   eventName: string,
// ) {
//   const tokenizedaccount = getTokenizedAccountContractOnContext(
//     ctx,
//     vaultAddress,
//   );
//   const rate = await tokenizedaccount.convertToAssets('1000000000000000000'); // Convert 1 token to assets
//   // Implement the logic for calculating APR for Upshift vaults
//   // This is a placeholder function; you need to replace it with actual logic
//   const apr = 0; // Replace with actual APR calculation logic
//   // const rate =0 ; // Replace with actual rate calculation logic

//   ctx.eventLogger.emit("upshiftAprDebug", {
//     vaultName,
//     vaultAddress,
//     eventName,
//     apr,
//     rate,
//     severity: LogLevel.DEBUG,
//   });

//   ctx.eventLogger.emit("yieldAPR", {
//     vaultType: "UpShift",
//     vaultName,
//     vaultAddress,
//     eventName,
//     lastUpdatedAt: Date.now(),
//     lastApr: apr,
//     lastRate: rate.scaleDown(18),
//   });
// }
