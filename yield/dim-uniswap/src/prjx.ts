import { EthContext } from "@sentio/sdk/eth";
import { getPrjxNFTManagerContractOnContext } from "./types/eth/prjxnftmanager.js";
import { deploymentID } from "./deployment.js";
import { configs } from "./config.js";

const config = configs[deploymentID];
const whitelistedAddresses = config.whitelistedAddresses || [];

export async function isPrjxNFT(ctx: EthContext, tokenId: bigint) {
  const nftManager = getPrjxNFTManagerContractOnContext(ctx, config.nftManager);
  try {
    const [tokenInfo, owner] = await Promise.all([
      nftManager.positions(tokenId),
      nftManager.ownerOf(tokenId),
    ]);
    return (
      tokenInfo.token0 === config.token0.address &&
      tokenInfo.token1 === config.token1.address &&
      tokenInfo.fee === BigInt(config.kittenFee) &&
      whitelistedAddresses.includes(owner)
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
