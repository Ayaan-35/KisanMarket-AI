import os
import sys

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
if CURRENT_DIR not in sys.path:
    sys.path.append(CURRENT_DIR)

from predictor import predict_future_price
from recommendation import generate_selling_advice
from matcher import rank_buyers, evaluate_model_performance


def run_farmer_ml_engine(
    crop: str,
    district: str,
    farmer_quantity: float,
    buyer_candidates: list[dict],
    days_ahead: int = 3
) -> dict:
    forecast = predict_future_price(crop=crop, district=district, days_ahead=days_ahead)
    current_price = forecast.get("current_price", 0.0)
    predicted_price = forecast.get("predicted_price", current_price)

    recommendation = generate_selling_advice(
    crop=crop,
    current_price=current_price,
    predicted_price=predicted_price,
    storage_available=False
)

    ranked_buyers = rank_buyers(
        buyer_list=buyer_candidates,
        farmer_qty=farmer_quantity
    )

    return {
        "price_forecast": forecast,
        "recommendation": recommendation,
        "ranked_buyers": ranked_buyers
    }


if __name__ == "__main__":
    print("--- Running AI/ML Unified Pipeline Test ---")
    mock_buyers = [
        {"buyer_id": "B1", "name": "Sahyadri Agro", "distance_km": 15.0, "required_qty": 500, "rating": 4.8},
        {"buyer_id": "B2", "name": "Maha Krishi Co", "distance_km": 120.0, "required_qty": 200, "rating": 2.5},
        {"buyer_id": "B3", "name": "Greenfield Exports", "distance_km": 45.0, "required_qty": 300, "rating": 4.0}
    ]

    result = run_farmer_ml_engine(
        crop="Tomato",
        district="Pune",
        farmer_quantity=300.0,
        buyer_candidates=mock_buyers,
        days_ahead=3
    )

    import pprint
    pprint.pprint(result)