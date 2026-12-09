import { Mandi, HistoricalPrice } from "@/lib/types";
import { MOCK_MARKETS, MOCK_PRICE_TRENDS } from "@/lib/mock-data";

const API_BASE = "/api";

export const mandiService = {
  async getMarkets(params?: { crop?: string; maxDistance?: number; search?: string }): Promise<Mandi[]> {
    try {
      const crop = params?.crop || "Tomato";
      const res = await fetch(`${API_BASE}/mandi-prices?crop=${encodeURIComponent(crop)}&district=Nashik`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data && !data.error) {
          // Live API data successfully fetched from FastAPI
          return data as Mandi[];
        }
      }
    } catch {
      // Graceful fallback to mock data layer
    }

    let markets = MOCK_MARKETS as Mandi[];
    if (params?.maxDistance) {
      markets = markets.filter((m) => m.distanceKm <= params.maxDistance!);
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      markets = markets.filter((m) => m.name.toLowerCase().includes(q) || m.location.toLowerCase().includes(q));
    }
    return markets;
  },

  async getHistoricalPrices(crop: string = "Red Onion"): Promise<HistoricalPrice[]> {
    try {
      const res = await fetch(`${API_BASE}/mandi-prices?crop=${encodeURIComponent(crop)}&district=Nashik`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data && !data.error) {
          // Map the API response to HistoricalPrice format
          const currentPrice = data.current_modal_price_per_quintal / 10;
          const avgPrice = data["7_day_average_price"] / 10;
          return [
            { date: "Current", dayName: "Today", "Mumbai Vashi APMC": currentPrice, "Nashik APMC": currentPrice, "Pune APMC": currentPrice },
            { date: "7-Day Avg", dayName: "Week", "Mumbai Vashi APMC": avgPrice, "Nashik APMC": avgPrice, "Pune APMC": avgPrice },
          ] as HistoricalPrice[];
        }
      }
    } catch {
      // Graceful fallback to mock data layer
    }

    return MOCK_PRICE_TRENDS as HistoricalPrice[];
  },

  async getFastApiPriceTrends(crop: string = "Tomato", district: string = "Nashik") {
    try {
      const res = await fetch(`${API_BASE}/mandi-prices?crop=${encodeURIComponent(crop)}&district=${encodeURIComponent(district)}`, { cache: "no-store" });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback
    }
    return null;
  },

  async getFastApiNearbyMandis(lat: number = 19.9975, lon: number = 73.7898, topK: number = 3) {
    try {
      const res = await fetch(`${API_BASE}/nearby-mandis?lat=${lat}&lon=${lon}&top_k=${topK}`, { cache: "no-store" });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback
    }
    return null;
  }
};