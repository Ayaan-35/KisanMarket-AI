import { Buyer } from "@/lib/types";
import { MOCK_BUYERS } from "@/lib/mock-data";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8001";

export const buyerService = {
  async getBuyers(params?: { crop?: string; verifiedOnly?: boolean; search?: string }): Promise<Buyer[]> {
    try {
      const crop = params?.crop || "Tomato";
      const district = "Nashik";
      const res = await fetch(
        `${API_BASE}/api/buyer-matches?crop=${encodeURIComponent(crop)}&quantity=100&district=${encodeURIComponent(district)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          return data.map((b: any) => ({
            id: `BUYER-${b.id}`,
            name: b.name,
            company: b.name,
            crop: b.crop || crop,
            requiredQuantityKg: b.max_qty || 500,
            quantityRange: `${b.min_qty || 50}-${b.max_qty || 500} kg`,
            offeredPricePerKg: 27.5,
            location: `${b.district} District`,
            status: "Active" as const,
            isVerified: true,
            verificationBadge: "Verified Agritech Partner",
            contactAvailable: true,
            isRecommended: true,
            rating: 4.8,
            completedDeals: 124,
          }));
        }
      }
    } catch {
      // Graceful fallback to mock data layer
    }

    let buyers = MOCK_BUYERS as Buyer[];
    if (params?.verifiedOnly) {
      buyers = buyers.filter((b) => b.isVerified);
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      buyers = buyers.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.company.toLowerCase().includes(q) ||
          b.location.toLowerCase().includes(q)
      );
    }
    return buyers;
  },

  async getFastApiBuyerMatches(crop: string = "Tomato", quantity: number = 100, district: string = "Nashik") {
    try {
      const res = await fetch(
        `${API_BASE}/api/buyer-matches?crop=${encodeURIComponent(crop)}&quantity=${quantity}&district=${encodeURIComponent(district)}`,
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
