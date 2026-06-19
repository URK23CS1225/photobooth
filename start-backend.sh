#!/bin/bash

echo "🚀 Starting DV AI Photobooth Backend..."
echo ""
echo "⚠️  IMPORTANT: Set your Hugging Face token first!"
echo "   Get it from: https://huggingface.co/settings/tokens"
echo "   Then run: export HF_TOKEN='your_token_here'"
echo ""

cd backend
python3 ai_generator.py
