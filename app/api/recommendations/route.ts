import { NextResponse } from "next/server";
import { MOCK_AI_RECOMMENDATION } from "@/lib/mock-data";

export async function GET() {
  return NextResponse.json({
    success: true,
    data: MOCK_AI_RECOMMENDATION,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { crop = "Red Onion", quantityKg = 500, qualityGrade = "Grade A" } = body;

    const rate = crop.toLowerCase().includes("tomato") ? 18.5 : crop.toLowerCase().includes("potato") ? 22 : 27;
    const gross = quantityKg * rate;
    const freight = 950;
    const net = gross - freight - 250;

    return NextResponse.json({
      success: true,
      data: {
        ...MOCK_AI_RECOMMENDATION,
        estimatedNetRealization: net,
        grossTerminalValue: gross,
        netRealizationPerKg: Number((net / quantityKg).toFixed(2)),
      },
    });
  } catch {
    return NextResponse.json({ success: true, data: MOCK_AI_RECOMMENDATION });
  }
}
