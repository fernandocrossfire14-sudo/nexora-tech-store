from flask import Flask, render_template, jsonify
import json
from pathlib import Path

app = Flask(__name__)
ROOT = Path(__file__).resolve().parent

@app.get("/")
def home():
    return render_template("index.html")

@app.get("/api/products")
def get_products():
    with open(ROOT / "products.json", encoding="utf-8") as f:
        return jsonify(json.load(f))

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
