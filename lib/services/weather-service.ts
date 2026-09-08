import { WeatherData } from "@/lib/types";

export const weatherService = {
  async getWeatherByLocation(location: string = "Nashik"): Promise<WeatherData> {
    try {
      const res = await fetch(`/api/weather?location=${encodeURIComponent(location)}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        return data.data;
      }
    } catch {
      // Graceful fallback to mock data layer
    }

    return {
      location: "Nashik Hub",
      temperatureC: 28,
      condition: "Partly Cloudy",
      humidityPercent: 65,
      rainProbabilityPercent: 10,
      windSpeedKmh: 12,
      advisory: "Favorable dry conditions for onion harvesting and curing across Nashik belt.",
    };
  },
};
