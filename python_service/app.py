import os
import pickle
import numpy as np
import face_recognition
from flask import Flask, request, jsonify
from flask_cors import CORS
import base64
import cv2

app = Flask(__name__)
CORS(app)

FACE_DATA_DIR = "face_data"
if not os.path.exists(FACE_DATA_DIR):
    os.makedirs(FACE_DATA_DIR)

def get_face_encoding_from_base64(image_base64):
    try:
        # Decode base64 string to image
        if ',' in image_base64:
            image_base64 = image_base64.split(',')[1]
        
        nparr = np.frombuffer(base64.b64decode(image_base64), np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        rgb_img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        
        # Detect faces and get encodings
        face_locations = face_recognition.face_locations(rgb_img)
        if not face_locations:
            return None
        
        face_encodings = face_recognition.face_encodings(rgb_img, face_locations)
        if not face_encodings:
            return None
            
        return face_encodings[0]
    except Exception as e:
        print(f"Error processing image: {e}")
        return None

@app.route('/register', methods=['POST'])
def register_face():
    data = request.json
    teacher_id = data.get('teacherId')
    images = data.get('images', []) # Expecting an array of base64 strings

    if not teacher_id or not images:
        return jsonify({"error": "Missing teacherId or images"}), 400

    encodings = []
    for img_base64 in images:
        encoding = get_face_encoding_from_base64(img_base64)
        if encoding is not None:
            encodings.append(encoding)

    if not encodings:
        return jsonify({"error": "No faces found in the provided images"}), 400

    # Average the encodings if multiple
    avg_encoding = np.mean(encodings, axis=0)

    # Save encoding
    filepath = os.path.join(FACE_DATA_DIR, f"{teacher_id}.pkl")
    with open(filepath, "wb") as f:
        pickle.dump(avg_encoding, f)

    return jsonify({"message": "Face registered successfully", "teacherId": teacher_id})

@app.route('/recognize', methods=['POST'])
def recognize_face():
    data = request.json
    image_base64 = data.get('image')

    if not image_base64:
        return jsonify({"error": "Missing image data"}), 400

    unknown_encoding = get_face_encoding_from_base64(image_base64)
    if unknown_encoding is None:
        return jsonify({"error": "No face found"}), 400

    # Load all registered faces
    known_encodings = []
    known_teacher_ids = []

    for filename in os.listdir(FACE_DATA_DIR):
        if filename.endswith(".pkl"):
            filepath = os.path.join(FACE_DATA_DIR, filename)
            with open(filepath, "rb") as f:
                encoding = pickle.load(f)
                known_encodings.append(encoding)
                known_teacher_ids.append(filename.replace(".pkl", ""))

    if not known_encodings:
        return jsonify({"error": "No registered faces found in database"}), 404

    # Compare faces
    matches = face_recognition.compare_faces(known_encodings, unknown_encoding, tolerance=0.5)
    face_distances = face_recognition.face_distance(known_encodings, unknown_encoding)
    
    best_match_index = np.argmin(face_distances)
    if matches[best_match_index]:
        matched_teacher_id = known_teacher_ids[best_match_index]
        return jsonify({
            "message": "Face recognized",
            "teacherId": matched_teacher_id,
            "confidence": 1 - face_distances[best_match_index]
        })

    return jsonify({"error": "Face not recognized"}), 401

if __name__ == '__main__':
    app.run(port=5001, debug=True)
