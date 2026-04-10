import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, Smartphone, Play, Info } from 'lucide-react';
import './index.css';

const App = () => {
  const [isSamsung, setIsSamsung] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const videoRef = React.useRef(null);

  useEffect(() => {
    const checkDetection = async () => {
      // 1. Check legacy User Agent
      const ua = navigator.userAgent || navigator.vendor || window.opera;
      let isSamsungByUA = /Samsung|SAMSUNG|Galaxy|SM-[A-Z0-9]+|GT-[A-Z0-9]+|SCH-[A-Z0-9]+|SM-G/i.test(ua);
      
      // 2. Check for Samsung Internet Browser specifically
      if (/SamsungBrowser/i.test(ua)) isSamsungByUA = true;

      // 3. Check modern User-Agent Client Hints (Chrome/Edge Mobile)
      let isSamsungByHints = false;
      if (navigator.userAgentData) {
        try {
          // Check brands first
          const brands = navigator.userAgentData.brands || [];
          isSamsungByHints = brands.some(b => /Samsung/i.test(b.brand));

          // If not found in brands, check high-entropy model hint
          if (!isSamsungByHints && navigator.userAgentData.getHighEntropyValues) {
            const hints = await navigator.userAgentData.getHighEntropyValues(['model', 'platformVersion']);
            if (hints.model && (hints.model.includes('SM-') || /Samsung|Galaxy/i.test(hints.model))) {
              isSamsungByHints = true;
            }
          }
        } catch (e) {
          console.error("UA Hints error:", e);
        }
      }

      const finalDetection = isSamsungByUA || isSamsungByHints;
      console.log("Samsung Detection Result:", { 
        isSamsung: finalDetection, 
        byUA: isSamsungByUA, 
        byHints: isSamsungByHints,
        ua: ua
      });
      
      // Simulate verification delay for premium feel
      setTimeout(() => {
        setIsSamsung(finalDetection);
        setIsLoading(false);
      }, 1500);
    };

    checkDetection();
  }, []);

  const handleTogglePlay = () => {
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const onTimeUpdate = () => {
    const current = videoRef.current.currentTime;
    const total = videoRef.current.duration;
    setProgress((current / total) * 100);
    setDuration(total);
  };

  const handleProgressChange = (e) => {
    const newProgress = e.target.value;
    const newTime = (newProgress / 100) * videoRef.current.duration;
    videoRef.current.currentTime = newTime;
    setProgress(newProgress);
  };

  if (isLoading) {
    return (
      <div className="restriction-overlay" style={{ background: '#05070a' }}>
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-gradient"
          style={{ fontSize: '1.5rem', fontWeight: 600 }}
        >
          Verifying Galaxy Device...
        </motion.div>
      </div>
    );
  }

  if (isSamsung === false) {
    return (
      <div className="restriction-overlay">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass" 
          style={{ padding: '3rem', maxWidth: '500px' }}
        >
          <ShieldAlert size={64} color="#ff4081" style={{ marginBottom: '1.5rem' }} />
          <h1 style={{ marginBottom: '1rem', fontSize: '2rem' }}>Access Restricted</h1>
          <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>
            This exclusive content is reserved for Samsung Galaxy mobile devices. 
            Please access this application from your Samsung Galaxy smartphone or tablet.
          </p>
          <div style={{ marginTop: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <Smartphone size={20} />
            <span style={{ fontSize: '0.9rem' }}>Samsung Core v1.0.4</span>
          </div>
          {/* <button 
            onClick={() => setIsSamsung(true)} 
            style={{ marginTop: '20px', background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: 'rgba(255,255,255,0.4)', padding: '5px 10px', borderRadius: '5px', cursor: 'pointer', fontSize: '0.7rem' }}
          >
            (Debug) Bypass for testing
          </button> */}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="app-main" style={{ 
      width: '100%', 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: isPlaying ? 'center' : 'flex-start', 
      position: 'relative',
      transition: 'all 0.5s ease',
      background: isPlaying ? 'rgba(0,0,0,0.85)' : 'transparent',
      overflowY: isPlaying ? 'hidden' : 'auto',
      padding: isPlaying ? '0' : '60px 0'
    }}>
      <div className={`galaxy-background ${isPlaying ? 'playing' : ''}`}></div>
      
      {/* Immersive Overlay */}
      <AnimatePresence>
        {isPlaying && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ 
              position: 'fixed', 
              inset: 0, 
              background: 'rgba(5, 7, 10, 0.8)', 
              backdropFilter: 'blur(30px)', 
              zIndex: 50 
            }}
          />
        )}
      </AnimatePresence>
      
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ position: 'absolute', top: '40px', left: '40px' }}
      >
        {/* <h2 style={{ letterSpacing: '4px', fontWeight: 800, fontSize: '1.2rem', color: 'rgba(255,255,255,0.8)' }}>
          GALAXY <span className="text-gradient">EXCLUSIVE</span>
        </h2> */}
      </motion.div>

      {/* Custom Messages Above Card */}
      <AnimatePresence>
        {!isPlaying && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            transition={{ duration: 0.5 }}
            style={{ 
              textAlign: 'center', 
              marginBottom: '40px', 
              padding: '0 30px', 
              maxWidth: '700px', 
              width: '100%'
            }}
          >
        {/* <p style={{ 
          color: 'var(--text-main)', 
          fontSize: '0.95rem', 
          fontWeight: 400, 
          lineHeight: 1.8, 
          marginBottom: '20px', 
          opacity: 0.85,
          fontStyle: 'italic'
        }}>
          idhu na ennaku enna thoonucho adha apdiye pesunadhu without any editing as single stretch,i did as soon i got home, because i known i may not able to attent your call when you do
so only i recorded and sent you, this message will be deleted automatically from the time you have watched it in 6 hours. I am sorry ma, ennaku romba verupa irruku ,un mela illa due to other works ellarum just using me and completing their works, i dont even get credits for that i cant even ask for that because you known i cant ask anything that i want boldly out, i dont even know how to say sorry to you, but please undeerstand that i am doing this all for your Good only and i care about you a lot         </p> */}
        <div style={{ 
          display: 'inline-flex', 
          alignItems: 'center', 
          gap: '8px', 
          padding: '8px 16px', 
          background: 'rgba(0, 229, 255, 0.1)', 
          border: '1px solid rgba(0, 229, 255, 0.2)', 
          borderRadius: '100px',
          color: 'var(--accent)'
        }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase' }}>
            🎧 Headphones Recommended for Best Experience
          </span>
        </div>
      </motion.div>
    )}
  </AnimatePresence>

      {/* Video Container */}
      <motion.div 
        animate={{ 
          width: isPlaying ? '95vw' : '85vw',
          height: isPlaying ? '75vh' : 'auto',
          maxWidth: isPlaying ? '1400px' : '900px',
          scale: isPlaying ? 1.05 : 0.9,
          y: isPlaying ? 0 : 0
        }}
        transition={{ type: 'spring', stiffness: 120, damping: 25 }}
        className="glass video-container"
        style={{ 
          zIndex: isPlaying ? 100 : 1,
          boxShadow: isPlaying ? '0 100px 200px rgba(0,0,0,0.8)' : '0 50px 100px rgba(0,0,0,0.5)',
          margin: '0 auto',
          aspectRatio: isPlaying ? 'unset' : '16/9'
        }}
      >
        {/* <video
          ref={videoRef}
          src="/hero-video.mp4"
          poster="/poster.png"
          onTimeUpdate={onTimeUpdate}
          playsInline
          style={{ 
            width: '100%', 
            height: '100%', 
            objectFit: 'cover',
            borderRadius: '24px' 
          }}
          onClick={handleTogglePlay}
        /> */}
        
        {/* Playback Overlay */}
        <div style={{ position: 'absolute', bottom: '0', left: '0', right: '0', background: 'linear-gradient(transparent, rgba(0,0,0,0.8))', padding: isPlaying ? '40px' : '30px', borderBottomLeftRadius: '24px', borderBottomRightRadius: '24px', transition: 'padding 0.3s ease' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '15px' }}>
            <div>
              <h1 className="" style={{ fontSize: isPlaying ? '2.5rem' : '2rem', marginBottom: '8px', transition: 'font-size 0.3s ease' }}>Srini</h1>
              {/* <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem' }}>Experience the ultimate in mobile innovation.</p> */}
            </div>
            
            <motion.div 
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleTogglePlay}
              style={{ 
                padding: isPlaying ? '20px' : '16px', 
                borderRadius: '50%', 
                background: isPlaying ? 'rgba(255,255,255,0.1)' : 'var(--primary)', 
                backdropFilter: 'blur(10px)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: isPlaying ? 'none' : '0 0 20px var(--primary)',
                transition: 'all 0.3s ease'
              }}
            >
              {isPlaying ? <span style={{fontSize: '24px', fontWeight: 'bold'}}>II</span> : <Play fill="#fff" size={24} />}
            </motion.div>
          </div>

          {/* Progress Bar */}
          <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '15px' }}>
            <span style={{ fontSize: '0.75rem', opacity: 0.7, minWidth: '35px' }}>
              {Math.floor((videoRef.current?.currentTime || 0) / 60)}:
              {String(Math.floor((videoRef.current?.currentTime || 0) % 60)).padStart(2, '0')}
            </span>
            <input 
              type="range" 
              className="progress-slider"
              value={progress}
              onChange={handleProgressChange}
              style={{ flex: 1, cursor: 'pointer' }}
            />
            <span style={{ fontSize: '0.75rem', opacity: 0.7, minWidth: '35px' }}>
              {Math.floor(duration / 60)}:
              {String(Math.floor(duration % 60)).padStart(2, '0')}
            </span>
          </div>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        style={{ marginTop: '40px', display: 'flex', gap: '30px', color: 'var(--text-muted)' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldAlert size={16} />
          <span style={{ fontSize: '0.85rem' }}>Device ID Verified</span>
        </div>
      </motion.div>
      
      <div style={{ position: 'absolute', top: '10%', left: '10%', width: '300px', height: '300px', background: 'var(--primary)', filter: 'blur(120px)', borderRadius: '50%', opacity: 0.15, zIndex: -1 }}></div>
      <div style={{ position: 'absolute', bottom: '10%', right: '10%', width: '400px', height: '400px', background: 'var(--secondary)', filter: 'blur(150px)', borderRadius: '50%', opacity: 0.2, zIndex: -1 }}></div>
    </div>
  );
};

export default App;
