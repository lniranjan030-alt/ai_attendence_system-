import React, { useState, useEffect } from 'react';

const Dashboard = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/logs');
        const data = await response.json();
        setLogs(data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching logs:", error);
        setLoading(false);
      }
    };

    fetchLogs();
  }, []);

  // --- NEW FEATURE: EXPORT TO CSV ---
  const exportToCSV = () => {
    if (logs.length === 0) return;

    // 1. Create the CSV headers
    const headers = ['Student ID', 'Date & Time', 'Status'];

    // 2. Map through the logs and format them as CSV rows
    const csvRows = logs.map(log => {
      return `${log.student_id},"${log.timestamp}",${log.status}`;
    });

    // 3. Combine headers and rows with line breaks
    const csvContent = [headers.join(','), ...csvRows].join('\n');

    // 4. Create a virtual file (Blob) and trigger the download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Attendance_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return <h3 style={{ textAlign: 'center', color: '#666' }}>Loading Database Logs...</h3>;
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      
      {/* Header section with Title and Export Button */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ margin: 0, color: '#2c3e50' }}>Admin Attendance Dashboard</h2>
        
        {logs.length > 0 && (
          <button className="export-button" onClick={exportToCSV}>
            ⬇ Download CSV
          </button>
        )}
      </div>
      
      {logs.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#888', fontStyle: 'italic' }}>No attendance records found in the database yet.</p>
      ) : (
        <table className="dashboard-table">
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Date & Time</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id}>
                <td style={{ fontWeight: 'bold' }}>{log.student_id}</td>
                <td>{log.timestamp}</td>
                <td><span className="status-present">{log.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Dashboard;