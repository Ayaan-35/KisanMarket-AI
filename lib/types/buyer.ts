export interface Buyer {
  id: string;
  name: string;
  company: string;
  crop: string;
  requiredQuantityKg: number;
  quantityRange: string;
  offeredPricePerKg: number;
  location: string;
  status: "Active" | "Pending" | "Closed";
  isVerified: boolean;
  verificationBadge: string;
  contactAvailable: boolean;
  isRecommended?: boolean;
  rating: number;
  completedDeals: number;
}

export interface Deal {
  id: string;
  buyerId: string;
  buyerName: string;
  farmerId: string;
  crop: string;
  quantityKg: number;
  agreedPricePerKg: number;
  mandiName: string;
  estimatedNetRealization: number;
  status: "Locked" | "Dispatched" | "Completed";
  createdAt: string;
}
