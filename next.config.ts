import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/": ["./backend/mandi_data.csv"],
    "/api/mandi-prices": ["./backend/mandi_data.csv"],
  },
};

export default nextConfig;
