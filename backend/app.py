from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# In-memory storage
posts = []

# Simple auth
VALID_EMAIL = "test@test.com"
VALID_PASSWORD = "1234"
TOKEN = "test-token"

@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    if data.get("email") == VALID_EMAIL and data.get("password") == VALID_PASSWORD:
        return jsonify({"token": TOKEN}), 200
    return jsonify({"message": "Invalid credentials"}), 401

@app.route("/api/logout", methods=["POST"])
def logout():
    return jsonify({"message": "Logged out"}), 200

@app.route("/api/posts", methods=["POST"])
def add_post():
    auth = request.headers.get("Authorization", "")
    if auth != f"Bearer {TOKEN}":
        return jsonify({"message": "Unauthorized"}), 401
    data = request.get_json() or {}
    text = (data.get("text") or "").strip()
    if not text:
        return jsonify({"message": "Empty post"}), 400
    post = {"id": len(posts) + 1, "text": text}
    posts.append(post)
    return jsonify(post), 201

@app.route("/api/posts", methods=["GET"])
def get_posts():
    return jsonify(posts), 200

if __name__ == "__main__":
    # Run: python app.py
    app.run(host="0.0.0.0", port=5000, debug=True)
