from flask import Flask, request, jsonify
from flask_cors import CORS
from huggingface_hub import InferenceClient
import insightface
from insightface.app import FaceAnalysis
import cv2
import numpy as np
import base64
import os
from io import BytesIO
from PIL import Image

app = Flask(__name__)
CORS(app)

# Initialize Hugging Face for AI generation
HF_TOKEN = os.environ.get("HF_TOKEN")
if HF_TOKEN:
    client = InferenceClient(model="black-forest-labs/FLUX.1-schnell", token=HF_TOKEN)
else:
    client = None
    print("⚠️ HF_TOKEN not set, AI generation disabled")

# Initialize InsightFace for face swapping
print("🔄 Loading face detection models...")
face_app = FaceAnalysis(name='buffalo_l', providers=['CPUExecutionProvider'])
face_app.prepare(ctx_id=0, det_size=(640, 640))

print("🔄 Loading face swapper model...")
model_path = os.path.expanduser('~/.insightface/models/inswapper_128.onnx')
swapper = insightface.model_zoo.get_model(model_path, providers=['CPUExecutionProvider'])
print("✅ Models loaded successfully!")

def base64_to_image(base64_str):
    img_data = base64.b64decode(base64_str.split(',')[1])
    img = Image.open(BytesIO(img_data))
    return cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR)

def image_to_base64(img):
    img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    pil_img = Image.fromarray(img_rgb)
    buffered = BytesIO()
    pil_img.save(buffered, format="JPEG")
    return f"data:image/jpeg;base64,{base64.b64encode(buffered.getvalue()).decode()}"

def generate_ai_image(prompt):
    if not client:
        return None
    try:
        image = client.text_to_image(prompt)
        buffered = BytesIO()
        image.save(buffered, format="JPEG")
        img_str = base64.b64encode(buffered.getvalue()).decode()
        return f"data:image/jpeg;base64,{img_str}"
    except Exception as e:
        print(f"AI generation error: {e}")
        return None

@app.route("/api/generate-ai", methods=["POST"])
def generate_ai():
    try:
        data = request.json
        
        # Mode 1: Generate AI image + face swap
        if 'prompt' in data and 'sourceImage' in data:
            print(f"🎨 Generating AI image: {data['prompt']}")
            ai_image_b64 = generate_ai_image(data['prompt'])
            
            if not ai_image_b64:
                return jsonify({"error": "AI generation failed"}), 500
            
            print("🔄 Swapping face onto AI image...")
            source_img = base64_to_image(data['sourceImage'])
            target_img = base64_to_image(ai_image_b64)
            
            source_faces = face_app.get(source_img)
            target_faces = face_app.get(target_img)
            
            if not source_faces:
                return jsonify({"error": "No face in reference"}), 400
            
            if target_faces:
                result = target_img.copy()
                for target_face in target_faces:
                    result = swapper.get(result, target_face, source_faces[0], paste_back=True)
                print("✅ Face swap complete!")
                return jsonify({"image": image_to_base64(result)})
            else:
                print("⚠️ No face in AI image, returning original")
                return jsonify({"image": ai_image_b64})
        
        # Mode 2: Just face swap (backward compatibility)
        elif 'sourceImage' in data and 'targetImage' in data:
            source_img = base64_to_image(data['sourceImage'])
            target_img = base64_to_image(data['targetImage'])
            
            source_faces = face_app.get(source_img)
            target_faces = face_app.get(target_img)
            
            if not source_faces or not target_faces:
                return jsonify({"error": "No face detected"}), 400
            
            result = target_img.copy()
            for target_face in target_faces:
                result = swapper.get(result, target_face, source_faces[0], paste_back=True)
            
            return jsonify({"image": image_to_base64(result)})
        
        # Mode 3: Just AI generation (old mode)
        elif 'prompt' in data:
            ai_image = generate_ai_image(data['prompt'])
            if ai_image:
                return jsonify({"image": ai_image})
            return jsonify({"error": "AI generation failed"}), 500
        
        return jsonify({"error": "Invalid request"}), 400
    
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        return jsonify({"error": str(e)}), 500

@app.route("/api/health")
def health():
    return jsonify({"status": "ok"})

if __name__ == "__main__":
    print("🚀 Starting AI + Face Swap API on port 5000...")
    app.run(debug=True, port=5000)