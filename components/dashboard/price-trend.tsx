"use client";

import React, { useState } from "react";
import { PricePoint } from "@/lib/mock-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Calendar, Info } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";

interface PriceTrendProps {
  data: PricePoint[];
  cropName?: string;
}

export function PriceTrend({ data, cropName = "Red Onion" }: PriceTrendProps) {
  const [selectedMandi, setSelectedMandi] = useState<string>("All");

  return (
    <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl overflow-hidden">
      <CardHeader className="p-4 md:p-5 pb-2 border-b border-slate-100 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <CardTitle className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>7-Day Market Price Trend</span>
              </CardTitle>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Daily mandi price history for <strong>{cropName}</strong> (₹/kg)
            </p>
          </div>

          {/* Quick Mandi Selector Filter */}
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs">
            {["All", "Mumbai Vashi", "Nashik", "Pune"].map((m) => (
              <button
                key={m}
                onClick={() => setSelectedMandi(m)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                  selectedMandi === m
                    ? "bg-teal-900 text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 md:p-5 space-y-4">
        {/* Recharts Line Chart Container */}
        <div className="h-[280px] w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 12, fill: "#64748B" }}
                tickLine={false}
                axisLine={{ stroke: "#CBD5E1" }}
              />
              <YAxis
                domain={[22, 28]}
                tick={{ fontSize: 12, fill: "#64748B" }}
                tickFormatter={(val) => `₹${val}`}
                tickLine={false}
                axisLine={{ stroke: "#CBD5E1" }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0F172A",
                  borderRadius: "12px",
                  color: "#FFFFFF",
                  border: "none",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                  fontSize: "12px",
                }}
                formatter={(value: any) => [`₹${Number(value).toFixed(2)}/kg`, ""]}
                labelFormatter={(label) => `Date: ${label}`}
              />
              <Legend
                verticalAlign="top"
                align="right"
                wrapperStyle={{ fontSize: "12px", paddingBottom: "10px" }}
              />

              {(selectedMandi === "All" || selectedMandi === "Mumbai Vashi") && (
                <Line
                  type="monotone"
                  dataKey="Mumbai Vashi APMC"
                  stroke="#134E4A"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "#134E4A" }}
                  activeDot={{ r: 6, fill: "#15803D" }}
                />
              )}

              {(selectedMandi === "All" || selectedMandi === "Nashik") && (
                <Line
                  type="monotone"
                  dataKey="Nashik APMC"
                  stroke="#16A34A"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={{ r: 3, fill: "#16A34A" }}
                />
              )}

              {(selectedMandi === "All" || selectedMandi === "Pune") && (
                <Line
                  type="monotone"
                  dataKey="Pune APMC"
                  stroke="#D97706"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "#D97706" }}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Bottom Insight Footer */}
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
          <span className="flex items-center gap-1">
            <Info className="w-3.5 h-3.5 text-teal-600" />
            <span>Highest Gain: <strong>Mumbai Vashi (+₹2.80/kg in 7 days)</strong></span>
          </span>
          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
            Positive Mandi Momentum ▲
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
