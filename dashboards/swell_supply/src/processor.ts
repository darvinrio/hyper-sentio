import { BigDecimal } from "@sentio/sdk";
import { EthChainId } from "@sentio/sdk/eth";
import { ERC20Processor } from "@sentio/sdk/eth/builtin";
import { ERC20Context, getERC20Contract } from "@sentio/sdk/eth/builtin/erc20";
import { getProvider } from "@sentio/runtime";
import { estimateBlockNumberAtDate } from "@sentio/sdk/utils";

const MAINNET_SWELL = "0x0a6E7Ba5042B38349e437ec6Db6214AEC7B35676";
const SWELLCHAIN_SWELL = "0x2826D136F5630adA89C1678b64A61620Aab77Aea";
const TOTAL_SUPPLY = 10_000_000_000;
const DECIMALS = 18;

const MAINNET_LOCKS = [
  {
    addy: "0x7815ba83Da2E47b3d4386586216E2b1D57c36A6D",
    label: "Community (Locked) ",
  },
  {
    addy: "0x3b3472e3db5b3a2026AC33CAc12aCE8eB229a1fa",
    label: "Foundation (Locked)",
  },
  {
    addy: "0x4b9C95Fdd52F170BB38CD7cA959524F1B46a2Bef",
    label: "Team (Locked)",
  },
  {
    addy: "0x2019fE73C426E74fed2A140d7E5b577117a6Dc1a",
    label: "Fundraising (Locked)",
  },

  { addy: "0xa03D5C63E9FBab326dD3863Fa0156b38FadbFFCC", label: "Internal" },
  { addy: "0xD5aC96946ba3FeE02a1585e3CCAE67f8e3074b50", label: "Liquifi" },
  { addy: "0xA72bEe14C70C6A6E14085317ae7930e12e00ec64", label: "Internal" },
  { addy: "0xC6fDED6C12617AE00B57747F42014a2de04C2934", label: "Liquifi" },
];

const MAINNET_BURNED = [
  {
    addy: "0x0000000000000000000000000000000000000000",
    label: "Burned (Zero)",
  },
  {
    addy: "0x000000000000000000000000000000000000dEaD",
    label: "Burned (Dead)",
  },
];

const MAINNET_LIQUID = [
  {
    addy: "0xBC4499e1C9a28b0aC6fc38D6245ddd8a8dE07eFE",
    label: "Community (Liquid)",
  },
  {
    addy: "0x20b53Ea4F665de711a8dcC95aD5bcd3EE32856eA",
    label: "Foundation (Liquid)",
  },
  {
    addy: "0x09341022ea237a4DB1644DE7CCf8FA0e489D85B7",
    label: "LayerZero (Bridge)",
  },
];

const SWELLCHAIN_LOCKS = [
  { addy: "0x2D92899e48FBB0B65B4a9edf25a41dc4a3624A26", label: "L2 Wavedrops" },
  { addy: "0xda1F8EA667dc5600F5f654DF44b47F1639a83DD1", label: "wSWELL" },
];

ERC20Processor.bind({
  network: EthChainId.ETHEREUM,
  address: MAINNET_SWELL,
}).onTimeInterval(
  async (_, ctx) => {
    await supplyUpdate(ctx);
  },
  4 * 60,
  24 * 60
);

async function getBlocks(
  ctx: ERC20Context
): Promise<[number | undefined, number | undefined]> {
  const swellProvider = getProvider(EthChainId.SWELL_MAINNET);
  const ethProvider = getProvider(EthChainId.ETHEREUM);

  const provider =
    ctx.chainId === EthChainId.ETHEREUM ? swellProvider : ethProvider;
  const startBlock = ctx.chainId === EthChainId.ETHEREUM ? 563675 : 21371335;
  const targetBlock = await estimateBlockNumberAtDate(
    provider,
    ctx.timestamp
    // startBlock
  );

  const ethBlock =
    ctx.chainId === EthChainId.ETHEREUM ? ctx.blockNumber : targetBlock;
  const swellBlock =
    ctx.chainId === EthChainId.ETHEREUM ? targetBlock : ctx.blockNumber;

  if (swellBlock === undefined || ethBlock === undefined) {
    ctx.eventLogger.emit("undefined_block", {
      ethBlock: ethBlock,
      swellBlock: swellBlock,
    });
  }

  // allow undefined, since check is performed for swellchain below
  return [ethBlock, swellBlock];
}

interface Balance {
  addy: string;
  addy_label: string;
  balance: BigDecimal;
}

async function supplyUpdate(ctx: ERC20Context) {
  const [ethBlock, swellBlock] = await getBlocks(ctx);
  const MAINNET_SWELL_CONTRACT = getERC20Contract(
    EthChainId.ETHEREUM,
    MAINNET_SWELL
  );
  const SWELLCHAIN_SWELL_CONTRACT = getERC20Contract(
    EthChainId.SWELL_MAINNET,
    SWELLCHAIN_SWELL
  );

  let lockedSupply = 0n;
  let burnedSupply = 0n;
  let balances: Balance[] = [];
  await Promise.all(
    MAINNET_LOCKS.map(async (addy) => {
      const balance = await MAINNET_SWELL_CONTRACT.balanceOf(addy.addy, {
        blockTag: ethBlock,
      });
      ctx.eventLogger.emit("balance", {
        addy: addy.addy,
        addy_label: addy.label,
        balance: balance.scaleDown(DECIMALS),
      });
      balances.push({
        addy: addy.addy,
        addy_label: addy.label,
        balance: balance.scaleDown(DECIMALS),
      });
      lockedSupply += balance;
    })
  );

  await Promise.all(
    MAINNET_LIQUID.map(async (addy) => {
      const balance = await MAINNET_SWELL_CONTRACT.balanceOf(addy.addy, {
        blockTag: ethBlock,
      });
      ctx.eventLogger.emit("balance", {
        addy: addy.addy,
        addy_label: addy.label,
        balance: balance.scaleDown(DECIMALS),
      });
      balances.push({
        addy: addy.addy,
        addy_label: addy.label,
        balance: balance.scaleDown(DECIMALS),
      });
      // lockedSupply += balance
    })
  );

  if (ctx.chainId === EthChainId.ETHEREUM && ctx.blockNumber >= 24374346) {
    // only burn after the burn event
    await Promise.all(
      MAINNET_BURNED.map(async (addy) => {
        const balance = await MAINNET_SWELL_CONTRACT.balanceOf(addy.addy, {
          blockTag: ethBlock,
        });
        ctx.eventLogger.emit("balance", {
          addy: addy.addy,
          addy_label: addy.label,
          balance: balance.scaleDown(DECIMALS),
        });
        balances.push({
          addy: addy.addy,
          addy_label: addy.label,
          balance: balance.scaleDown(DECIMALS),
        });
        burnedSupply += balance;
      })
    );
  }

  if (ctx.chainId === EthChainId.ETHEREUM && ctx.blockNumber <= 21371335) {
    // before swellchain deployment
  } else {
    await Promise.all(
      SWELLCHAIN_LOCKS.map(async (addy) => {
        const balance = await SWELLCHAIN_SWELL_CONTRACT.balanceOf(addy.addy, {
          blockTag: swellBlock,
        });
        ctx.eventLogger.emit("balance", {
          addy: addy.addy,
          addy_label: addy.label,
          balance: balance.scaleDown(DECIMALS),
        });
        balances.push({
          addy: addy.addy,
          addy_label: addy.label,
          balance: balance.scaleDown(DECIMALS),
        });
        lockedSupply += balance;
      })
    );
  }

  const circulatingSupply = BigDecimal(TOTAL_SUPPLY)
    .minus(lockedSupply.scaleDown(DECIMALS))
    .minus(burnedSupply.scaleDown(DECIMALS));
  ctx.eventLogger.emit("supply", {
    supply: circulatingSupply,
    lockedSupply: lockedSupply.scaleDown(DECIMALS),
    burnedSupply: burnedSupply.scaleDown(DECIMALS),
    lockedBalances: JSON.stringify(balances.map((b) => b.toString())),
  });
}
