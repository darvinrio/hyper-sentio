/**
 * Example usage of the hypercore API loaders
 */

import { EthContext } from "@sentio/sdk/eth";
import { LogLevel } from "@sentio/sdk";
import {
  getUserFills,
  getUserFillsByTime,
  getUserFunding,
  getHistoricalOrders,
  getTwapHistory,
  getUserLedgerUpdates,
  getUserExplorer,
  getPortfolio,
  getPerpPortfolio,
  UserFill,
  UserFunding,
  HistoricalOrder,
  TWAP,
  Tx,
  UpdateLeverage,
  getDelegatorRewards,
  DelegatorRewards,
  PortfolioSnapshot,
  PerpPortfolioSnapshot,
} from "./index.js";

/**
 * Example function demonstrating how to load all data for a user
 */
async function loadUserData(ctx: EthContext, address: string) {
  console.log(`Loading data for user: ${address}`);

  try {
    // Load user fills
    console.log("\n--- Loading User Fills ---");
    const userFills: UserFill[] = await getUserFills(ctx, address, {
      aggregateByTime: true,
      timeout: 15000,
    });
    console.log(`Loaded ${userFills.length} user fills`);
    if (userFills.length > 0) {
      console.log("Sample fill:", {
        coin: userFills[0].coin,
        side: userFills[0].side,
        size: userFills[0].sz,
        price: userFills[0].px,
        fee: userFills[0].fee,
      });
    }

    // Load user funding
    console.log("\n--- Loading User Funding ---");
    const userFunding: UserFunding[] = await getUserFunding(ctx, address, {
      timeout: 15000,
    });
    console.log(`Loaded ${userFunding.length} funding records`);
    if (userFunding.length > 0) {
      console.log("Sample funding:", {
        coin: userFunding[0].coin,
        usdc: userFunding[0].usdc,
        fundingRate: userFunding[0].fundingRate,
        time: new Date(userFunding[0].time).toISOString(),
      });
    }

    // Load historical orders
    console.log("\n--- Loading Historical Orders ---");
    const historicalOrders: HistoricalOrder[] = await getHistoricalOrders(
      ctx,
      address,
      {
        timeout: 15000,
      },
    );
    console.log(`Loaded ${historicalOrders.length} historical orders`);
    if (historicalOrders.length > 0) {
      console.log("Sample order:", {
        coin: historicalOrders[0].coin,
        side: historicalOrders[0].side,
        status: historicalOrders[0].status,
        orderType: historicalOrders[0].orderType,
        size: historicalOrders[0].sz,
        limitPrice: historicalOrders[0].limitPx,
      });
    }

    // Load TWAP history
    console.log("\n--- Loading TWAP History ---");
    const twapHistory: TWAP[] = await getTwapHistory(ctx, address, {
      timeout: 15000,
    });
    console.log(`Loaded ${twapHistory.length} TWAP orders`);
    if (twapHistory.length > 0) {
      console.log("Sample TWAP:", {
        coin: twapHistory[0].coin,
        side: twapHistory[0].side,
        status: twapHistory[0].status,
        size: twapHistory[0].sz,
        executedSize: twapHistory[0].executedSz,
        minutes: twapHistory[0].minutes,
      });
    }

    // Load user ledger updates
    console.log("\n--- Loading User Ledger Updates ---");
    const ledgerUpdates: Tx[] = await getUserLedgerUpdates(ctx, address, {
      timeout: 15000,
    });
    console.log(`Loaded ${ledgerUpdates.length} ledger updates`);
    if (ledgerUpdates.length > 0) {
      console.log("Sample ledger update:", {
        type: ledgerUpdates[0].delta.type,
        time: new Date(ledgerUpdates[0].time).toISOString(),
        hash: ledgerUpdates[0].hash,
      });
    }

    // Load explorer data
    console.log("\n--- Loading Explorer Data ---");
    const explorerData: UpdateLeverage[] = await getUserExplorer(ctx, address, {
      filtered: true,
      timeout: 15000,
    });
    console.log(`Loaded ${explorerData.length} explorer transactions`);
    if (explorerData.length > 0) {
      console.log("Sample explorer tx:", {
        asset: explorerData[0].asset,
        leverage: explorerData[0].leverage,
        isCross: explorerData[0].isCross,
        block: explorerData[0].block,
      });
    }

    console.log("\n=== Data Loading Summary ===");
    console.log(`User Fills: ${userFills.length}`);
    console.log(`User Funding: ${userFunding.length}`);
    console.log(`Historical Orders: ${historicalOrders.length}`);
    console.log(`TWAP History: ${twapHistory.length}`);
    console.log(`Ledger Updates: ${ledgerUpdates.length}`);
    console.log(`Explorer Data: ${explorerData.length}`);

    return {
      userFills,
      userFunding,
      historicalOrders,
      twapHistory,
      ledgerUpdates,
      explorerData,
    };
  } catch (error) {
    console.error("Error loading user data:", error);
    ctx.eventLogger.emit("loader_error", {
      loader: "examples",
      message: `Error loading user data: ${error}`,
      severity: LogLevel.ERROR,
    });
    throw error;
  }
}

/**
 * Example function showing error handling
 */
async function loadUserDataWithErrorHandling(
  ctx: EthContext,
  address: string,
  options?: { startTime?: number },
) {
  const results = {
    // userFills: [] as UserFill[],
    userFillsByTime: [] as UserFill[],
    userFunding: [] as UserFunding[],
    // historicalOrders: [] as HistoricalOrder[],
    twapHistory: [] as TWAP[],
    ledgerUpdates: [] as Tx[],
    explorerData: [] as UpdateLeverage[],
    delegatorRewards: [] as DelegatorRewards[],
    portfolio: [] as PortfolioSnapshot[],
    // perpPortfolio: [] as PerpPortfolioSnapshot[],
    errors: [] as string[],
  };

  // Load each data type separately with individual error handling
  const loaders = [
    // {
    //   name: "userFills",
    //   loader: () => getUserFills(ctx, address),
    // },
    {
      name: "userFillsByTime",
      loader: () =>
        getUserFillsByTime(ctx, address, {
          startTime: options?.startTime,
          aggregateByTime: false,
        }),
    },
    {
      name: "userFunding",
      loader: () => getUserFunding(ctx, address),
    },
    // {
    //   name: "historicalOrders",
    //   loader: () => getHistoricalOrders(ctx, address),
    // },
    {
      name: "twapHistory",
      loader: () => getTwapHistory(ctx, address),
    },
    {
      name: "ledgerUpdates",
      loader: () => getUserLedgerUpdates(ctx, address),
    },
    {
      name: "explorerData",
      loader: () => getUserExplorer(ctx, address),
    },
    {
      name: "delegatorRewards",
      loader: () => getDelegatorRewards(ctx, address),
    },
    {
      name: "portfolio",
      loader: () => getPortfolio(ctx, address),
    },
    // {
    //   name: "perpPortfolio",
    //   loader: () => getPerpPortfolio(ctx, address),
    // },
  ];

  for (const { name, loader } of loaders) {
    try {
      const data = await loader();
      (results as any)[name] = data;
      console.log(`✅ Loaded ${data.length} ${name}`);
    } catch (error) {
      const errorMsg = `Failed to load ${name}: ${error instanceof Error ? error.message : "Unknown error"}`;
      console.error(`❌ ${errorMsg}`);
      ctx.eventLogger.emit("loader_error", {
        loader: "examples",
        loaderName: name,
        message: errorMsg,
        severity: LogLevel.ERROR,
      });
      results.errors.push(errorMsg);
    }
  }

  return results;
}

// Example usage (commented out to avoid execution during import)
/*
async function main() {
  const testAddress = '0x1234567890123456789012345678901234567890';
  
  try {
    // Load all data for a user
    const userData = await loadUserData(testAddress);
    console.log('User data loaded successfully:', userData);
    
    // Or load with error handling
    const userDataWithErrors = await loadUserDataWithErrorHandling(testAddress);
    console.log('User data with error handling:', userDataWithErrors);
    
  } catch (error) {
    console.error('Main execution error:', error);
    // Note: ctx would need to be passed in to emit eventLogger here
  }
}

// Uncomment to run the examples
// main();
*/

export { loadUserData, loadUserDataWithErrorHandling };
