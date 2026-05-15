import React, { useState, useEffect } from 'react';
import { Upload, FileVideo, Download, AlertCircle, CheckCircle, Users, Shield, X, Wifi, WifiOff } from 'lucide-react';

function App() {
  const [files, setFiles] = useState([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [backendStatus, setBackendStatus] = useState('checking');

  useEffect(() => {
    checkBackendConnection();
  }, []);

  const checkBackendConnection = async () => {
    try {
      const response = await fetch('http://localhost:8000/');
      if (response.ok) {
        setBackendStatus('connected');
      } else {
        setBackendStatus('error');
      }
    } catch (error) {
      console.error('Connection error:', error);
      setBackendStatus('disconnected');
    }
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles(selectedFiles);
    setError(null);
    setResults(null);
  };

  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleAnalyze = async () => {
    if (files.length === 0) {
      setError("Please select at least one video file");
      return;
    }

    if (backendStatus !== 'connected') {
      setError("Backend server is not running. Please start it with: uvicorn main:app --reload --port 8000");
      return;
    }

    setAnalyzing(true);
    setError(null);
    setResults(null);

    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });

    try {
      const response = await fetch('http://localhost:8000/analyze', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Analysis failed');
      }

      const data = await response.json();
      setResults(data);
    } catch (error) {
      console.error('Analysis error:', error);
      setError(error.message || 'Failed to analyze videos. Make sure the backend server is running on port 8000.');
    } finally {
      setAnalyzing(false);
    }
  };

  const downloadPDF = () => {
    window.open('http://localhost:8000/download-report', '_blank');
  };

  const formatTime = (frameNo) => {
    const seconds = Math.floor(frameNo / 30);
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #0f172a 100%)',
      color: 'white',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '2rem' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <Shield size={48} color="#60a5fa" />
            <h1 style={{
              fontSize: '2.5rem',
              fontWeight: '800',
              background: 'linear-gradient(to right, #60a5fa, #a78bfa, #ec4899)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              margin: 0
            }}>
              Crime Scene Video Analyzer
            </h1>
          </div>
          <p style={{ color: '#cbd5e1', fontSize: '1.125rem', margin: '0.5rem 0' }}>
            AI-powered forensic video analysis with person re-identification
          </p>
          
          {/* Backend Status */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem 1rem',
            marginTop: '1rem',
            borderRadius: '0.5rem',
            background: 'rgba(30, 41, 59, 0.5)',
            border: '1px solid rgba(148, 163, 184, 0.2)'
          }}>
            {backendStatus === 'connected' ? (
              <>
                <Wifi size={16} color="#10b981" />
                <span style={{ fontSize: '0.875rem', color: '#10b981' }}>Backend Connected</span>
              </>
            ) : backendStatus === 'disconnected' ? (
              <>
                <WifiOff size={16} color="#ef4444" />
                <span style={{ fontSize: '0.875rem', color: '#ef4444' }}>Backend Disconnected</span>
                <button 
                  onClick={checkBackendConnection}
                  style={{
                    marginLeft: '0.5rem',
                    fontSize: '0.75rem',
                    background: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '0.25rem',
                    cursor: 'pointer'
                  }}
                >
                  Retry
                </button>
              </>
            ) : (
              <>
                <div style={{
                  width: '16px',
                  height: '16px',
                  border: '2px solid #94a3b8',
                  borderTopColor: 'transparent',
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite'
                }} />
                <span style={{ fontSize: '0.875rem', color: '#94a3b8' }}>Checking...</span>
              </>
            )}
          </div>
        </div>

        {/* Upload Section */}
        <div style={{
          background: 'rgba(30, 41, 59, 0.5)',
          backdropFilter: 'blur(16px)',
          borderRadius: '1rem',
          padding: '2rem',
          marginBottom: '2rem',
          border: '1px solid rgba(148, 163, 184, 0.2)'
        }}>
          <label style={{ cursor: 'pointer', display: 'block' }}>
            <div style={{
              border: '2px dashed #475569',
              borderRadius: '0.75rem',
              padding: '3rem 2rem',
              textAlign: 'center',
              transition: 'all 0.3s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#3b82f6';
              e.currentTarget.style.background = 'rgba(59, 130, 246, 0.05)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#475569';
              e.currentTarget.style.background = 'transparent';
            }}>
              <Upload size={64} color="#94a3b8" style={{ margin: '0 auto 1rem' }} />
              <p style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: '#e2e8f0' }}>
                Drop video files or click to browse
              </p>
              <p style={{ fontSize: '0.875rem', color: '#64748b' }}>
                Supports MP4, AVI, MOV formats
              </p>
              <input
                type="file"
                multiple
                accept="video/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </div>
          </label>

          {files.length > 0 && (
            <div style={{ marginTop: '1.5rem' }}>
              <h3 style={{
                fontSize: '1.125rem',
                fontWeight: '600',
                marginBottom: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <FileVideo size={20} />
                Selected Files ({files.length})
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {files.map((file, idx) => (
                  <div key={idx} style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: 'rgba(51, 65, 85, 0.5)',
                    borderRadius: '0.5rem',
                    padding: '0.75rem 1rem'
                  }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        fontSize: '0.875rem',
                        color: '#e2e8f0',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {file.name}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>
                        {(file.size / (1024 * 1024)).toFixed(2)} MB
                      </div>
                    </div>
                    <button
                      onClick={() => removeFile(idx)}
                      style={{
                        marginLeft: '0.75rem',
                        color: '#f87171',
                        background: 'transparent',
                        border: 'none',
                        padding: '0.5rem',
                        borderRadius: '0.25rem',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(248, 113, 113, 0.1)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      <X size={20} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={handleAnalyze}
            disabled={analyzing || files.length === 0 || backendStatus !== 'connected'}
            style={{
              marginTop: '1.5rem',
              background: analyzing || files.length === 0 || backendStatus !== 'connected' 
                ? 'linear-gradient(135deg, #475569, #64748b)' 
                : 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
              color: 'white',
              fontWeight: '600',
              padding: '0.875rem 2rem',
              borderRadius: '0.5rem',
              border: 'none',
              cursor: analyzing || files.length === 0 || backendStatus !== 'connected' ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '1rem',
              transition: 'all 0.3s',
              margin: '0 auto',
              opacity: analyzing || files.length === 0 || backendStatus !== 'connected' ? 0.6 : 1
            }}
          >
            {analyzing ? (
              <>
                <div style={{
                  width: '20px',
                  height: '20px',
                  border: '2px solid white',
                  borderTopColor: 'transparent',
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite'
                }} />
                Analyzing...
              </>
            ) : (
              <>
                <Shield size={20} />
                Analyze Videos
              </>
            )}
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.2)',
            border: '1px solid #ef4444',
            borderRadius: '0.5rem',
            padding: '1rem',
            marginBottom: '2rem'
          }}>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <AlertCircle size={24} color="#fca5a5" style={{ flexShrink: 0, marginTop: '0.125rem' }} />
              <div>
                <p style={{ color: '#fca5a5', fontWeight: '600', margin: '0 0 0.5rem 0' }}>Error</p>
                <p style={{ color: '#fecaca', fontSize: '0.875rem', margin: 0 }}>{error}</p>
                {backendStatus !== 'connected' && (
                  <p style={{ color: '#fecaca', fontSize: '0.75rem', marginTop: '0.5rem' }}>
                    Make sure the backend is running: <code style={{
                      background: '#1e293b',
                      padding: '0.125rem 0.375rem',
                      borderRadius: '0.25rem'
                    }}>uvicorn main:app --reload --port 8000</code>
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Results Section */}
        {results && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Success Message */}
            <div style={{
              background: 'rgba(16, 185, 129, 0.2)',
              border: '1px solid #10b981',
              borderRadius: '0.5rem',
              padding: '1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <CheckCircle size={24} color="#6ee7b7" />
                <p style={{ color: '#6ee7b7', margin: 0, fontWeight: '600' }}>Analysis Complete!</p>
              </div>
              <button
                onClick={downloadPDF}
                style={{
                  background: '#10b981',
                  color: 'white',
                  fontWeight: '600',
                  padding: '0.5rem 1rem',
                  borderRadius: '0.5rem',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  transition: 'all 0.3s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#059669';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#10b981';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <Download size={20} />
                Download PDF Report
              </button>
            </div>

            {/* Cross-Video Matches */}
            {results.cross_video_matches && results.cross_video_matches.length > 0 && (
              <div style={{
                background: 'rgba(30, 41, 59, 0.5)',
                backdropFilter: 'blur(16px)',
                borderRadius: '1rem',
                padding: '1.5rem',
                border: '1px solid rgba(148, 163, 184, 0.2)'
              }}>
                <h2 style={{
                  fontSize: '1.5rem',
                  fontWeight: '700',
                  marginBottom: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  <Users size={28} color="#a78bfa" />
                  Cross-Video Person Matches
                </h2>
                <p style={{ color: '#cbd5e1', marginBottom: '1rem' }}>
                  {results.cross_video_matches.length} person(s) identified across multiple videos
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {results.cross_video_matches.map((match, idx) => (
                    <div key={idx} style={{
                      background: 'rgba(51, 65, 85, 0.5)',
                      borderRadius: '0.5rem',
                      padding: '1rem'
                    }}>
                      <h3 style={{
                        fontWeight: '600',
                        fontSize: '1.125rem',
                        marginBottom: '0.75rem',
                        color: '#c084fc'
                      }}>
                        Person #{match.person_id} - {match.color.charAt(0).toUpperCase() + match.color.slice(1)} clothing
                      </h3>
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                        gap: '0.75rem'
                      }}>
                        {match.appearances.map((app, appIdx) => (
                          <div key={appIdx} style={{
                            background: 'rgba(71, 85, 105, 0.5)',
                            borderRadius: '0.375rem',
                            padding: '0.75rem'
                          }}>
                            <p style={{ fontSize: '0.875rem', margin: '0.25rem 0' }}>
                              <span style={{ fontWeight: '500', color: '#93c5fd' }}>Video:</span> {app.video}
                            </p>
                            <p style={{ fontSize: '0.875rem', margin: '0.25rem 0' }}>
                              <span style={{ fontWeight: '500', color: '#93c5fd' }}>Frames:</span> {app.frames.slice(0, 5).join(', ')}
                              {app.frames.length > 5 && ` (+${app.frames.length - 5} more)`}
                            </p>
                            <p style={{ fontSize: '0.875rem', margin: '0.25rem 0' }}>
                              <span style={{ fontWeight: '500', color: '#93c5fd' }}>Times:</span> {app.frames.slice(0, 3).map(f => formatTime(f)).join(', ')}
                              {app.frames.length > 3 && '...'}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Individual Video Results */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {Object.entries(results.summary).map(([videoName, data]) => (
                <div key={videoName} style={{
                  background: 'rgba(30, 41, 59, 0.5)',
                  backdropFilter: 'blur(16px)',
                  borderRadius: '1rem',
                  padding: '1.5rem',
                  border: '1px solid rgba(148, 163, 184, 0.2)'
                }}>
                  <h2 style={{
                    fontSize: '1.5rem',
                    fontWeight: '700',
                    marginBottom: '1rem'
                  }}>{videoName}</h2>
                  
                  {/* Video Hash */}
                  <div style={{
                    marginBottom: '1rem',
                    padding: '0.75rem',
                    background: 'rgba(51, 65, 85, 0.5)',
                    borderRadius: '0.5rem'
                  }}>
                    <p style={{ fontSize: '0.875rem', color: '#94a3b8', marginBottom: '0.5rem' }}>SHA-256 Hash:</p>
                    <p style={{
                      fontSize: '0.75rem',
                      fontFamily: 'monospace',
                      color: '#cbd5e1',
                      wordBreak: 'break-all',
                      margin: 0
                    }}>{data.hash}</p>
                  </div>

                  {/* Weapons */}
                  {data.weapons && data.weapons.length > 0 ? (
                    <div style={{ marginBottom: '1.5rem' }}>
                      <h3 style={{
                        fontSize: '1.25rem',
                        fontWeight: '600',
                        marginBottom: '0.75rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        color: '#f87171'
                      }}>
                        <AlertCircle size={24} />
                        Weapons Detected ({data.weapons.length})
                      </h3>
                      <div style={{ overflowX: 'auto' }}>
                        <table style={{
                          width: '100%',
                          borderCollapse: 'collapse',
                          background: 'rgba(30, 41, 59, 0.3)',
                          borderRadius: '0.5rem',
                          overflow: 'hidden'
                        }}>
                          <thead>
                            <tr style={{ background: 'rgba(51, 65, 85, 0.8)' }}>
                              <th style={{
                                padding: '0.75rem',
                                textAlign: 'left',
                                fontWeight: '600',
                                fontSize: '0.75rem',
                                textTransform: 'uppercase',
                                color: '#cbd5e1'
                              }}>Type</th>
                              <th style={{
                                padding: '0.75rem',
                                textAlign: 'left',
                                fontWeight: '600',
                                fontSize: '0.75rem',
                                textTransform: 'uppercase',
                                color: '#cbd5e1'
                              }}>Frame</th>
                              <th style={{
                                padding: '0.75rem',
                                textAlign: 'left',
                                fontWeight: '600',
                                fontSize: '0.75rem',
                                textTransform: 'uppercase',
                                color: '#cbd5e1'
                              }}>Time</th>
                              <th style={{
                                padding: '0.75rem',
                                textAlign: 'left',
                                fontWeight: '600',
                                fontSize: '0.75rem',
                                textTransform: 'uppercase',
                                color: '#cbd5e1'
                              }}>Confidence</th>
                            </tr>
                          </thead>
                          <tbody>
                            {data.weapons.map((weapon, idx) => (
                              <tr key={idx} style={{
                                borderTop: '1px solid rgba(71, 85, 105, 0.3)',
                                background: idx % 2 === 0 ? 'rgba(30, 41, 59, 0.2)' : 'transparent'
                              }}>
                                <td style={{
                                  padding: '0.75rem',
                                  color: '#e2e8f0',
                                  textTransform: 'capitalize'
                                }}>{weapon.type}</td>
                                <td style={{ padding: '0.75rem', color: '#e2e8f0' }}>{weapon.frame}</td>
                                <td style={{ padding: '0.75rem', color: '#e2e8f0' }}>{formatTime(weapon.frame)}</td>
                                <td style={{ padding: '0.75rem' }}>
                                  <span style={{
                                    display: 'inline-block',
                                    padding: '0.25rem 0.5rem',
                                    borderRadius: '0.25rem',
                                    fontSize: '0.75rem',
                                    fontWeight: '600',
                                    background: weapon.confidence > 0.8 ? 'rgba(239, 68, 68, 0.2)' :
                                               weapon.confidence > 0.6 ? 'rgba(234, 179, 8, 0.2)' :
                                               'rgba(59, 130, 246, 0.2)',
                                    color: weapon.confidence > 0.8 ? '#fca5a5' :
                                          weapon.confidence > 0.6 ? '#fde047' :
                                          '#93c5fd'
                                  }}>
                                    {(weapon.confidence * 100).toFixed(1)}%
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    <div style={{
                      marginBottom: '1.5rem',
                      padding: '1rem',
                      background: 'rgba(16, 185, 129, 0.1)',
                      border: '1px solid rgba(16, 185, 129, 0.3)',
                      borderRadius: '0.5rem'
                    }}>
                      <p style={{ color: '#6ee7b7', margin: 0 }}>No weapons detected in this video</p>
                    </div>
                  )}

                  {/* Persons */}
                  {data.persons && data.persons.length > 0 && (
                    <div>
                      <h3 style={{
                        fontSize: '1.25rem',
                        fontWeight: '600',
                        marginBottom: '0.75rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        color: '#60a5fa'
                      }}>
                        <Users size={24} />
                        Persons Detected ({data.persons.length})
                      </h3>
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                        gap: '0.75rem'
                      }}>
                        {data.persons.slice(0, 12).map((person, idx) => (
                          <div key={idx} style={{
                            background: 'rgba(51, 65, 85, 0.5)',
                            borderRadius: '0.5rem',
                            padding: '0.75rem'
                          }}>
                            <p style={{ fontSize: '0.875rem', margin: '0.25rem 0' }}>
                              <span style={{ fontWeight: '500' }}>Frame:</span> {person.frame} ({formatTime(person.frame)})
                            </p>
                            <p style={{ fontSize: '0.875rem', margin: '0.25rem 0' }}>
                              <span style={{ fontWeight: '500' }}>Color:</span>{' '}
                              <span style={{ textTransform: 'capitalize' }}>{person.color}</span>
                            </p>
                          </div>
                        ))}
                      </div>
                      {data.persons.length > 12 && (
                        <p style={{ fontSize: '0.875rem', color: '#94a3b8', marginTop: '0.75rem' }}>
                          + {data.persons.length - 12} more detections...
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default App;