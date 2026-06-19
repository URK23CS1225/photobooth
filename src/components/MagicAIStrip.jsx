import React, { useState, useRef, useEffect } from 'react';
import * as faceapi from 'face-api.js';
import html2canvas from 'html2canvas';
import './MagicAIStrip.css';

const MagicAIStrip = ({ videoRef, selectedFilter, filterCSS }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiPhotos, setAiPhotos] = useState([]);
  const [progress, setProgress] = useState('');
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [showPromptModal, setShowPromptModal] = useState(false);
  const [customPrompts, setCustomPrompts] = useState(['', '', '']);
  const [detectedInfo, setDetectedInfo] = useState({ age: 25, gender: 'person' });
  const [waitingForThumbsUp, setWaitingForThumbsUp] = useState(false);
  const canvasRef = useRef(null);
  const handsRef = useRef(null);

  // Load face-api models
  const loadModels = async () => {
    if (modelsLoaded) return;
    try {
      await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
      await faceapi.nets.ageGenderNet.loadFromUri('/models');
      setModelsLoaded(true);
      console.log('Face detection models loaded');
    } catch (err) {
      console.error('Error loading models:', err);
    }
  };

  // Initialize MediaPipe Hands for gesture detection
  useEffect(() => {
    const loadHands = async () => {
      if (window.Hands) {
        const hands = new window.Hands({
          locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
        });
        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 1,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5
        });
        hands.onResults(onHandsResults);
        handsRef.current = hands;
      }
    };
    loadHands();
  }, []);

  // Detect thumbs up gesture
  const onHandsResults = (results) => {
    if (!waitingForThumbsUp) return;
    
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      const landmarks = results.multiHandLandmarks[0];
      const thumb_tip = landmarks[4];
      const thumb_ip = landmarks[3];
      const index_tip = landmarks[8];
      
      // Simple thumbs up detection: thumb up, other fingers down
      if (thumb_tip.y < thumb_ip.y && thumb_tip.y < index_tip.y) {
        console.log('👍 Thumbs up detected!');
        setWaitingForThumbsUp(false);
        startAIGeneration();
      }
    }
  };

  // Capture current frame
  const captureFrame = () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    const ctx = canvas.getContext('2d');
    
    const size = Math.min(video.videoWidth, video.videoHeight);
    const x = (video.videoWidth - size) / 2;
    const y = (video.videoHeight - size) / 2;
    
    canvas.width = 260;
    canvas.height = 260;
    
    ctx.filter = filterCSS;
    ctx.drawImage(video, x, y, size, size, 0, 0, 260, 260);
    ctx.filter = 'none';
    
    return canvas.toDataURL('image/png');
  };

  // Detect age and gender
  const detectFaceInfo = async () => {
    if (!videoRef.current) return { age: 25, gender: 'person' };
    
    try {
      const detections = await faceapi
        .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withAgeAndGender();
      
      if (detections) {
        const age = Math.round(detections.age);
        const gender = detections.gender;
        console.log(`Detected: ${age}yo ${gender}`);
        return { age, gender };
      }
    } catch (err) {
      console.error('Face detection error:', err);
    }
    
    return { age: 25, gender: 'person' };
  };

  // Generate AI image with face swap
  const generateAI = async (prompt, sourceImage) => {
    try {
      console.log('Generating AI image with prompt:', prompt);
      const response = await fetch('http://localhost:5000/api/generate-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, sourceImage })
      });
      
      if (!response.ok) {
        throw new Error('API request failed');
      }
      
      const data = await response.json();
      console.log('Received AI image with face swap');
      return data.image;
    } catch (err) {
      console.error('AI generation error:', err);
      return createPlaceholderImage(prompt);
    }
  };

  // Create placeholder image when API fails
  const createPlaceholderImage = (prompt) => {
    const canvas = document.createElement('canvas');
    canvas.width = 260;
    canvas.height = 260;
    const ctx = canvas.getContext('2d');
    
    // Gradient background
    const gradient = ctx.createLinearGradient(0, 0, 260, 260);
    gradient.addColorStop(0, '#ff6ec7');
    gradient.addColorStop(1, '#ff9a9e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 260, 260);
    
    // Text
    ctx.fillStyle = 'white';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('AI Image', 130, 120);
    ctx.font = '12px Arial';
    ctx.fillText('(API unavailable)', 130, 145);
    
    return canvas.toDataURL('image/png');
  };

  // Show prompt customization modal
  const handleAIClick = async () => {
    await loadModels();
    setProgress('🔍 Analyzing your face...');
    const info = await detectFaceInfo();
    setDetectedInfo(info);
    setProgress('');
    setShowPromptModal(true);
  };

  // Start AI generation with custom or default prompts
  const startAIGeneration = async () => {
    setShowPromptModal(false);
    setIsGenerating(true);
    setAiPhotos([]);
    
    try {
      // Shot 1: Capture live photo
      setProgress('📸 Capturing your photo...');
      await new Promise(r => setTimeout(r, 500));
      const livePhoto = captureFrame();
      setAiPhotos([livePhoto]);
      
      // Generate 3 AI variations with face swap
      const { age, gender } = detectedInfo;
      const defaultPrompts = [
        `${age} year old ${gender} as cyberpunk hero, neon pink city, futuristic, high quality portrait`,
        `${age} year old ${gender} as 1920s flapper, vintage glamour, art deco, sepia tones, elegant portrait`,
        `${age} year old ${gender} as superhero, metallic suit, powerful pose, comic book style, dramatic lighting`
      ];
      
      const prompts = customPrompts.some(p => p.trim()) 
        ? customPrompts.map((p, i) => p.trim() || defaultPrompts[i])
        : defaultPrompts;
      
      for (let i = 0; i < prompts.length; i++) {
        setProgress(`✨ Creating AI magic ${i + 1}/3...`);
        const aiImage = await generateAI(prompts[i], livePhoto);
        setAiPhotos(prev => [...prev, aiImage]);
        await new Promise(r => setTimeout(r, 100));
      }
      
      setProgress('✅ Magic complete!');
      setTimeout(() => setProgress(''), 2000);
      
    } catch (err) {
      console.error('Error:', err);
      setProgress('❌ Oops! Try again');
      setTimeout(() => setProgress(''), 2000);
    } finally {
      setIsGenerating(false);
    }
  };

  // Activate thumbs up detection
  const activateThumbsUp = () => {
    setShowPromptModal(false);
    setWaitingForThumbsUp(true);
    setProgress('👍 Show thumbs up to start!');
    
    // Start processing video for gesture detection
    if (handsRef.current && videoRef.current) {
      const detectGesture = async () => {
        if (waitingForThumbsUp && videoRef.current) {
          await handsRef.current.send({ image: videoRef.current });
          requestAnimationFrame(detectGesture);
        }
      };
      detectGesture();
    }
  };

  // Download AI strip
  const downloadAIStrip = async () => {
    const stripElement = document.getElementById('ai-photo-strip');
    const canvas = await html2canvas(stripElement, {
      backgroundColor: null,
      scale: 2
    });
    
    const link = document.createElement('a');
    link.download = `dv-ai-magic-${Date.now()}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  return (
    <div className="magic-ai-container">
      <button 
        className="btn-magic" 
        onClick={handleAIClick}
        disabled={isGenerating || waitingForThumbsUp}
      >
        {waitingForThumbsUp ? '👍 Waiting...' : isGenerating ? '✨ Creating Magic...' : '✨ AI Magic Strip'}
      </button>
      
      {progress && <div className="ai-progress">{progress}</div>}
      
      {/* Prompt Customization Modal */}
      {showPromptModal && (
        <div className="prompt-modal">
          <div className="modal-content">
            <h3>✨ Customize Your AI Magic</h3>
            <p className="detected-info">Detected: {detectedInfo.age}yo {detectedInfo.gender}</p>
            
            <div className="prompt-inputs">
              <input
                type="text"
                placeholder={`Shot 2: Cyberpunk hero (or leave blank for default)`}
                value={customPrompts[0]}
                onChange={(e) => setCustomPrompts([e.target.value, customPrompts[1], customPrompts[2]])}
              />
              <input
                type="text"
                placeholder={`Shot 3: 1920s flapper (or leave blank for default)`}
                value={customPrompts[1]}
                onChange={(e) => setCustomPrompts([customPrompts[0], e.target.value, customPrompts[2]])}
              />
              <input
                type="text"
                placeholder={`Shot 4: Superhero (or leave blank for default)`}
                value={customPrompts[2]}
                onChange={(e) => setCustomPrompts([customPrompts[0], customPrompts[1], e.target.value])}
              />
            </div>
            
            <div className="modal-buttons">
              <button className="btn-primary" onClick={startAIGeneration}>
                🚀 Generate Now
              </button>
              <button className="btn-secondary" onClick={activateThumbsUp}>
                👍 Use Thumbs Up
              </button>
              <button className="btn-secondary" onClick={() => setShowPromptModal(false)}>
                ❌ Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      
      {aiPhotos.length === 4 && (
        <div className="ai-strip-preview">
          <div id="ai-photo-strip" className="photo-strip">
            <div className="strip-header">DV AI Photobooth ✨</div>
            <div className="strip-photos">
              {aiPhotos.map((photo, idx) => (
                <img key={idx} src={photo} alt={`AI Photo ${idx + 1}`} />
              ))}
            </div>
            <div className="strip-footer">
              {new Date().toLocaleDateString('en-US', { 
                day: 'numeric', 
                month: 'long', 
                year: 'numeric' 
              })}
            </div>
          </div>
          
          <div className="ai-controls">
            <button className="btn-secondary" onClick={downloadAIStrip}>
              💾 Download AI Strip
            </button>
            <button className="btn-secondary" onClick={() => setAiPhotos([])}>
              🔄 New Magic
            </button>
          </div>
        </div>
      )}
      
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
};

export default MagicAIStrip;
