import { SellRecommendation } from "@/lib/types";
import { MOCK_AI_RECOMMENDATION } from "@/lib/mock-data";

export const recommendationService = {
  async getRecommendation(params: {
    crop: string;
    quantityKg: number;
    qualityGrade: string;
    location: string;
  }): Promise<SellRecommendation> {
    try {
      const res = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        return data.data;
      }
    } catch {
      // Graceful fallback to mock data layer
    }

    return MOCK_AI_RECOMMENDATION as SellRecommendation;
  },
};
