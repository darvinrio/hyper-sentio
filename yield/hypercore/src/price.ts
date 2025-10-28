import { EthChainId, EthContext } from "@sentio/sdk/eth";
import { GECKP_ID_MAP } from "./constants/coingeckoMap.js";
import { getPriceBySymbol, getPriceByType } from "@sentio/sdk/utils";

export async function getPrice(
  ctx: EthContext,
  name: string,
  date: Date,
): Promise<number> {
  const config = GECKP_ID_MAP[name];
  if (!config) {
    // throw new Error(`No CoinGecko config found for ${name}`);
    ctx.eventLogger.emit("price_error", {
      message: `No CoinGecko config found for ${name}`,
      name: name,
      config: JSON.stringify(config),
    });
    return 0;
  }
  if (config.address?.chain) {
    const price = await getPriceByType(
      config.address.chain as EthChainId,
      config.address.address,
      date,
    );
    if (price) {
      return price;
    }
    ctx.eventLogger.emit("price_error", {
      message: `No price found for ${name}`,
      name: name,
      config: JSON.stringify(config),
    });
  }
  if (config.symbol) {
    const price = await getPriceBySymbol(config.symbol, date);
    if (price) {
      return price;
    }
    ctx.eventLogger.emit("price_error", {
      message: `No price found for ${name}`,
      name: name,
      config: JSON.stringify(config),
    });
  }
  return 0;
}
