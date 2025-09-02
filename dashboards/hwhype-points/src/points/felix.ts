import axios from 'axios';

interface PointsData {
    address: string;
    epochNumber: number;
    pointsEarned: number;
    epochStartTimestamp: number;
    epochEndTimestamp: number;
}

export async function fetchFelixPoints(address: string): Promise<PointsData[]> {
    const response = await axios.get<PointsData[]>(
        `https://www.usefelix.xyz/api/points/${address}`
    );
    return response.data;
}