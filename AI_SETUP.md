# ✨ AI Magic Strip - Quick Setup

## 🎯 What's Added
A single "✨ AI Magic Strip" button that:
- Captures your live photo
- Detects your age/gender
- Generates 3 AI variations (Cyberpunk, Flapper, Superhero)
- Creates a matching pink DV strip

## 🚀 Setup (2 minutes)

### 1. Get Hugging Face Token (FREE)
```bash
# Go to: https://huggingface.co/settings/tokens
# Click "New token" → "Read" access
# Copy your token
```

### 2. Set Token
```bash
export HF_TOKEN='hf_your_token_here'
```

### 3. Start Backend (Terminal 1)
```bash
./start-backend.sh
# Should see: "AI Generator API is running"
```

### 4. Start Frontend (Terminal 2)
```bash
npm start
# Opens at http://localhost:3000
```

## 🎮 How to Use

1. Insert coin → Start photobooth
2. Choose your filter
3. Click **"✨ AI Magic Strip"** button
4. Wait ~20 seconds for AI magic
5. Download your AI strip!

## 🔧 Troubleshooting

**404 Error?**
- Make sure backend is running: `curl http://localhost:5000/api/health`
- Should return: `{"status": "ok"}`

**Slow AI generation?**
- First request takes ~30s (model loading)
- Subsequent requests: ~5s per image

**Face detection not working?**
- Models are in `/public/models/` (already downloaded!)
- Check browser console for errors

## 📁 Files Added
- `src/components/MagicAIStrip.jsx` - AI component
- `src/components/MagicAIStrip.css` - Styling
- `start-backend.sh` - Backend launcher

## 🎨 Integration
Only 3 lines added to your App.js:
```jsx
import MagicAIStrip from './components/MagicAIStrip';

<MagicAIStrip 
  videoRef={videoRef} 
  selectedFilter={selectedFilter}
  filterCSS={FILTERS[selectedFilter].css}
/>
```

That's it! Your DV Photobooth now has AI magic! 🎀✨
