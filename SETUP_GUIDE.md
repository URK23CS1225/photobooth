# AI Magic Strip - Setup Guide 🎀✨

## What You Need From Your Side:

### 1. **Hugging Face API Token** (FREE - 1000 images/month)
   - Go to: https://huggingface.co/settings/tokens
   - Click "New token"
   - Name it: `photobooth-ai`
   - Copy the token (starts with `hf_...`)

### 2. **Install Dependencies**

#### Frontend (React):
```bash
cd /home/lizania-dew-k/workspace/photobooth
npm install face-api.js
```

#### Backend (Python):
```bash
cd backend
pip install -r requirements.txt
```

### 3. **Download Face-API Models**
Create a `public/models` folder and download these files:
```bash
mkdir -p public/models
cd public/models

# Download these 3 files:
wget https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/tiny_face_detector_model-weights_manifest.json
wget https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/tiny_face_detector_model-shard1
wget https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/age_gender_model-weights_manifest.json
wget https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/age_gender_model-shard1
```

Or manually download from: https://github.com/justadudewhohacks/face-api.js/tree/master/weights

---

## Integration Steps:

### Step 1: Update App.js
Add this import at the top:
```javascript
import MagicAIStrip from './components/MagicAIStrip';
```

Find your button section (around line 200-250) and add the AI button:
```javascript
{/* Existing buttons */}
<button onClick={startCapture}>📸 Take Photos</button>

{/* ADD THIS LINE */}
<MagicAIStrip videoRef={videoRef} />

{/* Rest of your buttons */}
```

### Step 2: Set Your HF Token
```bash
# Linux/Mac:
export HF_TOKEN="hf_your_token_here"

# Windows:
set HF_TOKEN=hf_your_token_here
```

Or edit `backend/ai_generator.py` line 11:
```python
HF_TOKEN = "hf_your_token_here"  # Replace with your actual token
```

### Step 3: Start Backend
```bash
cd backend
python ai_generator.py
```
Should see: `🚀 Starting AI Generator API...`

### Step 4: Start Frontend
```bash
cd /home/lizania-dew-k/workspace/photobooth
npm start
```

---

## How to Use:

1. Open photobooth (camera should be active)
2. Click **"✨ AI Magic"** button
3. Wait 15-20 seconds
4. Download your AI strip! 🎀

---

## Customizing AI Prompts:

Edit `src/components/MagicAIStrip.jsx` line 58-62:
```javascript
const prompts = [
  `${age}yo ${gender} cyberpunk hero, neon pink city, futuristic, high quality`,
  `${age}yo ${gender} 1920s flapper, vintage glam, art deco, elegant`,
  `${age}yo ${gender} superhero, metallic suit, powerful pose, comic style`
];
```

Change to whatever themes you want:
- `anime character, kawaii style, pastel colors`
- `medieval knight, castle background, epic`
- `astronaut in space, galaxy, stars`
- `mermaid underwater, coral reef, magical`

---

## Troubleshooting:

**"AI models still loading"**
- Wait 10 seconds after page loads
- Check browser console for errors
- Verify models are in `public/models/`

**"Failed to generate image"**
- Check HF token is valid
- Verify backend is running on port 5000
- Check backend terminal for errors

**Images look weird**
- Adjust prompts to be more specific
- Add quality keywords: "high quality, detailed, professional"
- Try different themes

---

## File Structure:
```
photobooth/
├── src/
│   └── components/
│       ├── MagicAIStrip.jsx    ✅ Created
│       └── MagicAIStrip.css    ✅ Created
├── backend/
│   ├── ai_generator.py         ✅ Created
│   └── requirements.txt        ✅ Created
└── public/
    └── models/                 ⚠️ You need to download
        ├── tiny_face_detector_model-weights_manifest.json
        ├── tiny_face_detector_model-shard1
        ├── age_gender_model-weights_manifest.json
        └── age_gender_model-shard1
```

---

## What I Need From You:

1. ✅ Get Hugging Face token
2. ✅ Download face-api models to `public/models/`
3. ✅ Install npm package: `npm install face-api.js`
4. ✅ Install Python packages: `pip install -r backend/requirements.txt`
5. ✅ Add 1 line to App.js: `<MagicAIStrip videoRef={videoRef} />`

That's it! 🎀✨
