// src/pages/AttendanceScan.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import { useAuth } from '../hooks/useAuth';
import { attendanceService } from '../data/attendanceService'; // Import the service
import { toast } from '../utils/helpers';
import '../styles/style.css';

const AttendanceScan = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [ticketCode, setTicketCode] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [scanResult, setScanResult] = useState(null);
  const [recentScans, setRecentScans] = useState([]);
  const [isScanning, setIsScanning] = useState(false);

  // Check authorization on mount
  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    if (user.role !== 'organizer' && user.role !== 'admin') {
      toast('Attendance scanning is available for organizers and admins only.', 'error');
      setTimeout(() => navigate('/dashboard'), 1000);
      return;
    }
    
    loadRecentScans();
  }, [user, navigate]);

  // Load recent scans using the service
  const loadRecentScans = () => {
    setRecentScans(attendanceService.getScans());
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      setScanResult(null);
    } else {
      toast('Please select a valid image file', 'error');
    }
  };

  const handleScanImage = () => {
    if (!selectedFile) {
      showScanResult('error', 'No image selected', 'Please upload a QR image first.');
      return;
    }

    setIsScanning(true);
    
    // Simulate scanning process
    setTimeout(() => {
      setIsScanning(false);
      const fakeCode = `IMG:${selectedFile.name}|TS:${Date.now()}`;
      processScan(fakeCode);
    }, 1500);
  };

  const handleManualScan = () => {
    if (!ticketCode.trim()) {
      showScanResult('error', 'Missing code', 'Please enter a ticket code.');
      return;
    }

    processScan(ticketCode.trim());
    setTicketCode('');
  };

  // UPDATED: Using attendanceService
  const processScan = (code) => {
    // Validate QR code format using the service
    if (!attendanceService.isValidQRCode(code)) {
      showScanResult('error', 'Invalid QR Code', 'The scanned code is not in the correct format.');
      return;
    }

    const parsedData = attendanceService.parseQRCode(code);
    
    // Check for duplicates using the service
    const isDuplicate = attendanceService.isDuplicateAttendance(parsedData, parsedData.userId);

    const scanData = {
      code,
      status: isDuplicate ? 'Duplicate scan' : 'Attendance recorded',
      ts: Date.now(),
      eventId: parsedData.eventId,
      eventName: attendanceService.getEventName(parsedData.eventId),
      userId: parsedData.userId,
      userName: parsedData.userName || 'Unknown User'
    };

    // Add scan using the service
    attendanceService.addScan(scanData);
    loadRecentScans(); // Reload scans

    if (isDuplicate) {
      showScanResult('warn', 'Duplicate scan', 'This ticket was already recorded.');
    } else {
      showScanResult('success', 'Attendance recorded', 'Attendance has been recorded successfully.');
      toast('Attendance recorded successfully!', 'success');
    }
  };

  const showScanResult = (type, title, detail) => {
    setScanResult({ type, title, detail });
  };

  // UPDATED: Using attendanceService
  const clearScanHistory = () => {
    if (window.confirm('Clear all scan history?')) {
      attendanceService.clearScans();
      setRecentScans([]);
      setScanResult(null);
      toast('Scan history cleared', 'info');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleManualScan();
    }
  };

  const formatDateTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getResultStyles = (type) => {
    switch(type) {
      case 'success':
        return {
          border: '1px solid #10b981',
          background: '#ecfdf5',
          color: '#065f46'
        };
      case 'warn':
        return {
          border: '1px solid #f59e0b',
          background: '#fffbeb',
          color: '#92400e'
        };
      case 'error':
        return {
          border: '1px solid #ef4444',
          background: '#fef2f2',
          color: '#991b1b'
        };
      default:
        return {};
    }
  };

  const getResultIcon = (type) => {
    switch(type) {
      case 'success': return 'fa-check-circle';
      case 'warn': return 'fa-exclamation-circle';
      case 'error': return 'fa-times-circle';
      default: return 'fa-info-circle';
    }
  };

  // Get stats using the service
  const getStats = () => {
    const stats = attendanceService.getScanStats();
    
    return (
      <div style={{
        marginTop: '1rem',
        paddingTop: '1rem',
        borderTop: '1px solid var(--border-color)',
        display: 'flex',
        justifyContent: 'space-between',
        gap: '1rem',
        flexWrap: 'wrap'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
            {stats.totalScans}
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Total Scans</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--success-color)' }}>
            {stats.totalAttendance}
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Successful</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--warning-color)' }}>
            {stats.totalDuplicates}
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Duplicates</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-secondary)' }}>
            {stats.uniqueAttendees}
          </div>
          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Unique Attendees</div>
        </div>
      </div>
    );
  };

  return (
    <Layout>
      <div className="main-content" style={{ minHeight: '100vh', background: 'var(--light-bg)' }}>
        <section style={{ padding: '1.5rem 2rem 2.5rem' }}>
          <div className="container">
            <div className="card" style={{ maxWidth: '960px', margin: '0 auto' }}>
              {/* Header - Same as before */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: '1rem',
                flexWrap: 'wrap',
                alignItems: 'center'
              }}>
                <div>
                  <h1 style={{ margin: 0 }}>
                    <i className="fas fa-qrcode" style={{ marginRight: '0.5rem', color: 'var(--primary-color)' }}></i>
                    Attendance Scan
                  </h1>
                  <p style={{ margin: '0.5rem 0 0', color: 'var(--text-secondary)' }}>
                    Mock scanning page (camera UI simulated). Upload an image or enter a ticket code to record attendance.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button 
                    className="btn btn-outline"
                    onClick={() => navigate('/events')}
                  >
                    <i className="fas fa-calendar-alt"></i> Events
                  </button>
                  <button 
                    className="btn btn-primary"
                    onClick={() => navigate('/dashboard')}
                  >
                    <i className="fas fa-gauge"></i> Dashboard
                  </button>
                </div>
              </div>

              <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '1.25rem 0' }} />

              {/* Scan Methods Grid - Same as before */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '1.25rem',
                marginBottom: '1.25rem'
              }}>
                {/* Camera/Image Upload Section */}
                <div style={{
                  background: 'white',
                  border: '1px solid var(--border-color)',
                  borderRadius: '12px',
                  padding: '1rem'
                }}>
                  <h3 style={{ marginTop: 0 }}>
                    <i className="fas fa-camera" style={{ marginRight: '0.5rem', color: 'var(--primary-color)' }}></i>
                    Camera / Image Upload (Mock)
                  </h3>
                  <p style={{ margin: '0 0 0.75rem', color: 'var(--text-secondary)' }}>
                    Upload a QR screenshot/photo (simulation only).
                  </p>

                  <div style={{ marginBottom: '1rem' }}>
                    <label htmlFor="scanImage" style={{
                      display: 'block',
                      marginBottom: '0.5rem',
                      fontWeight: '600',
                      color: 'var(--text-primary)'
                    }}>
                      Upload QR Image
                    </label>
                    <input
                      type="file"
                      id="scanImage"
                      accept="image/*"
                      onChange={handleFileSelect}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '2px solid var(--border-color)',
                        borderRadius: '8px'
                      }}
                    />
                  </div>

                  <button 
                    className="btn btn-primary"
                    onClick={handleScanImage}
                    disabled={isScanning || !selectedFile}
                  >
                    {isScanning ? (
                      <>
                        <i className="fas fa-spinner fa-spin" style={{ marginRight: '0.5rem' }}></i>
                        Scanning...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-search" style={{ marginRight: '0.5rem' }}></i>
                        Scan Image
                      </>
                    )}
                  </button>

                  {selectedFile && (
                    <div style={{ 
                      marginTop: '0.75rem', 
                      padding: '0.5rem',
                      background: 'var(--light-bg)',
                      borderRadius: '6px',
                      fontSize: '0.9rem'
                    }}>
                      <i className="fas fa-file-image" style={{ marginRight: '0.5rem' }}></i>
                      Selected: {selectedFile.name}
                    </div>
                  )}

                  <div style={{ marginTop: '0.75rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    Tip: If you don't have an image, use the manual code input on the right.
                  </div>
                </div>

                {/* Manual Code Input Section */}
                <div style={{
                  background: 'white',
                  border: '1px solid var(--border-color)',
                  borderRadius: '12px',
                  padding: '1rem'
                }}>
                  <h3 style={{ marginTop: 0 }}>
                    <i className="fas fa-keyboard" style={{ marginRight: '0.5rem', color: 'var(--primary-color)' }}></i>
                    Manual Ticket Code
                  </h3>
                  <p style={{ margin: '0 0 0.75rem', color: 'var(--text-secondary)' }}>
                    Paste a ticket code (e.g., from QR contents).
                  </p>

                  <div style={{ marginBottom: '1rem' }}>
                    <label htmlFor="ticketCode" style={{
                      display: 'block',
                      marginBottom: '0.5rem',
                      fontWeight: '600',
                      color: 'var(--text-primary)'
                    }}>
                      Ticket Code
                    </label>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      border: '2px solid var(--border-color)',
                      borderRadius: '8px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        padding: '0 0.75rem',
                        background: 'var(--light-bg)',
                        color: 'var(--text-secondary)'
                      }}>
                        <i className="fas fa-ticket-alt"></i>
                      </div>
                      <input
                        type="text"
                        id="ticketCode"
                        value={ticketCode}
                        onChange={(e) => setTicketCode(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="EVENT:1|USER:2|NAME:John Doe"
                        style={{
                          flex: 1,
                          padding: '0.75rem',
                          border: 'none',
                          outline: 'none',
                          fontSize: '1rem'
                        }}
                      />
                    </div>
                  </div>

                  <button 
                    className="btn btn-primary"
                    onClick={handleManualScan}
                    disabled={!ticketCode.trim()}
                  >
                    <i className="fas fa-check" style={{ marginRight: '0.5rem' }}></i>
                    Record Attendance
                  </button>
                </div>
              </div>

              {/* Scan Result */}
              {scanResult && (
                <div 
                  id="scanResult"
                  style={{
                    ...getResultStyles(scanResult.type),
                    marginTop: '1.25rem',
                    padding: '1rem',
                    borderRadius: '12px'
                  }}
                >
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <div style={{ marginTop: '2px' }}>
                      <i className={`fas ${getResultIcon(scanResult.type)}`}></i>
                    </div>
                    <div>
                      <div style={{ fontWeight: '800', fontSize: '1.1rem' }}>
                        {scanResult.title}
                      </div>
                      <div style={{ marginTop: '0.25rem', fontSize: '0.95rem' }}>
                        {scanResult.detail}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Recent Scans */}
              <div style={{
                marginTop: '1.25rem',
                background: 'white',
                border: '1px solid var(--border-color)',
                borderRadius: '12px',
                padding: '1rem'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.75rem',
                  flexWrap: 'wrap',
                  marginBottom: '0.75rem'
                }}>
                  <h3 style={{ margin: 0 }}>
                    <i className="fas fa-list" style={{ marginRight: '0.5rem', color: 'var(--primary-color)' }}></i>
                    Recent Scans
                    <span style={{
                      marginLeft: '0.5rem',
                      fontSize: '0.875rem',
                      fontWeight: 'normal',
                      color: 'var(--text-secondary)'
                    }}>
                      ({recentScans.length})
                    </span>
                  </h3>
                  <button 
                    className="btn btn-outline"
                    onClick={clearScanHistory}
                    disabled={recentScans.length === 0}
                  >
                    <i className="fas fa-trash" style={{ marginRight: '0.5rem' }}></i>
                    Clear
                  </button>
                </div>

                <div id="recentScans">
                  {recentScans.slice().reverse().slice(0, 8).length === 0 ? (
                    <p style={{ margin: 0, color: 'var(--text-secondary)', textAlign: 'center', padding: '1rem' }}>
                      No scans yet. Scan a ticket to get started!
                    </p>
                  ) : (
                    recentScans.slice().reverse().slice(0, 8).map((scan, index) => (
                      <div 
                        key={index}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: '1rem',
                          padding: '0.6rem 0',
                          borderTop: '1px solid var(--border-color)',
                          alignItems: 'center'
                        }}
                      >
                        <div style={{ flex: 1 }}>
                          <div style={{ 
                            fontWeight: '700',
                            color: scan.status === 'Attendance recorded' ? 'var(--success-color)' :
                                   scan.status === 'Duplicate scan' ? 'var(--warning-color)' : 'var(--text-primary)'
                          }}>
                            {scan.status}
                          </div>
                          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            {scan.code.substring(0, 40)}...
                          </div>
                          {scan.eventName && (
                            <div style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>
                              <i className="fas fa-calendar" style={{ marginRight: '0.25rem' }}></i>
                              {scan.eventName}
                            </div>
                          )}
                        </div>
                        <div style={{ 
                          color: 'var(--text-secondary)', 
                          fontSize: '0.85rem', 
                          whiteSpace: 'nowrap',
                          textAlign: 'right'
                        }}>
                          {formatDateTime(scan.ts)}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Stats using the service */}
                {recentScans.length > 0 && getStats()}
              </div>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default AttendanceScan;