import React, { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';

const StudentRegistration = () => {
  const webcamRef = useRef(null);
  const [capturedImages, setCapturedImages] = useState([]);
  const [studentId, setStudentId] = useState('');
  const [isCapturing, setIsCapturing] = useState(false);

  const videoConstraints = {
    width: 1280,
    height: 720,
    facingMode: "user"
  };

  const captureFrame = useCallback(() => {
    const imageSrc = webcamRef.current.getScreenshot();
    if (imageSrc) {
      setCapturedImages((prev) => [...prev, imageSrc]);
    }
  }, [webcamRef]);

  const startCaptureSequence = () => {
    if (!studentId) {
      alert("Please enter a Student ID first.");
      return;
    }
    
    setIsCapturing(true);
    setCapturedImages([]); 
    let captureCount = 0;

    const interval = setInterval(() => {
      if (captureCount < 10) {
        captureFrame();
        captureCount++;
      } else {
        clearInterval(interval);
        setIsCapturing(false);
      }
    }, 300); 
  };

  const handleSubmit = async () => {
    if (capturedImages.length === 0) return;

    try {
      const response = await fetch('http://localhost:5000/api/register-face', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: studentId,
          images: capturedImages 
        }),
      });

      if (response.ok) {
        alert("Registration successful!");
        setCapturedImages([]);
        setStudentId('');
      } else {
        alert("Registration failed. Please try again.");
      }
    } catch (error) {
      console.error("Error submitting registration:", error);
    }
  };

  return (
    <div className="registration-layout">
      <h2 style={{ color: '#2c3e50', marginBottom: '0' }}>Register New Face</h2>
      
      {/* 1. Styled Input Field */}
      <div className="form-group">
        <label className="form-label">Student ID</label>
        <input 
          type="text" 
          className="custom-input"
          placeholder="e.g., 2026-CS-101" 
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
        />
      </div>

      {/* 2. Styled Camera Box */}
      <div className="camera-container">
        <Webcam
          audio={false}
          height={400}
          ref={webcamRef}
          screenshotFormat="image/jpeg"
          width="100%"
          videoConstraints={videoConstraints}
        />
      </div>

      {/* 3. Styled Action Buttons */}
      <div className="action-group">
        <button 
          className="btn-action btn-capture"
          onClick={startCaptureSequence} 
          disabled={isCapturing}
        >
          {isCapturing ? '📸 Capturing...' : '📸 Start Capture'}
        </button>
        
        <button 
          className="btn-action btn-submit"
          onClick={handleSubmit} 
          disabled={capturedImages.length < 10 || isCapturing}
        >
          ✅ Submit AI Profile
        </button>
      </div>

      {/* 4. Captured Frames Grid (Slightly enhanced) */}
      {capturedImages.length > 0 && (
        <div style={{ width: '100%' }}>
          <h3 style={{ color: '#555', marginBottom: '15px' }}>Captured Frames ({capturedImages.length}/10)</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '10px' }}>
            {capturedImages.map((imgSrc, index) => (
              <img 
                key={index} 
                src={imgSrc} 
                alt={`Capture ${index + 1}`} 
                style={{ width: '100%', borderRadius: '6px', border: '2px solid #e2e8f0' }} 
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentRegistration;