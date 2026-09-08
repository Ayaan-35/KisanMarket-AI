export interface Farmer {
  id: string;
  name: string;
  location: string;
  village: string;
  district: string;
  state: string;
  hubRegion: string;
  fpoName: string;
  avatarUrl: string;
  language: "EN" | "HI" | "MR";
  phone: string;
  preferredCrops: string[];
  preferredMarkets: string[];
  farmSizeAcres: number;
  soilType: string;
  irrigationSource: string;
}

export interface ProduceLot {
  id: string;
  crop: string;
  variety: string;
  emoji: string;
  quantityKg: number;
  quantityQuintals: number;
  qualityGrade: "Grade A" | "Grade B" | "FAQ" | "Organic";
  harvestDate: string;
  readinessStatus: string;
  estimatedGrossValue: number;
  perishability: {
    storageLifeDays: number;
    riskLevel: "Low" | "Medium" | "High";
    advice: string;
  };
}
