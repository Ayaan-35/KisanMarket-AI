import os
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline


class PricePredictor:
    def __init__(self, csv_path: str):
        self.csv_path = csv_path
        self.model = None
        self.df = None
        self._load_and_train()

    def _load_and_train(self):
        if not os.path.exists(self.csv_path):
            raise FileNotFoundError(f"Dataset not found at: {self.csv_path}")

        df = pd.read_csv(self.csv_path)
        df['date'] = pd.to_datetime(df['date'])
        df['crop'] = df['crop'].astype(str).str.strip().str.title()
        df['district'] = df['district'].astype(str).str.strip().str.title()
        df['modal_price'] = pd.to_numeric(df['modal_price'], errors='coerce')
        df = df.dropna(subset=['modal_price', 'date']).sort_values(['crop', 'district', 'date'])

        features = []
        for (c, d), group in df.groupby(['crop', 'district']):
            grp = group.copy()
            grp['lag_1'] = grp['modal_price'].shift(1)
            grp['lag_2'] = grp['modal_price'].shift(2)
            grp['rolling_mean_3'] = grp['modal_price'].rolling(window=3).mean().shift(1)
            grp['day_of_week'] = grp['date'].dt.dayofweek
            grp['month'] = grp['date'].dt.month
            features.append(grp)

        engineered_df = pd.concat(features, ignore_index=True).dropna()
        self.df = engineered_df

        if len(engineered_df) < 5:
            self.model = None
            return

        feature_cols = ['crop', 'district', 'lag_1', 'lag_2', 'rolling_mean_3', 'day_of_week', 'month']
        X = engineered_df[feature_cols]
        y = engineered_df['modal_price']

        preprocessor = ColumnTransformer(
            transformers=[
                ('cat', OneHotEncoder(handle_unknown='ignore'), ['crop', 'district'])
            ],
            remainder='passthrough'
        )

        self.model = Pipeline([
            ('prep', preprocessor),
            ('regressor', RandomForestRegressor(n_estimators=50, random_state=42))
        ])
        self.model.fit(X, y)

    def predict_future_price(self, crop: str, district: str, days_ahead: int = 3) -> dict:
        clean_crop = crop.strip().title()
        clean_district = district.strip().title()

        subset = self.df[
            (self.df['crop'] == clean_crop) & (self.df['district'] == clean_district)
        ].sort_values('date')

        if subset.empty:
            return {
                "error": f"No historical records found for {clean_crop} in {clean_district}."
            }

        latest_record = subset.iloc[-1]
        current_price = float(latest_record['modal_price'])
        recent_prices = subset['modal_price'].tail(3).tolist()

        if self.model is not None and len(recent_prices) >= 2:
            lag_1 = recent_prices[-1]
            lag_2 = recent_prices[-2]
            rolling_mean = np.mean(recent_prices)
            future_date = latest_record['date'] + pd.Timedelta(days=days_ahead)

            input_data = pd.DataFrame([{
                'crop': clean_crop,
                'district': clean_district,
                'lag_1': lag_1,
                'lag_2': lag_2,
                'rolling_mean_3': rolling_mean,
                'day_of_week': future_date.dayofweek,
                'month': future_date.month
            }])

            pred_price = round(float(self.model.predict(input_data)[0]), 2)
        else:
            pred_price = round(current_price * 1.02, 2)

        change_pct = round(((pred_price - current_price) / current_price) * 100, 2)
        trend = "Upward" if pred_price >= current_price else "Downward"

        return {
            "crop": clean_crop,
            "district": clean_district,
            "current_price": current_price,
            "predicted_price": pred_price,
            "forecast_days": days_ahead,
            "expected_change_percent": change_pct,
            "forecast_trend": trend
        }


# --- Automatic path resolution ---
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
CSV_PATH = os.path.join(CURRENT_DIR, "mandi_data.csv")
if not os.path.exists(CSV_PATH):
    # Look one folder up in the parent Hackathon folder
    CSV_PATH = os.path.join(os.path.dirname(CURRENT_DIR), "mandi_data.csv")

predictor_service = PricePredictor(CSV_PATH)


def predict_future_price(crop: str, district: str, days_ahead: int = 3) -> dict:
    return predictor_service.predict_future_price(crop, district, days_ahead)


if __name__ == "__main__":
    print("--- Running Price Predictor Test ---")
    result = predict_future_price("Tomato", "Pune", days_ahead=3)
    import pprint
    pprint.pprint(result)