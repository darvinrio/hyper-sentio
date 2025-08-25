import { EthContext } from "@sentio/sdk/eth";
import { getPrjxNFTManagerContractOnContext } from "./types/eth/prjxnftmanager.js";
import { deploymentID } from "./deployment.js";
import { configs } from "./config.js";

const config = configs[deploymentID];

export async function isPrjxNFT(ctx: EthContext, tokenId: bigint) {
  const nftManager = getPrjxNFTManagerContractOnContext(ctx, config.nftManager);
  try {
    const tokenInfo = await nftManager.positions(tokenId);
    return (
      tokenInfo.token0 === config.token0.token.address &&
      tokenInfo.token1 === config.token1.token.address &&
      tokenInfo.fee === BigInt(config.fee.valueOf())
    );
  } catch (e) {
    // console.error(
    //   `positions(${tokenId}) call failed at txn ${ctx.transactionHash}:`,
    //   e?.message,
    // );
    ctx.eventLogger.emit("position_fail", {
      tokenId: tokenId,
      severity: 3,
      error: e?.message,
    });
    return false;
  }
}
