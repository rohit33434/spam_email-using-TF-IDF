import os
import pickle

import tensorflow as tf
from flask import Flask, jsonify, request
from flask_cors import CORS

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

app = Flask(__name__)
CORS(app)

_model_path = os.path.join(BASE_DIR, "spam_model.h5")
_vectorizer_path = os.path.join(BASE_DIR, "vectorizer.pkl")

model = tf.keras.models.load_model(_model_path, compile=False)

with open(_vectorizer_path, "rb") as f:
    vectorizer = pickle.load(f)


@app.route("/")
def home():
    return "Spam Detection API is running"


@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json()

        if not data or "message" not in data:
            return jsonify({"error": "Message is required"}), 400

        message = data["message"]

        vector = vectorizer.transform([message]).toarray()

        prediction = model.predict(vector, verbose=0)

        prob = float(prediction[0][0])
        result = "Spam" if prob > 0.5 else "Ham"

        return jsonify(
            {
                "prediction": result,
                "confidence": prob,
            }
        )

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5001)
