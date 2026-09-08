import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const crop = searchParams.get("crop") || "Red Onion";
  const mandiId = searchParams.get("mandiId") || "MUMBAI-APMC";

  return NextResponse.json({
    success: true,
    data: {
      crop,
      mandiId,
      mandiName: mandiId === "MUMBAI-APMC" ? "Mumbai Vashi APMC" : "Nashik APMC",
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
    },
  });
}
