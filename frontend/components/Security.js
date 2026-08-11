import React, { useState, useEffect } from 'react';
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import "./Security.css"
import API_BASE from '../config/config';

const Security = () => {
  const [armingMode, setArmingMode] = useState(() => {
    return localStorage.getItem("armingMode") || "home";
  });
  const [selectedTab, setSelectedTab] = useState('motion');
  const [smokeStatus, setSmokeStatus] = useState();
  const [gasStatus, setGasStatus] = useState();
  const [alerts, setAlerts] = useState([]);
  const [fingerprints, setFingerprints] = useState([]);
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [enrollFirstName, setEnrollFirstName] = useState('');
  const [enrollLastName, setEnrollLastName] = useState('');
  const [enrollUsername, setEnrollUsername] = useState('');
  const [enrollPassword, setEnrollPassword] = useState('');

  const toggleSystem = async (mode) => {
    setArmingMode(mode);
    localStorage.setItem("armingMode", mode);
    try {
      const url = `${API_BASE}/device/motion?mode=${mode}`;
      const response = await fetch(url, {
        method: 'POST', headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const text = await response.text();
      console.log("Arduino response:", text);
    } catch (err) {
      console.error("Error sending motion command to Arduino", err);
    }
  };

  useEffect(() => {
    fetch(API_BASE + "/alert/getAll", {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    })
      .then(res => res.json())
      .then(data => setAlerts(data))
      .catch(err => console.error("Error fetching alerts:", err));

    const socket = new SockJS(API_BASE + "/ws");
    const stompClient = new Client({
      webSocketFactory: () => socket,
      reconnectDelay: 5000,
    });

    stompClient.onConnect = () => {
      stompClient.subscribe("/topic/alerts", (msg) => {
        const newAlert = JSON.parse(msg.body);

        setAlerts((prev) => [...prev, newAlert]);
      });
    };

    stompClient.activate();

    return () => stompClient.deactivate();
  }, []);

  useEffect(() => {
    if (selectedTab === 'fingerprint') {
      fetch(`${API_BASE}/user/auth/getAll`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
        .then(res => res.json())
        .then(data => {
          setFingerprints(data);
        })
        .catch(err => console.error("Error fetching fingerprints:", err));
    }
  }, [selectedTab]);

  const enrollFingerprint = async () => {
    try {
      const fpId = fingerprints.length + 1;

      await fetch(`${API_BASE}/device/enroll?fpId=${fpId}`, {
        method: 'POST', headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      await fetch(`${API_BASE}/user/auth/enroll?fpId=${fpId}&firstName=${enrollFirstName}&lastName=${enrollLastName}&username=${enrollUsername}&password=${enrollPassword}`, {
        method: 'POST', headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      const response = await fetch(`${API_BASE}/user/auth/getAll`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      setFingerprints(data);

      setShowEnrollModal(false);
      setEnrollFirstName('');
      setEnrollLastName('');
      alert("Fingerprint successfully enrolled! Place finger on the sensor.");
    } catch (err) {
      console.error("Error enrolling fingerprint", err);
    }
  };

  const deleteAlert = async (id) => {
    try {
      await fetch(`${API_BASE}/alert/delete/${id}`, {
        method: "DELETE",
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      setAlerts(prev => prev.filter(alert => alert.id !== id));
    } catch (err) {
      console.error("Error deleting alert", err);
    }
  };

  const getActiveAlerts = () => alerts.filter(alert => !alert.resolved);

  return (
    <div className="plants-container">
      <div className="stars">
        <div></div><div></div><div></div><div></div><div></div>
        <div></div><div></div><div></div><div></div><div></div>
      </div>
      <div className="security-container">
        <div className="security-content">
          <div className="security-header">
            <div className="security-title">
              <h1>🔒 Security System</h1>
              <div className={`system-status ${armingMode}`}>
                <div className="status-indicator"></div>
                <span className="status-text">{armingMode.toUpperCase()} MODE</span>
              </div>
            </div>
          </div>

          <div className="arming-controls">
            <h3>System Control</h3>
            <div className="arm-buttons">
              <button
                className={`arm-btn ${armingMode === 'home' ? 'active' : ''}`}
                onClick={() => toggleSystem('home')}
              >
                <span className="arm-icon">🏠</span>
                <span>Home</span>
              </button>
              <button
                className={`arm-btn ${armingMode === 'away' ? 'active' : ''}`}
                onClick={() => toggleSystem('away')}
              >
                <span className="arm-icon">🚪</span>
                <span>Away</span>
              </button>
            </div>
          </div>

          <div className="security-tabs">
            <button
              className={`tab ${selectedTab === 'motion' ? 'active' : ''}`}
              onClick={() => setSelectedTab('motion')}
            >
              Motion Sensors
            </button>
            <button
              className={`tab ${selectedTab === 'smokeGas' ? 'active' : ''}`}
              onClick={() => setSelectedTab('smokeGas')}
            >
              Smoke/Gas Detectors
            </button>
            <button
              className={`tab ${selectedTab === 'fingerprint' ? 'active' : ''}`}
              onClick={() => setSelectedTab('fingerprint')}
            >
              Fingerprint Access
            </button>
            <button
              className={`tab ${selectedTab === 'alerts' ? 'active' : ''}`}
              onClick={() => setSelectedTab('alerts')}
            >
              Alerts ({getActiveAlerts().length})
            </button>
          </div>

          <div className="tab-content">
            {selectedTab === 'motion' && (
              <div className="sensors-grid">
                <div className="sensor-card">
                  <div className="sensor-header">
                    <span
                      className="sensor-icon"
                      style={{ color: armingMode === 'away' ? '#e74c3c' : '#27ae60' }}
                    >
                      👁️
                    </span>
                    <div className="sensor-info">
                      <h4>Motion Sensor</h4>
                    </div>
                  </div>
                  <div
                    className={`sensor-status ${armingMode === 'away' ? 'alarm' : 'normal'
                      }`}
                  >
                    {armingMode === 'away' ? 'Activated' : 'Deactivated'}
                  </div>
                </div>
              </div>
            )}

            {selectedTab === 'smokeGas' && (
              <div className="smoke-gas-section">
                <div className="sensor-card">
                  <span>Smoke Sensor</span>
                  <span className={`sensor-status ${smokeStatus}`}>
                    {smokeStatus === 'normal' ? 'Normal' : 'Alarm'}
                  </span>
                </div>

                <div className="sensor-card">
                  <span>Gas Sensor</span>
                  <span className={`sensor-status ${gasStatus}`}>
                    {gasStatus === 'normal' ? 'Normal' : 'Alarm'}
                  </span>
                </div>
              </div>
            )}

            {selectedTab === 'fingerprint' && (
              <div className="fingerprint-section">
                <h3>Authorized Fingerprints</h3>
                <button
                  className="arm-btn"
                  onClick={() => setShowEnrollModal(true)}
                  style={{ marginBottom: '20px' }}
                >
                  <span className="arm-icon">👆</span>
                  <span>Add Fingerprint</span>
                </button>

                {showEnrollModal && (
                  <div style={{
                    background: 'rgba(255,255,255,0.1)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '12px',
                    padding: '20px',
                    marginBottom: '20px'
                  }}>
                    <h4 style={{ color: 'white', marginBottom: '15px' }}>New Fingerprint</h4>
                    <input
                      type="text"
                      placeholder="First Name"
                      value={enrollFirstName}
                      onChange={(e) => setEnrollFirstName(e.target.value)}
                      className="custom-input"
                    />
                    <input
                      type="text"
                      placeholder="Last Name"
                      value={enrollLastName}
                      onChange={(e) => setEnrollLastName(e.target.value)}
                      className="custom-input"
                    />
                    <input type="text" placeholder="Username" value={enrollUsername} onChange={(e) => setEnrollUsername(e.target.value)} className="custom-input" />
                    <input type="password" placeholder="Password" value={enrollPassword} onChange={(e) => setEnrollPassword(e.target.value)} className="custom-input" />
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button
                        className="arm-btn active"
                        onClick={enrollFingerprint}
                      >
                        <span>✓ Confirm</span>
                      </button>
                      <button
                        className="arm-btn"
                        onClick={() => setShowEnrollModal(false)}
                      >
                        <span>✕ Cancel</span>
                      </button>
                    </div>
                  </div>
                )}
                <div className="users-list">
                  {fingerprints.length === 0 && <p>No enrolled fingerprints</p>}
                  {fingerprints.map(user => (
                    <div key={user.id} className="user-card enrolled">
                      <span className="user-name">{user.firstName} {user.lastName} 👤</span>
                      <span className="user-status">Enrolled</span>
                      <span className="fp-id">FP ID: {user.fpId}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}


            {selectedTab === 'alerts' && (
              <div className="alerts-section">
                {alerts.length === 0 && <p>No alerts</p>}
                {alerts.map(alert => (
                  <div key={alert.id} className="alert-card">
                    <div className="alert-icon">⚠️</div>
                    <div className="alert-content">
                      <div className="alert-message">{alert.message}</div>
                      <div className="alert-timestamp">{new Date(alert.timestamp).toLocaleString()}</div>
                    </div>
                    <button
                      className="delete-alert-btn"
                      onClick={() => deleteAlert(alert.id)}
                    >
                      ✖
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Security;
