import { Mandi } from "./mandi";

export interface SellRecommendation {
  recommendedMarket: {
    id: string;
    name: string;
    location: string;
    pricePerKg: number;
    distanceKm: number;
    transportCostEst: number;
    demandLevel: string;
  };
  timingAdvice: "SELL NOW (Peak 48h Window)" | "HOLD 24-48 HOURS" | "SELL IMMEDIATELY";
  estimatedNetRealization: number;
  netRealizationPerKg: number;
  grossTerminalValue: number;
  transportationCost: number;
  storageHandlingCost: number;
  platformCess: number;
  otherEstimatedCosts: number;
  netGainVsLocalMandi: number;
  recommendationStrength: "High" | "Moderate" | "Strong";
  reasons: string[];
  explanation: string;
  riskIndicators: {
    freightVolatility: "Low" | "Moderate" | "High";
    spotArrivalFlux: "Low" | "Moderate" | "High";
  };
  alternativeMarkets: {
    name: string;
    estimatedNet: number;
    distanceKm: number;
  }[];
  disclaimer: string;
}
