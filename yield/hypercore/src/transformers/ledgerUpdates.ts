import { EthContext } from "@sentio/sdk/eth";
import { Tx, TxHelper } from "../coreTypes/userledgerUpdates.js";
import { configs } from "../config.js";
import { deploymentID } from "../deployment.js";
import { COIN_ID_MAP } from "../constants/coinId.js";
import { updateState } from "./state.js";
import { StateUpdate } from "../coreTypes/state.js";
import { userStakeStateUpdate } from "./staking.js";
import { LogLevel } from "@sentio/sdk";

const config = configs[deploymentID];
const vaultType = "Hypercore";

const address = config.address;

export async function userLedgerStateUpdate(ctx: EthContext, tx: Tx) {
  const time = tx.time;
  const type = tx.delta.type;

  const stateUpdates: StateUpdate[] = [];

  switch (type) {
    case "deposit":
      stateUpdates.push({
        time: BigInt(time),
        token: "USDC",
        isPerp: true,
        delta: tx.delta.usdc,
      });
      break;

    case "withdraw":
      stateUpdates.push({
        time: BigInt(time),
        token: "USDC",
        isPerp: true,
        delta: -tx.delta.usdc,
      });
      if (tx.delta.fee) {
        stateUpdates.push({
          time: BigInt(time),
          token: "USDC",
          isPerp: true,
          delta: -tx.delta.fee,
        });
      }
      break;

    case "vaultDeposit":
      stateUpdates.push({
        time: BigInt(time),
        token: "USDC",
        vault: tx.delta.vault,
        isPerp: false,
        delta: tx.delta.usdc,
      });
      break;

    case "vaultWithdraw":
      stateUpdates.push({
        time: BigInt(time),
        token: "USDC",
        vault: tx.delta.vault,
        isPerp: false,
        delta: -tx.delta.netWithdrawnUsd,
      });
      break;

    case "internalTransfer":
      if (tx.delta.user.toLowerCase() === address.toLowerCase()) {
        stateUpdates.push({
          time: BigInt(time),
          token: "USDC",
          isPerp: true,
          delta: -tx.delta.usdc,
        });
        // only charge fee to sender
        if (tx.delta.fee) {
          stateUpdates.push({
            time: BigInt(time),
            token: "USDC",
            isPerp: false,
            delta: -tx.delta.fee,
          });
        }
      }
      if (tx.delta.destination.toLowerCase() === address.toLowerCase()) {
        stateUpdates.push({
          time: BigInt(time),
          token: "USDC",
          isPerp: true,
          delta: tx.delta.usdc,
        });
      }
      break;

    case "accountClassTransfer":
      if (tx.delta.toPerp) {
        // transfer into perp
        stateUpdates.push({
          time: BigInt(time),
          token: "USDC",
          isPerp: true,
          delta: tx.delta.usdc,
        });
        // transfer out of spot
        stateUpdates.push({
          time: BigInt(time),
          token: "USDC",
          isPerp: false,
          delta: -tx.delta.usdc,
        });
      }
      if (!tx.delta.toPerp) {
        // transfer out of perp
        stateUpdates.push({
          time: BigInt(time),
          token: "USDC",
          isPerp: true,
          delta: -tx.delta.usdc,
        });
        // transfer into spot
        stateUpdates.push({
          time: BigInt(time),
          token: "USDC",
          isPerp: false,
          delta: tx.delta.usdc,
        });
      }
      break;

    case "send":
    // same as spotTransfer
    case "spotTransfer":
      const token = tx.delta.token;
      const tokenStd = token in COIN_ID_MAP ? COIN_ID_MAP[token] : token;
      // transfer out
      if (tx.delta.user.toLowerCase() === address.toLowerCase()) {
        stateUpdates.push({
          time: BigInt(time),
          token: tokenStd,
          isPerp: false,
          delta: -tx.delta.amount,
        });
        // fee only charged to sender
        if (tx.delta.feeToken) {
          const feeToken = tx.delta.feeToken;
          const feeTokenStd =
            feeToken in COIN_ID_MAP ? COIN_ID_MAP[feeToken] : feeToken;
          stateUpdates.push({
            time: BigInt(time),
            token: feeTokenStd,
            isPerp: false,
            delta: -tx.delta.fee,
          });
        }
        if (tx.delta.nativeTokenFee) {
          const nativeToken = "HYPE";
          stateUpdates.push({
            time: BigInt(time),
            token: nativeToken,
            isPerp: false,
            delta: -tx.delta.nativeTokenFee,
          });
        }
      }
      // transfer in
      if (tx.delta.destination.toLowerCase() === address.toLowerCase()) {
        stateUpdates.push({
          time: BigInt(time),
          token: tokenStd,
          isPerp: false,
          delta: tx.delta.amount,
        });
      }
      break;

    case "cStakingTransfer":
      const stakeToken = tx.delta.token;
      const stakeTokenStd =
        stakeToken in COIN_ID_MAP ? COIN_ID_MAP[stakeToken] : stakeToken;
      if (tx.delta.isDeposit) {
        // staking (deposit)
        stateUpdates.push({
          time: BigInt(time),
          token: stakeTokenStd,
          isPerp: false,
          delta: -tx.delta.amount,
        });
      }
      if (!tx.delta.isDeposit) {
        // unstaking (withdrawal)
        stateUpdates.push({
          time: BigInt(time),
          token: stakeTokenStd,
          isPerp: false,
          delta: tx.delta.amount,
        });
      }
      await userStakeStateUpdate(ctx, tx);
      break;

    case "accountActivationGas":
      const gasToken = tx.delta.token;
      const gasTokenStd =
        gasToken in COIN_ID_MAP ? COIN_ID_MAP[gasToken] : gasToken;
      stateUpdates.push({
        time: BigInt(time),
        token: gasTokenStd,
        isPerp: false,
        delta: -tx.delta.amount,
      });
      break;

    default:
      console.warn(`Unknown ledger update type: ${type}`);
      ctx.eventLogger.emit("loader_warning", {
        loader: "userLedgerStateUpdate",
        message: `Unknown ledger update type: ${type}`,
        severity: LogLevel.WARNING,
      });
  }

  for (const update of stateUpdates) {
    await updateState(ctx, update, new TxHelper(tx).name);
  }
}
