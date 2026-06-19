# Quick Start - AI Magic Strip 🎀✨

## Fastest Way to Get Started:

### Option 1: Automated Setup (Recommended)
```bash
cd /home/lizania-dew-k/workspace/photobooth
./setup.sh
```

### Option 2: Manual Setup

**1. Install Dependencies:**
```bash
npm install face-api.js
cd backend && pip install -r requirements.txt && cd ..
```

**2. Download Models:**
```bash
mkdir -p public/models && cd public/models
curl -O https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/tiny_face_detector_model-weights_manifest.json
curl -O https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/tiny_face_detector_model-shard1
curl -O https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/age_gender_model-weights_manifest.json
curl -O https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/age_gender_model-shard1
cd ../..
```

**3. Get Hugging Face Token:**
- Visit: https://huggingface.co/settings/tokens
- Create new token
- Copy it (starts with `hf_...`)

**4. Set Token:**
```bash
export HF_TOKEN="hf_your_token_here"
```

**5. Add to App.js:**
```javascript
// At top of file:
import MagicAIStrip from './components/MagicAIStrip';

// In your button section (where you have "Take Photos" button):
<MagicAIStrip videoRef={videoRef} />
```

**6. Run:**
```bash
# Terminal 1 - Backend:
cd backend
python ai_generator.py

# Terminal 2 - Frontend:
npm start
```

---

## What Was Created:

✅ **src/components/MagicAIStrip.jsx** - Main AI component (300 lines)
✅ **src/components/MagicAIStrip.css** - Pink cherry styling
✅ **backend/ai_generator.py** - Flask API for AI generation (100 lines)
✅ **backend/requirements.txt** - Python dependencies
✅ **setup.sh** - Automated setup script
✅ **SETUP_GUIDE.md** - Detailed documentation

---

## Integration Example:

Your current App.js probably looks like:
```javascript
<div className="controls">
  <button onClick={startCapture}>📸 Take Photos</button>
  <button onClick={downloadStrip}>⬇️ Download</button>
</div>
```

Change to:
```javascript
<div className="controls">
  <MagicAIStrip videoRef={videoRef} />  {/* ADD THIS */}
  <button onClick={startCapture}>📸 Take Photos</button>
  <button onClick={downloadStrip}>⬇️ Download</button>
</div>
```

That's literally it! One line integration. 🎀

---

## Testing Without AI (Fallback Mode):

If you don't want to set up the backend yet, the component will still work - it'll just use the real photo with filters instead of generating AI images. Perfect for testing the UI!

---

## Customization:

**Change AI Themes** (MagicAIStrip.jsx line 58):
```javascript
const prompts = [
  `${age}yo ${gender} YOUR_THEME_HERE`,
  `${age}yo ${gender} ANOTHER_THEME`,
  `${age}yo ${gender} THIRD_THEME`
];
```

**Change Strip Colors** (MagicAIStrip.css line 95):
```css
.ai-strip-container {
  background: #F8E1E9;  /* Change this */
}
```

**Change Photo Labels** (MagicAIStrip.jsx line 165):
```javascript
{['Real You', 'Cyberpunk', 'Flapper', 'Superhero'][index]}
```

---

## Need Help?

Check `SETUP_GUIDE.md` for detailed troubleshooting and explanations.

🎀✨ Enjoy your AI Magic Photobooth!
