export interface PricePrediction {
  crop: string;
  mandiId: string;
  mandiName: string;
  currentPricePerKg: number;
  predictedPrice3Days: number;
  predictedPrice7Days: number;
  trendDirection: "Upward" | "Downward" | "Stable";
  confidenceScore: number;
  primaryDrivers: string[];
}
