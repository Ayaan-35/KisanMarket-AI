import { PricePrediction } from "@/lib/types";

export const predictionService = {
  async getPrediction(crop: string = "Red Onion", mandiId: string = "MUMBAI-APMC"): Promise<PricePrediction> {
    try {
      const res = await fetch(`/api/predictions?crop=${encodeURIComponent(crop)}&mandiId=${encodeURIComponent(mandiId)}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        return data.data;
      }
    } catch {
      // Graceful fallback to mock data layer
    }

    return {
      crop,
      mandiId,
      mandiName: "Mumbai Vashi APMC",
      currentPricePerKg: 27.00,
      predictedPrice3Days: 27.80,
      predictedPrice7Days: 28.50,
      trendDirection: "Upward",
      confidenceScore: 0.88,
      primaryDrivers: [
        "Hotel & restaurant demand surge in Mumbai MMR",
        "Reduced arrival flux from southern Maharashtra",
        "Stable diesel freight tariffs across Nashik corridor",
      ],
    };
  },
};
