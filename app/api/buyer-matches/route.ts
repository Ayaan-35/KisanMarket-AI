import { NextRequest, NextResponse } from "next/server";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8001";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const crop = searchParams.get("crop") || "Tomato";
    const quantity = searchParams.get("quantity") || "100";
    const district = searchParams.get("district") || "Nashik";

    const response = await fetch(`${API_BASE}/api/buyer-matches?crop=${encodeURIComponent(crop)}&quantity=${quantity}&district=${encodeURIComponent(district)}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Buyer matches proxy error:", error);
    return NextResponse.json(
      { success: false, detail: "Internal server error" },
      { status: 500 }
    );
  }
}