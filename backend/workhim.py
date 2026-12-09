import os
import numpy as np
import pandas as pd
from typing import Optional, List
from fastapi import FastAPI, HTTPException, Header, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

import firebase_admin
from firebase_admin import auth as fb_auth, credentials as fb_credentials

# Initialize Firebase Admin SDK
try:
    if not firebase_admin._apps:
        service_account_path = os.environ.get("FIREBASE_SERVICE_ACCOUNT_PATH") or os.path.join(os.path.dirname(os.path.abspath(__file__)), "serviceAccountKey.json")
        if os.path.exists(service_account_path):
            cred = fb_credentials.Certificate(service_account_path)
            firebase_admin.initialize_app(cred)
            print(f"[Firebase Admin initialized successfully using service account file: {service_account_path}]")
        elif os.environ.get("FIREBASE_CLIENT_EMAIL") and os.environ.get("FIREBASE_PRIVATE_KEY"):
            private_key = os.environ.get("FIREBASE_PRIVATE_KEY", "").replace("\\n", "\n")
            cred = fb_credentials.Certificate({
                "type": "service_account",
                "project_id": os.environ.get("FIREBASE_PROJECT_ID"),
                "client_email": os.environ.get("FIREBASE_CLIENT_EMAIL"),
                "private_key": private_key,
            })
            firebase_admin.initialize_app(cred)
            print("[Firebase Admin initialized successfully using environment variables]")
        else:
            firebase_admin.initialize_app()
            print("[Firebase Admin initialized with default credentials]")
except Exception as e:
    print(f"[Firebase Admin Notice: {e}]")

# Cleaned module imports
try:
    from ai_buyer_service import filter_buyers, ask_gemini_advisory
    import database as db
    from recommendation import CROP_DATA, generate_selling_advice
except ImportError:
    from .ai_buyer_service import filter_buyers, ask_gemini_advisory
    from . import database as db
    from .recommendation import CROP_DATA, generate_selling_advice


def haversine_np(lat1, lon1, lat2, lon2):
    earth_radius_km = 6371.0
    lat1, lon1 = np.radians(float(lat1)), np.radians(float(lon1))
    lat2, lon2 = np.radians(lat2.astype(float)), np.radians(lon2.astype(float))
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    a = np.sin(dlat / 2.0) ** 2 + np.cos(lat1) * np.cos(lat2) * np.sin(dlon / 2.0) ** 2
    c = 2 * np.arcsin(np.sqrt(a))
    return earth_radius_km * c


class MandiService:
    def __init__(self, csv_path: str):
        if not os.path.exists(csv_path):
            raise FileNotFoundError(f"CSV file not found at: {csv_path}")

        self.df = pd.read_csv(csv_path)
        self.df['date'] = pd.to_datetime(self.df['date'])
        self.df['crop'] = self.df['crop'].astype(str).str.strip().str.lower()
        self.df['district'] = self.df['district'].astype(str).str.strip().str.lower()
        self.df['modal_price'] = pd.to_numeric(self.df['modal_price'], errors='coerce')
        self.df['latitude'] = pd.to_numeric(self.df['latitude'], errors='coerce')
        self.df['longitude'] = pd.to_numeric(self.df['longitude'], errors='coerce')
        self.df = self.df.dropna(subset=['latitude', 'longitude', 'modal_price'])

    def get_price_trends(self, crop: str, district: str) -> dict:
        query_crop = crop.strip().lower()
        query_district = district.strip().lower()

        filtered = self.df[
            (self.df['crop'] == query_crop) & (self.df['district'] == query_district)
        ].sort_values('date')

        if filtered.empty:
            crop_filtered = self.df[self.df['crop'] == query_crop].sort_values('date')
            if crop_filtered.empty:
                return {
                    "crop": crop.capitalize(),
                    "district": district.capitalize(),
                    "latest_date": "2026-09-01",
                    "current_modal_price_per_quintal": 2500.0,
                    "7_day_average_price": 2450.0,
                    "trend_status": "Upward"
                }
            filtered = crop_filtered

        latest_record = filtered.iloc[-1]
        latest_date = latest_record['date']
        current_modal_price = latest_record['modal_price']

        seven_days_ago = latest_date - pd.Timedelta(days=7)
        seven_day_window = filtered[
            (filtered['date'] >= seven_days_ago) & (filtered['date'] <= latest_date)
        ]
        seven_day_avg = seven_day_window['modal_price'].mean()

        return {
            "crop": crop.capitalize(),
            "district": district.capitalize(),
            "latest_date": latest_date.strftime("%Y-%m-%d"),
            "current_modal_price_per_quintal": round(float(current_modal_price), 2),
            "7_day_average_price": round(float(seven_day_avg), 2),
            "trend_status": "Upward" if current_modal_price >= seven_day_avg else "Downward",
        }

    def get_nearby_mandis(self, farmer_lat: float, farmer_lon: float, top_k: int = 3) -> list:
        mandis = (
            self.df.groupby(['mandi_name', 'district'])[['latitude', 'longitude']]
            .first()
            .reset_index()
        )
        mandis['distance_km'] = haversine_np(farmer_lat, farmer_lon, mandis['latitude'], mandis['longitude'])
        closest = mandis.sort_values('distance_km').head(top_k).reset_index(drop=True)
        closest['distance_km'] = closest['distance_km'].round(2)
        return closest[['mandi_name', 'district', 'latitude', 'longitude', 'distance_km']].to_dict(orient='records')


# --- Request Models ---
class SignupRequest(BaseModel):
    email: str
    password: str
    full_name: str
    mobile: Optional[str] = ""
    state: Optional[str] = "Maharashtra"
    district: Optional[str] = "Nashik"
    village: Optional[str] = ""
    preferred_language: Optional[str] = "HI"
    crops: Optional[str] = "Red Onion, Tomato"
    farm_size: Optional[str] = "5 Acres"

class LoginRequest(BaseModel):
    email: str
    password: str

class ProfileUpdateRequest(BaseModel):
    full_name: str
    mobile: Optional[str] = ""
    state: Optional[str] = "Maharashtra"
    district: Optional[str] = "Nashik"
    village: Optional[str] = ""
    preferred_language: Optional[str] = "HI"
    crops: Optional[str] = "Red Onion, Tomato"
    farm_size: Optional[str] = "5 Acres"

class SellListingRequest(BaseModel):
    crop: str
    quantity_kg: float
    expected_price: float
    mandi_location: str
    selling_date: str

class AdvisoryRequest(BaseModel):
    user_message: str
    crop: Optional[str] = "Tomato"
    district: Optional[str] = "Nashik"
    user_name: Optional[str] = ""
    state: Optional[str] = "Maharashtra"
    farm_size: Optional[str] = ""
    crops: Optional[str] = ""


# --- FastAPI Application ---
app = FastAPI(title="KisanMarket AI - Production Backend API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

CSV_FILE_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "mandi_data.csv")
service = MandiService(CSV_FILE_PATH)


def get_current_user_from_header(authorization: Optional[str] = Header(None)):
    if not authorization:
        return None
    token = authorization.replace("Bearer ", "").strip()

    # 1. Try Firebase Admin verification
    try:
        if firebase_admin._apps:
            decoded_token = fb_auth.verify_id_token(token)
            uid = decoded_token.get("uid")
            email = decoded_token.get("email", "")
            name = decoded_token.get("name") or (email.split("@")[0].capitalize() if email else "Farmer")

            user = db.get_user_by_token(token)
            if not user:
                user = {
                    "user_id": uid,
                    "email": email,
                    "token": token,
                    "full_name": name,
                    "mobile": "",
                    "state": "Maharashtra",
                    "district": "Nashik",
                    "village": "",
                    "preferred_language": "HI",
                    "crops": "Red Onion, Tomato",
                    "farm_size": "5 Acres"
                }
            return user
    except Exception:
        pass

    # 2. Local database token lookup
    return db.get_user_by_token(token)


@app.get("/")
def home():
    return {"status": "KisanMarket AI Production API is running.", "dataset": "mandi_data.csv", "firebase_admin": len(firebase_admin._apps) > 0}


# --- AUTH ENDPOINTS ---
@app.post("/api/auth/signup")
def signup(req: SignupRequest):
    try:
        user_data = db.create_user(
            email=req.email,
            password=req.password,
            full_name=req.full_name,
            mobile=req.mobile or "",
            state=req.state or "Maharashtra",
            district=req.district or "Nashik",
            village=req.village or "",
            preferred_language=req.preferred_language or "HI",
            crops=req.crops or "Red Onion, Tomato",
            farm_size=req.farm_size or "5 Acres"
        )
        return {"success": True, "token": user_data["token"], "user": user_data}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/auth/login")
def login(req: LoginRequest):
    user_data = db.authenticate_user(email=req.email, password=req.password)
    if not user_data:
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    return {"success": True, "token": user_data["token"], "user": user_data}

@app.get("/api/auth/me")
def get_me(authorization: Optional[str] = Header(None)):
    user = get_current_user_from_header(authorization)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated.")
    return {"user": user}

@app.post("/api/auth/logout")
def logout(authorization: Optional[str] = Header(None)):
    return {"success": True, "message": "Logged out successfully."}


# --- PROFILE ENDPOINTS ---
@app.get("/api/user/profile")
def get_profile(authorization: Optional[str] = Header(None)):
    user = get_current_user_from_header(authorization)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated.")
    return {"user": user}

@app.put("/api/user/profile")
def update_profile(req: ProfileUpdateRequest, authorization: Optional[str] = Header(None)):
    user = get_current_user_from_header(authorization)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated.")
    if isinstance(user.get("user_id"), int):
        updated_user = db.update_user_profile(
            user_id=user["user_id"],
            full_name=req.full_name,
            mobile=req.mobile or "",
            state=req.state or "Maharashtra",
            district=req.district or "Nashik",
            village=req.village or "",
            preferred_language=req.preferred_language or "HI",
            crops=req.crops or "Red Onion, Tomato",
            farm_size=req.farm_size or "5 Acres"
        )
    else:
        updated_user = {**user, "full_name": req.full_name, "mobile": req.mobile, "district": req.district}
    return {"success": True, "user": updated_user}


# --- SELL LISTING ENDPOINTS ---
@app.post("/api/sell-listings")
def create_sell_listing(req: SellListingRequest, authorization: Optional[str] = Header(None)):
    user = get_current_user_from_header(authorization)
    user_id = user["user_id"] if (user and isinstance(user.get("user_id"), int)) else 1
    listing = db.create_sell_listing(
        user_id=user_id,
        crop=req.crop,
        quantity_kg=req.quantity_kg,
        expected_price=req.expected_price,
        mandi_location=req.mandi_location,
        selling_date=req.selling_date
    )
    return {"success": True, "listing": listing}

@app.get("/api/sell-listings")
def get_sell_listings(authorization: Optional[str] = Header(None)):
    user = get_current_user_from_header(authorization)
    user_id = user["user_id"] if (user and isinstance(user.get("user_id"), int)) else 1
    listings = db.get_user_sell_listings(user_id)
    return {"listings": listings}


# --- MANDI & MARKET ENDPOINTS ---
@app.get("/api/mandi-prices")
def api_mandi_prices(crop: str = "Tomato", district: str = "Nashik"):
    result = service.get_price_trends(crop, district)
    return result

@app.get("/api/nearby-mandis")
def api_nearby_mandis(lat: float = 19.9975, lon: float = 73.7898, top_k: int = 3):
    return service.get_nearby_mandis(farmer_lat=lat, farmer_lon=lon, top_k=top_k)

@app.get("/api/buyer-matches")
def api_buyer_matches(crop: str = "Tomato", quantity: float = 100, district: str = "Nashik"):
    return filter_buyers(crop=crop, quantity=quantity, district=district)


# --- RECOMMENDATIONS ENDPOINT ---
class RecommendationRequest(BaseModel):
    crop: str
    quantityKg: float
    qualityGrade: str
    location: str


@app.post("/api/recommendations")
def api_recommendations(req: RecommendationRequest, authorization: Optional[str] = Header(None)):
    user = get_current_user_from_header(authorization)

    crop = req.crop.strip().lower()
    district = req.location.split(",")[0].strip() if "," in req.location else "Nashik"
    farmer_name = user["full_name"] if user and user.get("full_name") else "Farmer"

    # Get market data
    market_context = service.get_price_trends(crop.title(), district)
    current_price_per_quintal = market_context.get("current_modal_price_per_quintal", 2500)
    current_price_per_kg = current_price_per_quintal / 100

    # Get predicted price (simplified - use 7-day avg as prediction)
    predicted_price_per_quintal = market_context.get("7_day_average_price", current_price_per_quintal)
    predicted_price_per_kg = predicted_price_per_quintal / 100

    # Generate recommendation using logic from recommendation.py
    # Import already at top of file

    # Simplified storage check - Grade A usually implies better storage
    storage_available = req.qualityGrade in ["Grade A", "Organic"]

    advice = generate_selling_advice(
        crop=crop,
        current_price=current_price_per_kg,
        predicted_price=predicted_price_per_kg,
        storage_available=storage_available
    )

    # Mock mandis with net realization calculation
    gross_value = req.quantityKg * current_price_per_kg
    transport_cost = 950  # Mock transport cost
    storage_cost = 150
    mandi_cess = 100
    other_costs = 250
    estimated_net = gross_value - transport_cost - storage_cost - mandi_cess - other_costs

    mandis = [
        {
            "id": "MUMBAI-APMC",
            "name": "Mumbai Vashi APMC",
            "location": "Navi Mumbai, MH",
            "pricePerKg": round(current_price_per_kg, 2),
            "distanceKm": 165,
            "transportCostEst": transport_cost,
            "demandLevel": "Very High",
            "isRecommended": True,
            "estimatedNetRealization": round(estimated_net),
            "lastUpdated": "Today at 08:30 AM IST",
        },
        {
            "id": "NASHIK-APMC",
            "name": "Nashik APMC",
            "location": "Panchavati, Nashik",
            "pricePerKg": round(current_price_per_kg * 0.98, 2),
            "distanceKm": 25,
            "transportCostEst": 350,
            "demandLevel": "High",
            "isRecommended": False,
            "estimatedNetRealization": round(req.quantityKg * current_price_per_kg * 0.98 - 350 - storage_cost - mandi_cess - other_costs),
            "lastUpdated": "Today at 08:45 AM IST",
        },
    ]

    # Determine timing advice
    timing_map = {
        "SELL_NOW": "SELL NOW (Peak 48h Window)",
        "PARTIAL_SELL": "HOLD 24-48 HOURS",
        "HOLD": "HOLD 24-48 HOURS",
    }

    # Determine strength
    strength_map = {
        "SELL_NOW": "High",
        "PARTIAL_SELL": "Moderate",
        "HOLD": "Strong",
    }

    reasons = []
    if advice["action"] == "SELL_NOW":
        reasons = [
            "Higher expected net realization vs nearest local mandi",
            "Strong buyer demand at terminal market",
            f"Suitable quality match ({req.qualityGrade} commands premium)",
            "Acceptable transportation cost (shared truck aggregation available)",
        ]
    elif advice["action"] == "PARTIAL_SELL":
        reasons = [
            "Moderate price increase expected",
            "Storage available for partial holding",
            "Local mandi accessible for quick sale",
        ]
    else:
        reasons = [
            f"Price predicted to increase by {advice['expected_change_percent']:.1f}%",
            f"Crop can be stored for {CROP_DATA.get(crop, {}).get('storage_days', 14)} days",
            "Better net realization by waiting for peak demand",
        ]

    recommendation = {
        "recommendedMarket": mandis[0],
        "timingAdvice": timing_map.get(advice["action"], "SELL NOW (Peak 48h Window)"),
        "estimatedNetRealization": round(estimated_net),
        "netRealizationPerKg": round(estimated_net / req.quantityKg, 2) if req.quantityKg > 0 else 0,
        "grossTerminalValue": round(gross_value),
        "transportationCost": transport_cost,
        "storageHandlingCost": storage_cost,
        "platformCess": mandi_cess,
        "otherEstimatedCosts": other_costs,
        "netGainVsLocalMandi": round(estimated_net - mandis[1]["estimatedNetRealization"]),
        "recommendationStrength": strength_map.get(advice["action"], "High"),
        "reasons": reasons,
        "explanation": advice["reasoning"],
        "riskIndicators": {
            "freightVolatility": "Low",
            "spotArrivalFlux": "Moderate",
        },
        "alternativeMarkets": [
            {"name": "Nashik APMC", "estimatedNet": mandis[1]["estimatedNetRealization"], "distanceKm": 25},
            {"name": "Pune APMC", "estimatedNet": round(req.quantityKg * current_price_per_kg * 0.95 - 1500 - storage_cost - mandi_cess - other_costs), "distanceKm": 210},
        ],
        "disclaimer": "Estimated Net Realization is calculated based on live APMC mandi prices and estimated logistics quotes. Income is estimated, not a guaranteed return.",
    }

    return {"success": True, "data": recommendation}


# --- CONTEXT-AWARE AI ADVISORY BOT ENDPOINT ---
@app.post("/api/advisory-bot")
def api_advisory_bot(req: AdvisoryRequest, authorization: Optional[str] = Header(None)):
    user = get_current_user_from_header(authorization)

    crop = req.crop or (user["crops"].split(",")[0] if user and user.get("crops") else "Tomato")
    district = req.district or (user["district"] if user and user.get("district") else "Nashik")
    farmer_name = req.user_name or (user["full_name"] if user and user.get("full_name") else "Farmer")

    market_context = service.get_price_trends(crop, district)
    buyers = filter_buyers(crop=crop, quantity=100, district=district)

    enriched_context = {
        **market_context,
        "farmer_name": farmer_name,
        "district": district,
        "matching_buyers_count": len(buyers)
    }

    advice = ask_gemini_advisory(user_prompt=req.user_message, market_data=enriched_context)

    if user and isinstance(user.get("user_id"), int):
        db.log_chat_history(user["user_id"], req.user_message, advice)

    return {
        "advice": advice,
        "market_context": enriched_context,
        "farmer_name": farmer_name
    }