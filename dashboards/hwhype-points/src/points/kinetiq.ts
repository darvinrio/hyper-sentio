import axios from 'axios';

interface PointsData {
    address: string;
    points: number;
    rank?: number;
    tier: number;
}

export async function fetchKinetiqPoints(address: string): Promise<PointsData[]> {
    const response = await axios.get<PointsData[]>(
        `https://kinetiq.xyz/api/points/${address}?chainId=999`
    );
    return response.data;
}