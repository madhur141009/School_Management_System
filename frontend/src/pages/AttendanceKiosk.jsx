import React, { useState, useRef, useEffect } from 'react';
import api from '../utils/api';
import { Camera, CheckCircle } from 'lucide-react';

const AttendanceKiosk = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [checkInStatus, setCheckInStatus] = useState(null); // null, 'loading', 'success', 'error'
  const [checkInMsg, setCheckInMsg] = useState('');

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCameraReady(true);
    } catch (err) {
      setCheckInMsg('Failed to access camera.');
      setCheckInStatus('error');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
    }
    setIsCameraReady(false);
  };

  const captureAndCheckIn = async () => {
    if (!isCameraReady) return;
    
    setCheckInStatus('loading');
    const context = canvasRef.current.getContext('2d');
    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    context.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
    
    const imageBase64 = canvasRef.current.toDataURL('image/jpeg');

    try {
      const res = await api.post('/attendance/kiosk-check-in', { image: imageBase64 });
      setCheckInStatus('success');
      setCheckInMsg(res.data.message);
      
      // Reset the success message after 3 seconds so the next person can scan
      setTimeout(() => {
        setCheckInStatus(null);
        setCheckInMsg('');
      }, 3000);

    } catch (error) {
      setCheckInStatus('error');
      setCheckInMsg(error.response?.data?.message || 'Check-in failed');
      
      setTimeout(() => {
        setCheckInStatus(null);
        setCheckInMsg('');
      }, 3000);
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
      <div className="glass-card" style={{ maxWidth: '540px', width: '100%', padding: '3rem 2.5rem', textAlign: 'center', position: 'relative' }}>
        {/* Decorative corner accents */}
        <div style={{ position: 'absolute', top: '1rem', left: '1rem', width: '20px', height: '20px', borderTop: '2px solid var(--primary)', borderLeft: '2px solid var(--primary)' }}></div>
        <div style={{ position: 'absolute', top: '1rem', right: '1rem', width: '20px', height: '20px', borderTop: '2px solid var(--primary)', borderRight: '2px solid var(--primary)' }}></div>
        <div style={{ position: 'absolute', bottom: '1rem', left: '1rem', width: '20px', height: '20px', borderBottom: '2px solid var(--primary)', borderLeft: '2px solid var(--primary)' }}></div>
        <div style={{ position: 'absolute', bottom: '1rem', right: '1rem', width: '20px', height: '20px', borderBottom: '2px solid var(--primary)', borderRight: '2px solid var(--primary)' }}></div>

        <h2 className="text-gradient" style={{ marginBottom: '0.75rem', fontSize: '2rem' }}>Attendance Terminal</h2>
        <p className="text-secondary" style={{ marginBottom: '2.5rem' }}>Align your face within the frame and authenticate.</p>
        
        <div style={{ position: 'relative', width: '100%', maxWidth: '400px', margin: '0 auto 2.5rem', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--border)', boxShadow: '0 0 30px rgba(0,0,0,0.5)' }}>
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            style={{ width: '100%', display: 'block' }}
          ></video>
          <canvas ref={canvasRef} style={{ display: 'none' }}></canvas>
          
          {/* Scanning Overlay Effect */}
          {isCameraReady && checkInStatus === 'loading' && (
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '2px',
              background: 'var(--primary)',
              boxShadow: '0 0 15px var(--primary)',
              animation: 'scan 2s linear infinite',
              zIndex: 10
            }}></div>
          )}

          {!isCameraReady && (
            <div style={{ position: 'absolute', inset: 0, background: 'var(--bg-sidebar)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="text-muted">Initializing Optical Sensor...</div>
            </div>
          )}
        </div>

        {checkInStatus === 'success' && (
          <div className="animate-fade-in" style={{ 
            background: 'rgba(16, 185, 129, 0.1)', 
            border: '1px solid var(--success)',
            color: 'var(--success)',
            padding: '1.25rem',
            borderRadius: 'var(--radius-md)',
            marginBottom: '1.5rem',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.75rem'
          }}>
            <CheckCircle size={24} />
            {checkInMsg}
          </div>
        )}

        {checkInStatus === 'error' && (
          <div className="animate-fade-in" style={{ 
            background: 'rgba(244, 63, 94, 0.1)', 
            border: '1px solid var(--danger)',
            color: 'var(--danger)',
            padding: '1.25rem',
            borderRadius: 'var(--radius-md)',
            marginBottom: '1.5rem',
            fontWeight: '600'
          }}>
            {checkInMsg}
          </div>
        )}

        <button 
          className="btn btn-primary" 
          style={{ width: '100%', padding: '1.25rem', fontSize: '1.125rem', gap: '1rem' }} 
          onClick={captureAndCheckIn} 
          disabled={!isCameraReady || checkInStatus === 'loading'}
        >
          {checkInStatus === 'loading' ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div className="spin" style={{ width: '20px', height: '20px', border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%' }}></div>
              Verifying Identity...
            </div>
          ) : (
            <>
              <Camera size={22} />
              <span>Capture & Authenticate</span>
            </>
          )}
        </button>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scan {
          0% { top: 0% }
          100% { top: 100% }
        }
        .spin { animation: spin 0.8s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}} />
    </div>
  );
};

export default AttendanceKiosk;
