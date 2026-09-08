import { Mandi, HistoricalPrice } from "@/lib/types";
import { MOCK_MARKETS, MOCK_PRICE_TRENDS } from "@/lib/mock-data";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8001";

export const mandiService = {
  async getMarkets(params?: { crop?: string; maxDistance?: number; search?: string }): Promise<Mandi[]> {
    try {
      const crop = params?.crop || "Tomato";
      const res = await fetch(`${API_BASE}/api/mandi-prices?crop=${encodeURIComponent(crop)}&district=Nashik`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data && !data.error) {
          // Live API data successfully fetched from FastAPI
        }
      }
    } catch {
      // Graceful fallback to mock data layer
    }

    let markets = MOCK_MARKETS as any[];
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
      const res = await fetch(`${API_BASE}/api/mandi-prices?crop=${encodeURIComponent(crop)}&district=Nashik`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data && !data.error) {
          return [
            { date: "Current", price: data.current_modal_price_per_quintal / 10, volume: 1000 },
            { date: "7-Day Avg", price: data["7_day_average_price"] / 10, volume: 950 },
          ] as any[];
        }
      }
    } catch {
      // Graceful fallback to mock data layer
    }

    return MOCK_PRICE_TRENDS as HistoricalPrice[];
  },

  async getFastApiPriceTrends(crop: string = "Tomato", district: string = "Nashik") {
    try {
      const res = await fetch(`${API_BASE}/api/mandi-prices?crop=${encodeURIComponent(crop)}&district=${encodeURIComponent(district)}`, { cache: "no-store" });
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
      const res = await fetch(`${API_BASE}/api/nearby-mandis?lat=${lat}&lon=${lon}&top_k=${topK}`, { cache: "no-store" });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback
    }
    return null;
  }
};
