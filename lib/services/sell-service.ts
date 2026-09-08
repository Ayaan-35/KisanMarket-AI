import { apiFetch } from "@/lib/api";
import { db, auth } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export interface SellListing {
  id: number | string;
  user_id: number | string;
  crop: string;
  quantity_kg: number;
  expected_price: number;
  mandi_location: string;
  selling_date: string;
  status: string;
  created_at: string;
}

export const sellService = {
  async createListing(data: {
    crop: string;
    quantity_kg: number;
    expected_price: number;
    mandi_location: string;
    selling_date: string;
  }): Promise<{ success: boolean; listing: SellListing }> {
    if (auth.currentUser) {
      try {
        await addDoc(collection(db, "sell_listings"), {
          sellerUid: auth.currentUser.uid,
          crop: data.crop,
          quantityKg: data.quantity_kg,
          expectedPricePerKg: data.expected_price,
          mandiLocation: data.mandi_location,
          sellingDate: data.selling_date,
          status: "Active",
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.error("Firestore sell listing notice:", err);
      }
    }

    return apiFetch("/api/sell-listings", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async getListings(): Promise<{ listings: SellListing[] }> {
    return apiFetch("/api/sell-listings");
  },
};
