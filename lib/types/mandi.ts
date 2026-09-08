export interface MandiPrice {
  cropId: string;
  cropName: string;
  minPricePerKg: number;
  maxPricePerKg: number;
  modalPricePerKg: number;
  modalPricePerQuintal: number;
  previousPricePerKg: number;
  priceChange: number;
  priceChangePercent: number;
  priceTrend: "up" | "down" | "stable";
  arrivalVolumeQuintals: number;
  lastUpdated: string;
}

export interface Mandi {
  id: string;
  name: string;
  code?: string;
  location: string;
  district?: string;
  state?: string;
  latitude?: number;
  longitude?: number;
  distanceKm: number;
  transportCostEst: number;
  demandLevel: "Very High" | "High" | "Moderate" | "Low";
  tradeCompletionRatePercent?: number;
  isRecommended?: boolean;
  pricePerKg: number;
  previousPricePerKg?: number;
  pricePerQuintal: number;
  priceChange: number;
  priceChangePercent?: number;
  priceTrend: "up" | "down" | "stable";
  estimatedNetRealization?: number;
  lastUpdated?: string;
  prices?: MandiPrice[];
}

export interface HistoricalPrice {
  date: string;
  dayName: string;
  "Mumbai Vashi APMC": number;
  "Nashik APMC": number;
  "Pune APMC": number;
}
