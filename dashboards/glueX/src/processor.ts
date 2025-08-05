import { EthChainId, EthContext } from "@sentio/sdk/eth";
import {
  GLUEX_HYPEREVM,
  GLUEX_HYPEREVM_PID,
  START_BLOCK,
} from "./constants.js";
import { GlueXRouterProcessor, RoutedEvent } from "./types/eth/gluexrouter.js";
import { Counter } from "@sentio/sdk";
import { getERC20ContractOnContext } from "@sentio/sdk/eth/builtin/erc20";
import { getUsdExchangeRate } from "@swell-network/swentio-utils/dist/prices/price.js";

const hwHLPGlueXFilter =
  GlueXRouterProcessor.filters.Routed(GLUEX_HYPEREVM_PID);

const InputVol = Counter.register("input_vol");
const Vol = Counter.register("vol");
const Fee = Counter.register("fee");
const UsdVol = Counter.register("usd_vol");
const UsdFee = Counter.register("usd_fee");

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
  const [
    inputDecimals,
    inputSymbol,
    outputDecimals,
    outputSymbol,
    outputPrice,
  ] = await Promise.all([
    inputERC20.decimals().catch(() => 18),
    inputERC20
      .symbol()
      .catch(() =>
        inputToken === "0x2222222222222222222222222222222222222222"
          ? "HYPE"
          : "unknown",
      ),
    outputERC20.decimals().catch(() => 18),
    outputERC20.symbol().catch(() => "unknown"),
    getUsdExchangeRate(ctx, outputToken),
  ]);

  const idJson = {
    inputToken: inputToken,
    inputSymbol: inputSymbol,
    outputToken: outputToken,
    outputSymbol: outputSymbol,
  };

  const vol = finalOutputAmount.scaleDown(outputDecimals);
  const fee = partnerShare.scaleDown(outputDecimals);
  const inputVol = inputAmount.scaleDown(inputDecimals);
  const usdVol = vol.times(outputPrice);
  const usdFee = fee.times(outputPrice);

  Vol.add(ctx, vol, {
    ...idJson,
  });
  Fee.add(ctx, fee, {
    ...idJson,
  });
  InputVol.add(ctx, inputVol, {
    ...idJson,
  });
  UsdVol.add(ctx, usdVol, {
    ...idJson,
  });
  UsdFee.add(ctx, usdFee, {
    ...idJson,
  });

  ctx.eventLogger.emit("gluex_routed", {
    vol,
    fee,
    inputVol,
    usdVol,
    usdFee,
    inputToken,
    inputSymbol,
    outputToken,
    outputSymbol,
    outputPrice,
  });
}
