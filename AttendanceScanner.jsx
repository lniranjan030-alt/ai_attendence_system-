import React, { useRef, useState, useEffect } from 'react';
import Webcam from 'react-webcam';

const AttendanceScanner = () => {
  const webcamRef = useRef(null);
  const [statusMessage, setStatusMessage] = useState("Initializing camera...");
  const [statusColor, setStatusColor] = useState("gray");

  const captureAndVerify = async () => {
    if (!webcamRef.current) return;
    
    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) return;

    try {
      const response = await fetch('http://localhost:5000/api/verify-face', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: imageSrc }),
      });

      const data = await response.json();
      
      if (data.status === "success") {
        setStatusMessage(data.message);
        setStatusColor("green");
      } else if (data.status === "no_face") {
        setStatusMessage(data.message);
        setStatusColor("gray");
      } else {
        setStatusMessage(data.message);
        setStatusColor("red");
      }
    } catch (error) {
      console.error("Scanning error:", error);
    }
  };

  // Run the scanner every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      captureAndVerify();
    }, 3000);
    return () => clearInterval(interval); // Cleanup when component unmounts
  }, []);

  return (
    <div style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
      <h2>Live Attendance Scanner</h2>
      
      {/* Dynamic Status Banner */}
      <div style={{ 
        padding: '15px', 
        marginBottom: '20px', 
        backgroundColor: statusColor, 
        color: 'white', 
        fontSize: '20px',
        fontWeight: 'bold',
        borderRadius: '8px' 
      }}>
        {statusMessage}
      </div>

      <div style={{ border: `4px solid ${statusColor}`, borderRadius: '8px', overflow: 'hidden' }}>
        <Webcam
          audio={false}
          ref={webcamRef}
          screenshotFormat="image/jpeg"
          width="100%"
          videoConstraints={{ width: 1280, height: 720, facingMode: "user" }}
        />
      </div>
    </div>
  );
};

export default AttendanceScanner;