import React, { useState, useRef, useEffect } from 'react';
import html2canvas from 'html2canvas';
import './App.css';
import MagicAIStrip from './components/MagicAIStrip';

const FILTERS = [
  { name: '🍒 Cherry Kiss', css: 'hue-rotate(300deg) saturate(1.4)', particles: true },
  { name: '⬜ B&W Classic', css: 'grayscale(1) contrast(1.05)' },
  { name: '🌫️ Lana Del Rey', css: 'blur(0.8px) brightness(1.15) contrast(0.9) saturate(1.5) sepia(0.35) hue-rotate(10deg)', dreamy: true },
  { name: '✨ Soft Glow', css: 'brightness(1.1) contrast(1.2)' },
  { name: '🌻 Sunflower Field', css: '', background: 'sunflower' },
  { name: '📼 Vintage', css: 'sepia(0.7) contrast(1.2) brightness(0.95) saturate(0.8)', grain: true, vintage: true },
  { name: '💖 Kawaii Pop', css: 'saturate(1.8) brightness(1.05)' },
  { name: '📷 Polaroid', css: 'sepia(0.3) brightness(0.95)', vignette: true },
  { name: '🌈 Rainbow', css: '', rainbow: true }
];

function App() {
  const [stream, setStream] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [countdown, setCountdown] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState(0);
  const [capturing, setCapturing] = useState(false);
  const [boothStarted, setBoothStarted] = useState(false);
  const [coinInserted, setCoinInserted] = useState(false);
  const [curtainOpen, setCurtainOpen] = useState(false);
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  useEffect(() => {
    if (boothStarted) {
      startCamera();
    }
  }, [boothStarted]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480 }, 
        audio: false 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.onloadedmetadata = () => {
          console.log('Video metadata loaded, dimensions:', videoRef.current.videoWidth, 'x', videoRef.current.videoHeight);
        };
      }
    } catch (err) {
      console.error('Camera error:', err);
    }
  };

  const capturePhoto = () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    const ctx = canvas.getContext('2d');
    
    // Use square crop from center of video
    const size = Math.min(video.videoWidth, video.videoHeight);
    const x = (video.videoWidth - size) / 2;
    const y = (video.videoHeight - size) / 2;
    
    canvas.width = 260;
    canvas.height = 260;
    
    ctx.filter = FILTERS[selectedFilter].css;
    ctx.drawImage(video, x, y, size, size, 0, 0, 260, 260);
    ctx.filter = 'none';
    
    return canvas.toDataURL('image/png');
  };

  const startCountdown = async () => {
    if (capturing) return;
    setCapturing(true);
    setPhotos([]);
    
    for (let i = 0; i < 4; i++) {
      for (let count = 3; count > 0; count--) {
        setCountdown(count === 3 ? 'SMILE!' : count);
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      
      const photo = capturePhoto();
      setPhotos(prev => [...prev, photo]);
      setCountdown('📸');
      await new Promise(resolve => setTimeout(resolve, 300));
    }
    
    setCountdown(null);
    setCapturing(false);
  };

  const downloadStrip = async () => {
    const stripElement = document.getElementById('photo-strip');
    const canvas = await html2canvas(stripElement, {
      backgroundColor: null,
      scale: 2
    });
    
    const link = document.createElement('a');
    link.download = `dv-photobooth-${Date.now()}.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  const resetPhotos = () => {
    setPhotos([]);
  };

  const handleCoinInsert = async () => {
    setCoinInserted(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setCurtainOpen(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setBoothStarted(true);
  };

  const handleDragStart = (e) => {
    e.dataTransfer.effectAllowed = 'move';
    e.target.style.opacity = '0.5';
  };

  const handleDragEnd = (e) => {
    e.target.style.opacity = '1';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    handleCoinInsert();
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  if (!boothStarted) {
    return (
      <div className="app">
        <div className="booth-intro">
          <div className="coin-jar">
            <div className="jar-label">Drag a coin to the slot! 👉</div>
            <div className="jar">
              <div className="jar-lid"></div>
              <div className="jar-body">
                {!coinInserted && (
                  <div className="coins-pile">
                    {[...Array(25)].map((_, i) => (
                      <span 
                        key={i}
                        className="coin-in-jar" 
                        draggable="true"
                        onDragStart={handleDragStart}
                        onDragEnd={handleDragEnd}
                      >
                        🪙
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <div className="booth-frame">
            <div className="booth-sign">✨ Cutesy Photobooth ✨</div>
            
            <div className="booth-screen">
              <div className={`curtain-left ${curtainOpen ? 'open' : ''}`}></div>
              <div className={`curtain-right ${curtainOpen ? 'open' : ''}`}></div>
              
              {curtainOpen && (
                <div className="welcome-message">
                  <h2>Welcome to</h2>
                  <h1>Cutesy Photobooth! 💕</h1>
                  <p>Get ready for some fun!</p>
                </div>
              )}
            </div>
            
            <div 
              className="coin-slot"
              onDrop={handleDrop}
              onDragOver={handleDragOver}
            >
              <div className="slot-label">Drop Coin Here ↓</div>
              <div className="slot-opening"></div>
              {coinInserted && <div className="coin-drop">💫</div>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="container">
        <h1 className="title">DV PhotoBooth</h1>
        
        <div className="main-content">
          <div className="camera-section">
            <div className="video-container">
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted
                style={{ filter: FILTERS[selectedFilter].css }}
              />
              {FILTERS[selectedFilter].background === 'sunflower' && (
                <div className="sunflower-overlay"></div>
              )}
              {countdown && <div className="countdown">{countdown}</div>}
              {FILTERS[selectedFilter].particles && <div className="hearts">💕💕💕</div>}
              {FILTERS[selectedFilter].rainbow && <div className="rainbow-overlay"></div>}
              {FILTERS[selectedFilter].grain && <div className="grain"></div>}
              {FILTERS[selectedFilter].vignette && <div className="vignette"></div>}
            </div>
            
            <div className="filters">
              {FILTERS.map((filter, idx) => (
                <button
                  key={idx}
                  className={`filter-btn ${selectedFilter === idx ? 'active' : ''}`}
                  onClick={() => setSelectedFilter(idx)}
                >
                  {filter.name}
                </button>
              ))}
            </div>
            
            <div className="controls">
              <button className="btn-primary" onClick={startCountdown} disabled={capturing}>
                {capturing ? '📸 Capturing...' : '📷 Take Photos'}
              </button>
              <MagicAIStrip 
                videoRef={videoRef} 
                selectedFilter={selectedFilter}
                filterCSS={FILTERS[selectedFilter].css}
              />
              {photos.length === 4 && (
                <>
                  <button className="btn-secondary" onClick={downloadStrip}>
                    💾 Download Strip
                  </button>
                  <button className="btn-secondary" onClick={resetPhotos}>
                    🔄 Reshoot
                  </button>
                </>
              )}
            </div>
          </div>

          {photos.length === 4 && (
            <div className="strip-preview">
              <div id="photo-strip" className="photo-strip">
                <div className="strip-header">DV PhotoBooth</div>
                <div className="strip-photos">
                  {photos.map((photo, idx) => (
                    <img key={idx} src={photo} alt={`Photo ${idx + 1}`} />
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
            </div>
          )}
        </div>
      </div>
      
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
}

export default App;
