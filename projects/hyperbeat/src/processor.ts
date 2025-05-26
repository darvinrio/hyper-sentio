import { EthChainId, EthContext, GlobalProcessor } from "@sentio/sdk/eth";
import { Vaults } from "./config.js";
import {
  FeedAggregatorProcessorTemplate,
  getFeedAggregatorContractOnContext,
} from "./types/eth/feedaggregator.js";
import { TokenizedAccountProcessorTemplate } from "./types/eth/tokenizedaccount.js";
import { LogLevel } from "@sentio/sdk";

const midasTemplate = new FeedAggregatorProcessorTemplate()
  .onEventAnswerUpdated((event, ctx) => {
    const { data, roundId, timestamp } = event.args;
    midasApr(ctx, "test", "0x00", ctx.address, "AnswerUpdated");
  })
  .onTimeInterval(
    async (_, ctx) => {
      midasApr(ctx, "test", "0x00", ctx.address, "TimeInterval");
    },
    4 * 60,
    4 * 60,
  );

// const upshiftTemplate = new TokenizedAccountProcessorTemplate()
//   .on((event) => {
//     const { data, roundId, timestamp } = event.args;
//   })
//   .onTimeInterval(async (_, ctx) => {}, 4 * 60, 4 * 60);

let flag = 1; // Set to 1 to enable processing, 0 to disable
const startBlock = 3270686; // Replace with the actual start block number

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

      // if (vaultType === "Upshift") {
      //   FeedAggregatorProcessor.bind(
      //     {
      //       address: oracleAddress,
      //       startBlock: startBlock, // Start processing from the current block
      //     },
      //     ctx,
      //   );
      // }
    }
  },
  24 * 60,
  24 * 60,
);

async function midasApr(
  ctx: EthContext,
  vaultName: string,
  vaultAddress: string,
  oracleAddress: string,
  eventName: string,
) {
  const oracle = getFeedAggregatorContractOnContext(ctx, oracleAddress);
  const latestRoundData = await oracle.latestRoundData();
  const { roundId, answer, startedAt, updatedAt, answeredInRound } =
    latestRoundData;
  const preveiousRoundData = await oracle.getRoundData(roundId - 1n);
  const { answer: previousAnswer, updatedAt: previousUpdatedAt } =
    preveiousRoundData;
  const apr =
    ((Number(answer) - Number(previousAnswer)) / Number(previousAnswer)) * 100;
  const duration = Number(updatedAt) - Number(previousUpdatedAt);
  const annualizedApr = (apr / duration) * 365 * 24 * 60 * 60; // Convert to annualized APR

  ctx.eventLogger.emit("midasAprDebug", {
    vaultName,
    vaultAddress,
    oracleAddress,
    eventName,
    roundId: roundId.toString(),
    answer: Number(answer),
    previousAnswer: Number(previousAnswer),
    startedAt: Number(startedAt),
    updatedAt: Number(updatedAt),
    answeredInRound: answeredInRound.toString(),
    apr: annualizedApr,
    severity: LogLevel.DEBUG,
  });

  ctx.eventLogger.emit("yieldAPR", {
    vaultName,
    vaultAddress,
    oracleAddress,
    eventName,
    lastUpdatedAt: Number(updatedAt),
    apr: annualizedApr,
  });
}
