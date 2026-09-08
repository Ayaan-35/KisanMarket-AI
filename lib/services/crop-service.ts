import { Crop } from "@/lib/types";

export const cropService = {
  async getCrops(): Promise<Crop[]> {
    try {
      const res = await fetch("/api/crops", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        return data.data;
      }
    } catch {
      // Graceful fallback to mock data layer
    }

    return [
      {
        id: "ONION",
        name: "Red Onion",
        hindiName: "प्याज",
        marathiName: "कांदा",
        emoji: "🧅",
        category: "Vegetables",
        benchmarkPricePerKg: 27.00,
        varieties: [
          { id: "NASIK_RED", name: "Nasik Red (Garwa)", season: "Kharif & Rabi", typicalYieldPerAcreKg: 8000 },
        ],
      },
      {
        id: "TOMATO",
        name: "Tomato (Hybrid)",
        hindiName: "टमाटर",
        marathiName: "टोमॅटो",
        emoji: "🍅",
        category: "Vegetables",
        benchmarkPricePerKg: 18.50,
        varieties: [
          { id: "HYBRID_TOMATO", name: "Abhinav Hybrid", season: "All Year", typicalYieldPerAcreKg: 12000 },
        ],
      },
      {
        id: "POTATO",
        name: "Potato (Jyoti)",
        hindiName: "आलू",
        marathiName: "बटाटा",
        emoji: "🥔",
        category: "Vegetables",
        benchmarkPricePerKg: 22.00,
        varieties: [
          { id: "KUFRI_JYOTI", name: "Kufri Jyoti", season: "Rabi", typicalYieldPerAcreKg: 10000 },
        ],
      },
      {
        id: "SOYBEAN",
        name: "Soybean (JS 335)",
        hindiName: "सोयाबीन",
        marathiName: "सोयाबीन",
        emoji: "🌱",
        category: "Oilseeds",
        benchmarkPricePerKg: 46.00,
        varieties: [
          { id: "JS_335", name: "JS 335 Yellow", season: "Kharif", typicalYieldPerAcreKg: 1200 },
        ],
      },
    ];
  },
};
