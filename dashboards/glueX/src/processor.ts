import { EthChainId, EthContext } from "@sentio/sdk/eth";
import {
  GLUEX_HYPEREVM,
  GLUEX_HYPEREVM_PID,
  START_BLOCK,
} from "./constants.js";
import { GlueXRouterProcessor, RoutedEvent } from "./types/eth/gluexrouter.js";
import { Counter } from "@sentio/sdk";
import { getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";

const hwHLPGlueXFilter =
  GlueXRouterProcessor.filters.Routed(GLUEX_HYPEREVM_PID);

const inputVol = Counter.register("input_vol");
const hwHLPVol = Counter.register("hwhlp_vol");
const hwhlpFee = Counter.register("hwhlp_fee");

GlueXRouterProcessor.bind({
  address: GLUEX_HYPEREVM,
  network: EthChainId.HYPER_EVM,
  startBlock: START_BLOCK,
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

  ctx.eventLogger.emit("raw_gluex_routed", {
    distinctId: userAddress,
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
  });

  const inputERC20 = getERC20ContractOnContext(ctx, inputToken);
  const [inputDecimals, inputSymbol] = await Promise.all([
    inputERC20.decimals(),
    inputERC20.symbol(),
  ]);

  hwHLPVol.add(ctx, finalOutputAmount.scaleDown(6).toNumber(), {
    token: inputToken,
    symbol: inputSymbol,
  });
  hwhlpFee.add(ctx, partnerShare.scaleDown(6).toNumber(), {
    token: inputToken,
    symbol: inputSymbol,
  });
  inputVol.add(ctx, partnerShare.scaleDown(inputDecimals).toNumber(), {
    token: inputToken,
    symbol: inputSymbol,
  });
}
