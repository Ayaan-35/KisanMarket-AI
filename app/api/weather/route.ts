import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const location = searchParams.get("location") || "Nashik Hub";

  return NextResponse.json({
    success: true,
    data: {
      location,
      temperatureC: 28,
      condition: "Partly Cloudy",
      humidityPercent: 65,
      rainProbabilityPercent: 10,
      windSpeedKmh: 12,
      advisory: "Favorable dry conditions for onion harvesting and curing across Nashik belt.",
    },
  });
}
