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

const InputVol = Counter.register("input_vol");
const Vol = Counter.register("vol");
const Fee = Counter.register("fee");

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
  const outputERC20 = getERC20ContractOnContext(ctx, outputToken);
  const [inputDecimals, inputSymbol, outputDecimals, outputSymbol] =
    await Promise.all([
      inputERC20.decimals(),
      inputERC20.symbol(),
      outputERC20.decimals(),
      outputERC20.symbol(),
    ]);

  Vol.add(ctx, finalOutputAmount.scaleDown(outputDecimals).toNumber(), {
    inputToken: inputToken,
    inputSymbol: inputSymbol,
    outputToken: outputToken,
    outputSymbol: outputSymbol,
  });
  Fee.add(ctx, partnerShare.scaleDown(outputDecimals).toNumber(), {
    inputToken: inputToken,
    inputSymbol: inputSymbol,
    outputToken: outputToken,
    outputSymbol: outputSymbol,
  });
  InputVol.add(ctx, partnerShare.scaleDown(inputDecimals).toNumber(), {
    inputToken: inputToken,
    inputSymbol: inputSymbol,
    outputToken: outputToken,
    outputSymbol: outputSymbol,
  });
}
