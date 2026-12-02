from flask import Flask, render_template, request, jsonify
import tensorflow as tf
from tensorflow.keras.preprocessing import image
import numpy as np
import os
import uuid
import base64
import binascii
import io
import re
import hmac

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, 'static', 'uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app = Flask(__name__, static_folder=os.path.join(BASE_DIR, 'static'), template_folder=os.path.join(BASE_DIR, 'templates'))
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 7 * 1024 * 1024

# Load the trained bone fracture classification model
MODEL_PATH = os.path.join(BASE_DIR, 'fracture_classification_model.h5')
print(f"Loading bone fracture model from {MODEL_PATH}...")
model = tf.keras.models.load_model(MODEL_PATH)
print("Bone fracture model loaded successfully!")

# Prediction function
def predict_fracture(img_path):
    img = image.load_img(img_path, target_size=(180, 180))
    img_array = image.img_to_array(img)
    img_array = np.expand_dims(img_array, axis=0)
    img_array /= 255.0

    prediction = float(model.predict(img_array)[0][0])

    if prediction > 0.5:
        confidence = round(prediction * 100, 2)
        return {
            "isFractured": False,
            "prediction": "not fractured",
            "label": "NORMAL (NO FRACTURE)",
            "confidence": confidence,
            "confidencePercentage": f"{confidence}%",
            "rawScore": prediction
        }
    else:
        confidence = round((1.0 - prediction) * 100, 2)
        return {
            "isFractured": True,
            "prediction": "fractured",
            "label": "FRACTURE DETECTED",
            "confidence": confidence,
            "confidencePercentage": f"{confidence}%",
            "rawScore": prediction
        }

# Health Check Route
@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        "status": "healthy",
        "service": "MedInfera Bone Fracture Detection AI",
        "modelLoaded": model is not None,
        "inputShape": [180, 180, 3]
    })

# REST API Prediction Route
@app.route('/predict', methods=['POST'])
@app.route('/api/predict', methods=['POST'])
def predict_api():
    configured_key = os.environ.get('FRACTURE_AI_API_KEY', '')
    supplied_key = request.headers.get('X-API-Key', '')
    if not configured_key or not hmac.compare_digest(supplied_key, configured_key):
        return jsonify({"success": False, "message": "Unauthorized"}), 401

    try:
        file = request.files.get('file') or request.files.get('image')
        if file and file.filename != '':
            image_bytes = file.read(5 * 1024 * 1024 + 1)
        else:
            payload = request.get_json(silent=True) or {}
            image_data = payload.get('image', '') if isinstance(payload, dict) else ''
            if not isinstance(image_data, str):
                return jsonify({"success": False, "message": "A base64 PNG or JPEG image is required"}), 400
            match = re.fullmatch(r'data:image/(?:png|jpeg);base64,([A-Za-z0-9+/]+={0,2})', image_data)
            if not match:
                return jsonify({"success": False, "message": "A base64 PNG or JPEG image is required"}), 400
            image_bytes = base64.b64decode(match.group(1), validate=True)

        if not image_bytes or len(image_bytes) > 5 * 1024 * 1024:
            return jsonify({"success": False, "message": "Image must be no larger than 5 MB"}), 400

        result = predict_fracture(io.BytesIO(image_bytes))
        return jsonify({"success": True, "data": result})
    except (binascii.Error, ValueError, OSError):
        return jsonify({"success": False, "message": "Image could not be decoded"}), 400
    except Exception:
        app.logger.exception("Fracture analysis failed")
        return jsonify({"success": False, "message": "Fracture analysis failed"}), 500

# Web UI Route (Preserved from original)
@app.route('/', methods=['GET', 'POST'])
def upload_file():
    if request.method == 'POST':
        if 'file' not in request.files:
            return 'No file part'
        file = request.files['file']
        if file.filename == '':
            return 'No selected file'
        if file:
            filename = file.filename
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(filepath)
            result = predict_fracture(filepath)
            image_url = os.path.join('uploads', filename)
            return render_template('upload.html', prediction=result['prediction'], image_url=image_url)
    return render_template('upload.html', prediction=None, image_url=None)

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5001))
    print(f"Starting Bone Fracture AI Microservice on port {port}...")
    app.run(host=os.environ.get('FRACTURE_AI_HOST', '127.0.0.1'), port=port, debug=False)
