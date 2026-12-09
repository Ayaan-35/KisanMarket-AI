import { NextRequest, NextResponse } from "next/server";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8001";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const lat = searchParams.get("lat") || "19.9975";
    const lon = searchParams.get("lon") || "73.7898";
    const topK = searchParams.get("top_k") || "3";

    const response = await fetch(`${API_BASE}/api/nearby-mandis?lat=${lat}&lon=${lon}&top_k=${topK}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Nearby mandis proxy error:", error);
    return NextResponse.json(
      { success: false, detail: "Internal server error" },
      { status: 500 }
    );
  }
}