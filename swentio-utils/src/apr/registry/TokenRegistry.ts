import { EthContext } from "@sentio/sdk/eth";
import { FallthroughError } from "../../shared/error.js";
import { BalancerTokenStrategy } from "../strategies/balancer.js";
import { SUSDEStrategy } from "../strategies/ethena.js";
import { SWETHStrategy } from "../strategies/swell.js";
import { ZEROAprStrategy } from "../strategies/zero.js";
import { TokenAPRStrategy } from "../types.js";
import { HWHLPStrategy } from "../strategies/hyperwave.js";
import { M0Strategy } from "../strategies/m0.js";
import { FraxLendStrategy } from "../strategies/fraxlend.js";
import { PtPendleAprStrategy } from "../strategies/ptPendle.js";
import { FixedAPRStrategy } from "../strategies/fixed.js";
import { FeedAggregationStrategy } from "../strategies/feed.js";
import { StHypeStrategy } from "../strategies/sthype.js";
import { UpshiftRedeemStrategy } from "../strategies/upshift.js";
import { KHypeStrategy } from "../strategies/khype.js";
import { ValantisStrategy } from "../strategies/valantis.js";
import { BeHypeStrategy } from "../strategies/behype.js";
import { HyperpieStrategy } from "../strategies/hyperpie.js";
import { ERC4626Strategy } from "../strategies/erc4626.js";

export class TokenRegistry {
  private strategies: TokenAPRStrategy[] = [
    new SWETHStrategy(),
    new BalancerTokenStrategy(),
    new PtPendleAprStrategy(),
    new SUSDEStrategy(),
    new ZEROAprStrategy(),
    new FeedAggregationStrategy(),
    new StHypeStrategy(),
    new HWHLPStrategy(),
    new KHypeStrategy(),
    new BeHypeStrategy(),
    new ValantisStrategy(),
    new HyperpieStrategy(),
    new ERC4626Strategy(),
    // new M0Strategy(),
    new UpshiftRedeemStrategy(),
    new FraxLendStrategy(),
    new FixedAPRStrategy(),
  ];

  getStrategy(ctx: EthContext, token: string): TokenAPRStrategy {
    const strategy = this.strategies.find((s) => s.canHandle(token));
    if (!strategy) {
      throw new FallthroughError(
        ctx,
        `Unsupported token: ${token}`,
        "TokenRegistry",
      );
    }
    return strategy;
  }
}
