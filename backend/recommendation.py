# ============================================================
# PART 2: RECOMMENDATION & SELL-TIMING LOGIC
# ============================================================

# Crop storage and perishability information
CROP_DATA = {

    "tomato": {
        "perishability": 0.95,
        "storage_days": 2
    },

    "onion": {
        "perishability": 0.30,
        "storage_days": 60
    },

    "soybean": {
        "perishability": 0.15,
        "storage_days": 90
    },

    "potato": {
        "perishability": 0.45,
        "storage_days": 30
    },

    "wheat": {
        "perishability": 0.10,
        "storage_days": 180
    },

    "rice": {
        "perishability": 0.10,
        "storage_days": 180
    },

    "maize": {
        "perishability": 0.20,
        "storage_days": 120
    },

    "banana": {
        "perishability": 0.90,
        "storage_days": 3
    }
}


def generate_selling_advice(
    crop: str,
    current_price: float,
    predicted_price: float,
    storage_available: bool = False
) -> dict:

    """
    Generate a selling recommendation.

    Inputs:
        crop               -> crop name
        current_price      -> current mandi price
        predicted_price    -> predicted future price
        storage_available  -> True / False

    Returns:
        action
        recommendation_score
        confidence_score
        expected_change_percent
        reasoning
    """

    # --------------------------------------------------------
    # 1. Clean crop name
    # --------------------------------------------------------

    crop = crop.strip().lower()


    # --------------------------------------------------------
    # 2. Validate crop
    # --------------------------------------------------------

    if crop not in CROP_DATA:

        return {
            "action": "SELL_NOW",
            "recommendation_score": 0,
            "confidence_score": 0,
            "expected_change_percent": 0,
            "reasoning": (
                f"Crop '{crop}' is not supported by the "
                "recommendation system."
            )
        }


    # --------------------------------------------------------
    # 3. Validate price
    # --------------------------------------------------------

    if current_price <= 0:

        return {
            "action": "SELL_NOW",
            "recommendation_score": 0,
            "confidence_score": 0,
            "expected_change_percent": 0,
            "reasoning": "Current price must be greater than zero."
        }


    if predicted_price < 0:

        return {
            "action": "SELL_NOW",
            "recommendation_score": 0,
            "confidence_score": 0,
            "expected_change_percent": 0,
            "reasoning": "Predicted price cannot be negative."
        }


    # --------------------------------------------------------
    # 4. Get crop information
    # --------------------------------------------------------

    crop_info = CROP_DATA[crop]

    perishability = crop_info["perishability"]

    storage_days = crop_info["storage_days"]


    # --------------------------------------------------------
    # 5. Calculate expected price change
    # --------------------------------------------------------

    price_change = (
        (predicted_price - current_price)
        / current_price
    ) * 100

    price_change = round(price_change, 2)


    # --------------------------------------------------------
    # 6. Price score
    #
    # Higher score = stronger reason to HOLD
    # --------------------------------------------------------

    if price_change <= -10:
        price_score = 0

    elif price_change <= -5:
        price_score = 10

    elif price_change < 0:
        price_score = 25

    elif price_change < 3:
        price_score = 35

    elif price_change < 7:
        price_score = 55

    elif price_change < 10:
        price_score = 70

    elif price_change < 15:
        price_score = 85

    else:
        price_score = 100


    # --------------------------------------------------------
    # 7. Perishability score
    #
    # Less perishable = safer to HOLD
    # --------------------------------------------------------

    perishability_score = (
        1 - perishability
    ) * 100


    # --------------------------------------------------------
    # 8. Storage score
    # --------------------------------------------------------

    if storage_available:

        storage_score = 100

    else:

        storage_score = 20


    # --------------------------------------------------------
    # 9. Composite Recommendation Score
    #
    # Price          = 60%
    # Perishability  = 25%
    # Storage        = 15%
    # --------------------------------------------------------

    recommendation_score = (

        price_score * 0.60

        + perishability_score * 0.25

        + storage_score * 0.15

    )

    recommendation_score = round(
        max(0, min(100, recommendation_score)),
        2
    )


    # --------------------------------------------------------
    # 10. Initial decision
    # --------------------------------------------------------

    if recommendation_score <= 35:

        action = "SELL_NOW"

    elif recommendation_score <= 65:

        action = "PARTIAL_SELL"

    else:

        action = "HOLD"


    # --------------------------------------------------------
    # 11. Safety rules
    # --------------------------------------------------------

    # If price is predicted to fall significantly
    if price_change < -5:

        action = "SELL_NOW"


    # Highly perishable crop + no storage
    elif (
        perishability >= 0.80
        and not storage_available
        and price_change < 10
    ):

        action = "SELL_NOW"


    # --------------------------------------------------------
    # 12. Confidence score
    # --------------------------------------------------------

    if action == "SELL_NOW":

        confidence_score = 85

        if price_change < -10:
            confidence_score = 95

        elif perishability >= 0.80 and not storage_available:
            confidence_score = 90


    elif action == "HOLD":

        confidence_score = 75

        if price_change >= 15 and storage_available:
            confidence_score = 95

        elif price_change >= 10:
            confidence_score = 90

        elif price_change >= 7:
            confidence_score = 82


    else:

        confidence_score = 70


    # --------------------------------------------------------
    # 13. Generate reasoning
    # --------------------------------------------------------

    if price_change > 0:

        price_text = (
            f"Price is predicted to increase by "
            f"{price_change:.1f}%"
        )

    elif price_change < 0:

        price_text = (
            f"Price is predicted to decrease by "
            f"{abs(price_change):.1f}%"
        )

    else:

        price_text = "Price is predicted to remain stable"


    if action == "SELL_NOW":

        if price_change < -5:

            reasoning = (
                f"{price_text}. "
                f"Selling now is recommended to reduce "
                f"the risk of a price decline."
            )

        elif perishability >= 0.80 and not storage_available:

            reasoning = (
                f"{price_text}. "
                f"{crop.title()} is highly perishable and "
                f"storage is unavailable. Selling now "
                f"reduces spoilage risk."
            )

        else:

            reasoning = (
                f"{price_text}. "
                f"Selling now is recommended because "
                f"the overall holding risk is high."
            )


    elif action == "PARTIAL_SELL":

        if storage_available:

            reasoning = (
                f"{price_text}. "
                f"Storage is available, so you can hold "
                f"part of the crop for a possible price "
                f"increase while selling the rest now."
            )

        else:

            reasoning = (
                f"{price_text}. "
                f"Storage is unavailable, so sell part now "
                f"and keep the remaining quantity only if "
                f"you can sell it quickly."
            )


    else:

        reasoning = (
            f"{price_text}. "
            f"Holding is recommended because the expected "
            f"price increase may justify waiting. "
            f"Estimated storage period is about "
            f"{storage_days} days."
        )


    # --------------------------------------------------------
    # 14. Return result
    # --------------------------------------------------------

    return {

        "action": action,

        "recommendation_score":
            recommendation_score,

        "confidence_score":
            confidence_score,

        "expected_change_percent":
            price_change,

        "reasoning":
            reasoning
    }