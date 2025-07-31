import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { GLUEX_HYPEREVM, GLUEX_HYPEREVM_PID } from "./constants.js";
import { GlueXRouterProcessor, RoutedEvent } from "./types/eth/gluexrouter.js";
import { Counter } from "@sentio/sdk";
import { token } from "@sentio/sdk/utils";

const hwHLPGlueXFilter =
  GlueXRouterProcessor.filters.Routed(GLUEX_HYPEREVM_PID);


const inputVol = Counter.register("input_vol")
const hwHLPVol = Counter.register("hwhlp_vol")
const hwhlpFee = Counter.register("hwhlp_fee")

GlueXRouterProcessor.bind({
  address: GLUEX_HYPEREVM,
  network: EthChainId.HYPER_EVM,
}).onEventRouted(handleRouted, hwHLPGlueXFilter);

async function handleRouted(event: RoutedEvent, ctx: EthContext) {
  const {
    uniquePID,
    userAddress,
    outputReceiver,
    inputToken,
    inputAmount,
    outputToken,
    finalOutputAmount,
    partnerFee,
    routingFee,
    partnerShare,
    protocolShare,
  } = event.args;

  ctx.eventLogger.emit('raw_gluex_routed', {
    distinctId: userAddress,
    ...event.args
  })

  const tokenInfo = await token.getERC20TokenInfo(ctx, inputToken)

  hwHLPVol.add(ctx, finalOutputAmount.scaleDown(6).toNumber(), {token: inputToken, symbol: tokenInfo.symbol})
  hwhlpFee.add(ctx, partnerShare.scaleDown(6).toNumber(), {token: inputToken, symbol: tokenInfo.symbol})
  inputVol.add(ctx, partnerShare.scaleDown(tokenInfo.decimal).toNumber(), {token: inputToken, symbol: tokenInfo.symbol})
}
