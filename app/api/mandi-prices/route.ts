import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8001";

export interface CsvMandiRow {
  date: string;
  mandi_name: string;
  district: string;
  crop: string;
  modal_price: number;
  latitude: number;
  longitude: number;
}

function readCsvMandiData(): CsvMandiRow[] {
  const csvPath = path.join(process.cwd(), "backend", "mandi_data.csv");
  if (!fs.existsSync(csvPath)) {
    return [];
  }
  const raw = fs.readFileSync(csvPath, "utf8").trim();
  const lines = raw.split(/\r?\n/);
  if (lines.length < 2) return [];

  const rows: CsvMandiRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const parts = lines[i].split(",");
    if (parts.length < 7) continue;
    const modalPrice = Number(parts[4]);
    const lat = Number(parts[5]);
    const lon = Number(parts[6]);
    if (!Number.isFinite(modalPrice)) continue;
    rows.push({
      date: parts[0].trim(),
      mandi_name: parts[1].trim(),
      district: parts[2].trim(),
      crop: parts[3].trim(),
      modal_price: modalPrice,
      latitude: Number.isFinite(lat) ? lat : 0,
      longitude: Number.isFinite(lon) ? lon : 0,
    });
  }
  return rows;
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const all = searchParams.get("all") === "true";
  const crop = searchParams.get("crop") || "Tomato";
  const district = searchParams.get("district") || "Nashik";

  if (all) {
    const rows = readCsvMandiData();
    const latestByPair = new Map<string, CsvMandiRow>();
    for (const row of rows) {
      const key = `${row.mandi_name.toLowerCase()}__${row.crop.toLowerCase()}`;
      const existing = latestByPair.get(key);
      if (!existing || row.date >= existing.date) {
        latestByPair.set(key, row);
      }
    }
    const latest = Array.from(latestByPair.values()).sort((a, b) =>
      b.date.localeCompare(a.date) || b.modal_price - a.modal_price
    );

    return NextResponse.json({
      success: true,
      source: "mandi_data.csv",
      rows: latest,
      allRows: rows,
    });
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const response = await fetch(
      `${API_BASE}/api/mandi-prices?crop=${encodeURIComponent(crop)}&district=${encodeURIComponent(district)}`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        signal: controller.signal,
      }
    );
    clearTimeout(timer);

    if (response.ok) {
      const data = await response.json();
      return NextResponse.json({ ...data, source: "fastapi" }, { status: response.status });
    }
  } catch {
    // Fall through cleanly to local backend/mandi_data.csv dataset
  }

  const rows = readCsvMandiData();
  const cleanCrop = crop.trim().toLowerCase();
  const cleanDistrict = district.trim().toLowerCase();

  let matched = rows.filter(
    (r) =>
      (cleanCrop === "" || r.crop.toLowerCase().includes(cleanCrop) || cleanCrop.includes(r.crop.toLowerCase())) &&
      (cleanDistrict === "" || r.district.toLowerCase() === cleanDistrict)
  );
  if (matched.length === 0) {
    matched = rows.filter(
      (r) => r.crop.toLowerCase().includes(cleanCrop) || cleanCrop.includes(r.crop.toLowerCase())
    );
  }
  matched.sort((a, b) => a.date.localeCompare(b.date));

  if (matched.length === 0) {
    return NextResponse.json({
      success: true,
      source: "mandi_data.csv",
      crop,
      district,
      records: [],
    });
  }

  const latest = matched[matched.length - 1];
  const avg = matched.reduce((sum, r) => sum + r.modal_price, 0) / matched.length;

  return NextResponse.json({
    success: true,
    source: "mandi_data.csv",
    crop: latest.crop,
    district: latest.district,
    latest_date: latest.date,
    current_modal_price_per_quintal: Math.round(latest.modal_price * 100) / 100,
    "7_day_average_price": Math.round(avg * 100) / 100,
    trend_status: latest.modal_price >= avg ? "Upward" : "Downward",
    records: matched,
  });
}
