import { NextResponse } from "next/server";
import { MOCK_MARKETS } from "@/lib/mock-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const maxDistance = searchParams.get("maxDistance");
  const search = searchParams.get("search");

  let markets = [...MOCK_MARKETS];

  if (maxDistance) {
    const dist = Number(maxDistance);
    markets = markets.filter((m) => m.distanceKm <= dist);
  }

  if (search) {
    const q = search.toLowerCase();
    markets = markets.filter(
      (m) => m.name.toLowerCase().includes(q) || m.location.toLowerCase().includes(q)
    );
  }

  return NextResponse.json({
    success: true,
    count: markets.length,
    data: markets,
  });
}
