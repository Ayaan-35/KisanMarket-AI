export interface AdvisoryResponse {
  advice: string;
  market_context?: {
    crop: string;
    district: string;
    latest_date: string;
    current_modal_price_per_quintal: number;
    "7_day_average_price": number;
    trend_status: string;
  };
}

export const aiAssistantService = {
  async askAdvisoryBot(
    queryText: string,
    crop: string = "Tomato",
    district: string = "Nashik",
    userName: string = "Farmer",
    state?: string,
    farmSize?: string,
    crops?: string
  ): Promise<AdvisoryResponse | null> {
    const baseUrl = "/api";
    try {
      const res = await fetch(`${baseUrl}/advisory-bot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_message: queryText,
          crop: crop,
          district: district,
          user_name: userName,
          state: state || "Maharashtra",
          farm_size: farmSize || "5 Acres",
          crops: crops || crop,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        return data as AdvisoryResponse;
      }
    } catch {
      // Graceful fallback when backend API is offline
    }
    return null;
  },
};