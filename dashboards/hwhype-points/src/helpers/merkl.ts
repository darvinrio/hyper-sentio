import axios from "axios";

interface Chain {
  id: number;
  name: string;
  icon: string;
  liveCampaigns: number;
  endOfDisputePeriod: number;
  Explorer: Array<{
    id: string;
    type: string;
    url: string;
    chainId: number;
  }>;
}

interface Token {
  address: string;
  chainId: number;
  symbol: string;
  decimals: number;
  price: number | null;
}

interface Breakdown {
  reason: string;
  amount: string;
  claimed: string;
  pending: string;
  campaignId: string;
}

interface Reward {
  root: string;
  recipient: string;
  amount: string;
  claimed: string;
  pending: string;
  proofs: string[];
  token: Token;
  breakdowns: Breakdown[];
}

interface MerklUserReward {
  chain: Chain;
  rewards: Reward[];
}

export async function getMerklUserRewards(
  userAddress: string,
): Promise<MerklUserReward[]> {
  const options = {
    method: "GET",
    url: `https://api.merkl.xyz/v4/users/${userAddress}/rewards`,
  };

  try {
    const { data } = await axios.request<MerklUserReward[]>(options);
    return data;
  } catch (error) {
    console.error("Error fetching Merkl user rewards:", error);
    throw error;
  }
}
