import { NextResponse } from "next/server";

export async function GET() {
  const crops = [
    {
      id: "ONION",
      name: "Red Onion",
      hindiName: "प्याज",
      marathiName: "कांदा",
      emoji: "🧅",
      category: "Vegetables",
      benchmarkPricePerKg: 27.00,
    },
    {
      id: "TOMATO",
      name: "Tomato (Hybrid)",
      hindiName: "टमाटर",
      marathiName: "टोमॅटो",
      emoji: "🍅",
      category: "Vegetables",
      benchmarkPricePerKg: 18.50,
    },
    {
      id: "POTATO",
      name: "Potato (Jyoti)",
      hindiName: "आलू",
      marathiName: "बटाटा",
      emoji: "🥔",
      category: "Vegetables",
      benchmarkPricePerKg: 22.00,
    },
    {
      id: "SOYBEAN",
      name: "Soybean (JS 335)",
      hindiName: "सोयाबीन",
      marathiName: "सोयाबीन",
      emoji: "🌱",
      category: "Oilseeds",
      benchmarkPricePerKg: 46.00,
    },
  ];

  return NextResponse.json({
    success: true,
    data: crops,
  });
}
