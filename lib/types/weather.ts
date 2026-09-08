export interface WeatherData {
  location: string;
  temperatureC: number;
  condition: string;
  humidityPercent: number;
  rainProbabilityPercent: number;
  windSpeedKmh: number;
  advisory: string;
}
