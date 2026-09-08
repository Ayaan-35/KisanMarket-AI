import { NextResponse } from "next/server";
import { MOCK_BUYERS } from "@/lib/mock-data";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const verifiedOnly = searchParams.get("verifiedOnly") === "true";
  const search = searchParams.get("search");

  let buyers = [...MOCK_BUYERS];

  if (verifiedOnly) {
    buyers = buyers.filter((b) => b.isVerified);
  }

  if (search) {
    const q = search.toLowerCase();
    buyers = buyers.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.company.toLowerCase().includes(q) ||
        b.location.toLowerCase().includes(q)
    );
  }

  return NextResponse.json({
    success: true,
    count: buyers.length,
    data: buyers,
  });
}
