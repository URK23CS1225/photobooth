#!/bin/bash

echo "🎀 Setting up AI Magic Strip for DV Photobooth..."
echo ""

# Create models directory
echo "📁 Creating models directory..."
mkdir -p public/models

# Download face-api models
echo "⬇️  Downloading face-api.js models..."
cd public/models

echo "  → Downloading tiny face detector..."
curl -O https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/tiny_face_detector_model-weights_manifest.json
curl -O https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/tiny_face_detector_model-shard1

echo "  → Downloading age-gender model..."
curl -O https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/age_gender_model-weights_manifest.json
curl -O https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/age_gender_model-shard1

cd ../..

# Install npm dependencies
echo ""
echo "📦 Installing npm dependencies..."
npm install face-api.js

# Install Python dependencies
echo ""
echo "🐍 Installing Python dependencies..."
cd backend
pip install -r requirements.txt
cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "⚠️  IMPORTANT: You still need to:"
echo "   1. Get your Hugging Face token from: https://huggingface.co/settings/tokens"
echo "   2. Set it: export HF_TOKEN='your_token_here'"
echo "   3. Add <MagicAIStrip videoRef={videoRef} /> to your App.js"
echo ""
echo "Then run:"
echo "   Terminal 1: cd backend && python ai_generator.py"
echo "   Terminal 2: npm start"
echo ""
echo "🎀✨ Happy AI photo booth-ing!"
