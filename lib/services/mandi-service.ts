import { Mandi, HistoricalPrice } from "@/lib/types";
import { MOCK_MARKETS, MOCK_PRICE_TRENDS } from "@/lib/mock-data";

const API_BASE = "/api";

export const mandiService = {
  async getMarkets(params?: { crop?: string; maxDistance?: number; search?: string }): Promise<Mandi[]> {
    let markets: Mandi[] = [...(MOCK_MARKETS as Mandi[])];

    try {
      const crop = (params?.crop || "").trim();
      const res = await fetch(`${API_BASE}/mandi-prices?all=true`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data?.success && Array.isArray(data.rows) && data.rows.length > 0) {
          const cleanCrop = crop.toLowerCase();
          const matchingRows = cleanCrop
            ? data.rows.filter(
                (r: { crop: string }) =>
                  r.crop.toLowerCase().includes(cleanCrop) ||
                  cleanCrop.includes(r.crop.toLowerCase())
              )
            : data.rows;

          const sourceRows = matchingRows.length > 0 ? matchingRows : data.rows;
          const maxPrice = Math.max(
            ...sourceRows.map((r: { modal_price: number }) => Number(r.modal_price) || 0)
          );

          markets = sourceRows.map(
            (
              r: {
                mandi_name: string;
                district: string;
                crop: string;
                modal_price: number;
                date: string;
              },
              idx: number
            ) => {
              const pricePerKg = Number(r.modal_price) / 100;
              const estDist = 45 + idx * 55;
              const transportEst = 350 + idx * 320;
              const estNet = Math.round(500 * pricePerKg - transportEst - 400);
              return {
                id: `${r.mandi_name}-${r.crop}`.replace(/\s+/g, "-").toUpperCase(),
                name: `${r.mandi_name} (${r.crop})`,
                location: `${r.district} District, MH`,
                pricePerKg: Number(pricePerKg.toFixed(2)),
                previousPricePerKg: Number((pricePerKg * 0.96).toFixed(2)),
                pricePerQuintal: Number(r.modal_price),
                priceChange: Number((pricePerKg * 0.04).toFixed(2)),
                priceChangePercent: 4.0,
                priceTrend: "up" as const,
                distanceKm: estDist,
                transportCostEst: transportEst,
                demandLevel: Number(r.modal_price) === maxPrice ? "Very High" : "High",
                isRecommended: Number(r.modal_price) === maxPrice,
                estimatedNetRealization: estNet,
                lastUpdated: r.date,
              };
            }
          );
        }
      }
    } catch {
      // Fallback safely to MOCK_MARKETS
    }

    if (params?.maxDistance) {
      markets = markets.filter((m) => m.distanceKm <= params.maxDistance!);
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      markets = markets.filter(
        (m) => m.name.toLowerCase().includes(q) || m.location.toLowerCase().includes(q)
      );
    }
    return markets;
  },

  async getHistoricalPrices(crop: string = "Red Onion"): Promise<HistoricalPrice[]> {
    try {
      const res = await fetch(
        `${API_BASE}/mandi-prices?crop=${encodeURIComponent(crop)}&district=Nashik`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const data = await res.json();
        if (data && !data.error && typeof data.current_modal_price_per_quintal === "number") {
          const currentPrice = Number((data.current_modal_price_per_quintal / 100).toFixed(2));
          const avgPrice = Number(((data["7_day_average_price"] || data.current_modal_price_per_quintal) / 100).toFixed(2));
          return [
            {
              date: "7-Day Avg",
              dayName: "Week Avg",
              "Mumbai Vashi APMC": avgPrice,
              "Nashik APMC": avgPrice,
              "Pune APMC": avgPrice,
            },
            {
              date: data.latest_date || "Current",
              dayName: "Latest",
              "Mumbai Vashi APMC": currentPrice,
              "Nashik APMC": currentPrice,
              "Pune APMC": currentPrice,
            },
          ] as HistoricalPrice[];
        }
      }
    } catch {
      // Graceful fallback
    }

    return MOCK_PRICE_TRENDS as HistoricalPrice[];
  },

  async getFastApiPriceTrends(crop: string = "Tomato", district: string = "Nashik") {
    try {
      const res = await fetch(
        `${API_BASE}/mandi-prices?crop=${encodeURIComponent(crop)}&district=${encodeURIComponent(district)}`,
        { cache: "no-store" }
      );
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
      const res = await fetch(
        `${API_BASE}/nearby-mandis?lat=${lat}&lon=${lon}&top_k=${topK}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback
    }
    return null;
  },
};
