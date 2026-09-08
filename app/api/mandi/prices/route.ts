import { NextResponse } from "next/server";
import { MOCK_MARKETS } from "@/lib/mock-data";

export async function GET() {
  const prices = MOCK_MARKETS.map((m) => ({
    mandiId: m.id,
    mandiName: m.name,
    crop: "Red Onion",
    pricePerKg: m.pricePerKg,
    priceChange: m.priceChange,
    trend: m.priceTrend,
    estimatedNetRealization: m.estimatedNetRealization,
    lastUpdated: "Today at 08:30 AM IST",
  }));

  return NextResponse.json({
    success: true,
    data: prices,
  });
}
