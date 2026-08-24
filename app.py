from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from deepface import DeepFace
import numpy as np
import base64
import cv2
from datetime import datetime

app = Flask(__name__)
CORS(app) 

# Connect to MongoDB
client = MongoClient('mongodb://localhost:27017/')
db = client['attendance_system']
students_collection = db['students']
attendance_logs = db['attendance_logs']

def process_base64_image(base64_string):
    """Decodes the React image into OpenCV format"""
    encoded_data = base64_string.split(',')[1]
    nparr = np.frombuffer(base64.b64decode(encoded_data), np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    return img

def get_cosine_distance(a, b):
    """Mathematical formula to compare two face encodings"""
    a = np.array(a)
    b = np.array(b)
    return 1 - np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))

@app.route('/api/register-face', methods=['POST'])
def register_face():
    data = request.json
    student_id = data.get('studentId')
    images = data.get('images')

    if not student_id or not images:
        return jsonify({"error": "Missing data"}), 400

    print(f"Processing 10 images for Student ID: {student_id} using DeepFace...")
    known_encodings = []

    for idx, img_str in enumerate(images):
        img = process_base64_image(img_str)
        cv2.imwrite(f"debug_image_{idx}.jpg", img)
        try:
            # Extract face embedding using Google's Facenet (creates a 128-d array)
            result = DeepFace.represent(img_path=img, model_name="Facenet", enforce_detection=True, detector_backend="mtcnn")
            if result and len(result) > 0:
                known_encodings.append(result[0]["embedding"])
                print(f"Face encoded in image {idx+1}/10")
        except ValueError:
            print(f"Warning: No face detected in image {idx+1}/10")

    if not known_encodings:
        return jsonify({"error": "No faces could be detected. Try again in better lighting."}), 400

    # Average the encodings for higher accuracy
    average_encoding = np.mean(known_encodings, axis=0).tolist()

    students_collection.insert_one({
        "student_id": student_id,
        "face_encoding": average_encoding
    })
    print("AI Encoding successfully saved to MongoDB!")
    
    return jsonify({"message": "Registration successful"}), 200

@app.route('/api/verify-face', methods=['POST'])
def verify_face():
    data = request.json
    image_str = data.get('image')

    if not image_str:
        return jsonify({"error": "No image provided"}), 400

    # Convert image and forcefully save a copy
    img = process_base64_image(image_str)
    cv2.imwrite("scanner_debug.jpg", img)
    print("DEBUG: Just saved scanner_debug.jpg to the folder!")

    try:
        live_result = DeepFace.represent(img_path=img, model_name="Facenet", enforce_detection=True, detector_backend="mtcnn")
        live_encoding = live_result[0]["embedding"]
    except ValueError:
        return jsonify({"status": "no_face", "message": "Looking for face..."}), 200

    students = list(students_collection.find({}))
    if not students:
        return jsonify({"status": "error", "message": "No students registered yet."}), 400

    best_match_id = None
    min_distance = 0.40 

    for student in students:
        db_encoding = student['face_encoding']
        from numpy import dot, array
        from numpy.linalg import norm
        a = array(live_encoding)
        b = array(db_encoding)
        distance = 1 - dot(a, b) / (norm(a) * norm(b))
        
        if distance < min_distance:
            min_distance = distance
            best_match_id = student['student_id']

    if best_match_id:
        attendance_logs.insert_one({
            "student_id": best_match_id,
            "timestamp": datetime.now(),
            "status": "Present"
        })
        return jsonify({"status": "success", "message": f"Welcome, {best_match_id}! Marked Present."}), 200

    return jsonify({"status": "unknown", "message": "Face not recognized."}), 200
@app.route('/api/logs', methods=['GET'])
def get_logs():
    try:
        # Fetch all logs from MongoDB and sort by timestamp (-1 means newest first)
        logs = list(attendance_logs.find().sort('timestamp', -1))
        
        formatted_logs = []
        for log in logs:
            formatted_logs.append({
                "id": str(log['_id']),
                "student_id": log['student_id'],
                # Format the date so it looks clean in the React table
                "timestamp": log['timestamp'].strftime("%Y-%m-%d %I:%M %p"),
                "status": log['status']
            })
            
        return jsonify(formatted_logs), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(port=5000, debug=True)