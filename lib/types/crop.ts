export interface CropVariety {
  id: string;
  name: string;
  season: string;
  typicalYieldPerAcreKg: number;
}

export interface Crop {
  id: string;
  name: string;
  hindiName: string;
  marathiName: string;
  emoji: string;
  category: "Vegetables" | "Grains" | "Pulses" | "Oilseeds";
  benchmarkPricePerKg: number;
  varieties: CropVariety[];
}
