import { EthContext } from "@sentio/sdk/eth";
import { GECKP_ID_MAP } from "./constants/coingeckoMap.js";
import { getPriceBySymbol, getPriceClient } from "@sentio/sdk/utils";

const PriceClient = getPriceClient();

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
  if (config.coingeckoId) {
    await addCoin(config.coingeckoId);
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

async function addCoin(geckoId: string) {
  try {
    const response = await PriceClient.addCoinByGecko({
      body: {
        coingeckoId: geckoId,
      },
    });

    console.log("Coin added successfully:", response);
    return response;
  } catch (error) {
    console.error("Failed to add coin:", error);
    throw error;
  }
}

// Usage
await addCoin("ethereum");
