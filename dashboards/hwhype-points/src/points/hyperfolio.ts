import axios from 'axios';

interface PointData {
    name: string;
    symbol: string;
    balance: string;
    usdValue: number;
    image_url: string;
    description: string;
}

interface HyperbeatResponse {
    points: PointData[];
}

export async function fetchHyperfolioPoints(address: string): Promise<HyperbeatResponse> {
    try {
        const response = await axios.get<HyperbeatResponse>(
            `https://app.hyperbeat.org/api/hyperfolio/points?address=${address}`
        );
        return response.data;
    } catch (error) {
        throw new Error(`Failed to fetch Hyperbeat points: ${error}`);
    }
}