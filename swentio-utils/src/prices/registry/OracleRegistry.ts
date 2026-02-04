import { BalancerRateOracleStrategy } from "../strategies/balancer.js";
import { BeHypeRateStrategy } from "../strategies/behype.js";
import { ChainlinkOracleStrategy } from "../strategies/chainlink.js";
import { CoingeckoStrategy } from "../strategies/coingecko.js";
import { CurveOracleStrategy } from "../strategies/curve.js";
import { ERC4626OracleStrategy } from "../strategies/erc4626.js";
import { EtherFiOracleStrategy } from "../strategies/etherfi.js";
import { FeedAggregatorStrategy } from "../strategies/feed.js";
import { FixedRateOracleStrategy } from "../strategies/fixed.js";
import { HLStrategy } from "../strategies/hyperliquid.js";
import { HyperpieRateStrategy } from "../strategies/hyperpie.js";
import { KHypeRateStrategy } from "../strategies/khype.js";
import { LidoOracleStrategy } from "../strategies/lido.js";
import { M0Strategy } from "../strategies/m0.js";
import { PtPendleOracleStrategy } from "../strategies/ptPendle.js";
import { RedstoneOracleStrategy } from "../strategies/redstone.js";
import { StHypeRateStrategy } from "../strategies/sthype.js";
import { SwellEthOracleStrategy } from "../strategies/swell.js";
import { UniswapOracleStrategy } from "../strategies/uniswap.js";
import { UpshiftRedeemStrategy } from "../strategies/upshift.js";
import { ValantisOracleStrategy } from "../strategies/valantis.js";
import { TokenOracleStrategy } from "../types.js";

export class OracleRegistry {
  private strategies: TokenOracleStrategy[] = [
    new RedstoneOracleStrategy(),
    new ChainlinkOracleStrategy(),
    new ERC4626OracleStrategy(),
    new BalancerRateOracleStrategy(),
    new PtPendleOracleStrategy(),
    new SwellEthOracleStrategy(),
    new LidoOracleStrategy(),
    // new M0Strategy(),
    new HLStrategy(),
    new HyperpieRateStrategy(),
    new ValantisOracleStrategy(),
    new KHypeRateStrategy(),
    new BeHypeRateStrategy(),
    new StHypeRateStrategy(),
    new EtherFiOracleStrategy(),
    new UniswapOracleStrategy(),
    new CurveOracleStrategy(),
    new UpshiftRedeemStrategy(),
    new FeedAggregatorStrategy(),
    new FixedRateOracleStrategy(),
    // ... add more strategies as you factor them out
    new CoingeckoStrategy(),
  ];

  getStrategies(token: string): TokenOracleStrategy[] {
    return this.strategies.filter((s) => s.canHandle(token));
  }
}
