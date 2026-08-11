import React, { useState, useEffect } from 'react';
import { Droplets, Thermometer, Power, Settings, Clock, Zap, Leaf, Sun, Wind, AlertTriangle } from 'lucide-react';
import "./Plants.css";
import API_BASE from '../config/config';

const Plants = () => {
    const [showSettings, setShowSettings] = useState(false);
    const [duration, setDuration] = useState(5);
    const [threshold, setThreshold] = useState(30);
    const [soilMoisture, setSoilMoisture] = useState(0);
    const [autoMode, setAutoMode] = useState(false);
    const [lastWatered, setLastWatered] = useState("?");
    const [pumpStatus, setPumpStatus] = useState("OFF");

    useEffect(() => {
        const fetchSoilMoisture = async () => {
            try {
                const response = await fetch(API_BASE + "/soil/getAll", {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });
                const data = await response.json();
                if (data && data.length > 0) {
                    const lastEntry = data[data.length - 1];
                    setSoilMoisture(lastEntry.soilMoisture);
                }
            } catch (error) {
                console.error("Error fetching soil moisture:", error);
            }
        };

        fetchSoilMoisture();

        const interval = setInterval(fetchSoilMoisture, 60000);
        return () => clearInterval(interval);
    }, []);

    const sendPumpCommand = async (mode) => {
        try {
            const url = `${API_BASE}/device/pump?mode=${mode}&duration=${duration * 1000}&threshold=${threshold}`;
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            const text = await response.text();
            console.log("Pump response: ", text);

            const lines = text.split('\n');
            lines.forEach(line => {
                if (line.startsWith("LastWatered:")) {
                    const ms = parseInt(line.split(":")[1].trim());
                    const date = new Date(ms);
                    setLastWatered(date.toLocaleString());
                }
                if (line.startsWith("PumpMode:")) {
                    setPumpStatus(line.split(":")[1].trim());
                }
            })
        } catch (error) {
            console.error("Error sending pump command: ", error);
        }
    };

    const toggleAutoMode = () => {
        const newMode = !autoMode;
        setAutoMode(newMode);
        sendPumpCommand(newMode ? "auto" : "off");
    };

    const startManualWatering = () => {
        sendPumpCommand("on");
    };

    return (
        <div className="plants-container">
            <div className="stars">
                <div></div><div></div><div></div><div></div><div></div>
                <div></div><div></div><div></div><div></div><div></div>
            </div>

            <div className="plants-content">
                <div className="plants-header">
                    <h1>🪴 Plants Control</h1>
                    <div className="header-stats">
                        <div className="stat-badge">
                            <span className="stat-value">{soilMoisture}%</span>
                            <span className="stat-label">MOISTURE</span>
                        </div>
                        <div className="stat-badge">
                            <span className="stat-value">OFF</span>
                            <span className="stat-label">PUMP</span>
                        </div>
                        <div className="stat-badge">
                            <span className="stat-value">{autoMode ? 'AUTO ON' : 'AUTO OFF'}</span>
                            <span className="stat-label">MODE</span>
                        </div>
                    </div>
                </div>

                <div className="environmental-cards">
                    <div className="env-card soil-card">
                        <div className="card-header">
                            <Thermometer className="card-icon" />
                            <span className="card-title">Soil Conditions</span>
                        </div>
                        <div className="soil-display">
                            <span className="primary-value">{soilMoisture}%</span>
                            <span className="secondary-text">moisture level</span>
                            <div className="moisture-indicator">
                                <div className="moisture-bar good" style={{ width: `${soilMoisture}%` }} />
                            </div>
                        </div>
                    </div>

                    <div className="env-card mode-card active-mode">
                        <div className="mode-status">
                            <Zap className="mode-icon" />
                            <span className="mode-title">Auto Irrigation</span>
                            <span className="mode-subtitle">Threshold: {threshold}%</span>
                        </div>
                    </div>
                </div>

                <div className="plant-zones">


                    <div className="plant-zone greenhouse-zone zone-active">
                        <div className="zone-info">
                            <span className="zone-name">Auto System</span>
                            <span className="zone-status">Monitoring</span>
                        </div>
                        <div className="zone-metrics">
                            <span className="zone-value">&lt;{threshold}%</span>
                            <Leaf className="zone-icon" />
                        </div>
                    </div>

                    <div className="plant-zone settings-zone" onClick={() => setShowSettings(!showSettings)}>
                        <div className="zone-info">
                            <span className="zone-name">Settings</span>
                            <span className="zone-status">{duration}s duration</span>
                        </div>
                        <div className="zone-metrics">
                            <span className="zone-value">Config</span>
                            <Settings className="zone-icon" />
                        </div>
                    </div>
                </div>

                <div className="main-control-panel">
                    <div className="panel-header">
                        <h2 className="panel-title">Garden Zone Control</h2>
                        <span className="panel-status status-ready">
                            SYSTEM READY
                        </span>
                    </div>

                    <div className="moisture-visualization">
                        <div className="moisture-chart">
                            <div className="chart-background">
                                <div className="chart-fill fill-good" style={{ width: `${soilMoisture}%` }} />
                            </div>
                            <div className="threshold-marker" style={{ left: `${threshold}%` }}>
                                <div className="marker-line"></div>
                                <span className="marker-label">{threshold}%</span>
                            </div>
                        </div>

                        <div className="moisture-labels">
                            <span className="label-start">0%</span>
                            <span className="label-center">Soil Moisture Level</span>
                            <span className="label-end">100%</span>
                        </div>
                    </div>

                    <div className="control-actions">
                        <button className="action-button pump-button button-ready"
                            onClick={startManualWatering}
                        >
                            <Power className="button-icon" />
                            <div className="button-text">
                                <span className="button-title">START IRRIGATION</span>
                                <span className="button-subtitle">{duration}s duration</span>
                            </div>
                        </button>

                        <button
                            className={`action-button mode-button ${autoMode ? 'button-active' : ''}`}
                            onClick={toggleAutoMode}
                        >
                            <Zap className="button-icon" />
                            <div className="button-text">
                                <span className="button-title">AUTO MODE</span>
                                <span className="button-subtitle">{autoMode ? 'Enabled' : 'Disabled'}</span>
                            </div>
                        </button>
                    </div>
                </div>

                {/* Settings Panel */}
                {showSettings && (
                    <div className="settings-panel">
                        <div className="settings-header">
                            <h3 className="settings-title">Irrigation Settings</h3>
                            <button
                                onClick={() => setShowSettings(false)}
                                className="settings-close"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="settings-grid">
                            <div className="setting-item">
                                <label className="setting-label">
                                    Moisture Threshold
                                    <span className="setting-value">{threshold}%</span>
                                </label>
                                <input
                                    type="range"
                                    min="10"
                                    max="80"
                                    value={threshold}
                                    onChange={(e) => setThreshold(parseInt(e.target.value))}
                                    className="setting-slider"
                                />
                                <div className="slider-labels">
                                    <span>10%</span>
                                    <span>80%</span>
                                </div>
                            </div>

                            <div className="setting-item">
                                <label className="setting-label">
                                    Watering Duration
                                    <span className="setting-value">{duration}s</span>
                                </label>
                                <input
                                    type="range"
                                    min="2"
                                    max="60"
                                    value={duration}
                                    onChange={(e) => setDuration(parseInt(e.target.value))}
                                    className="setting-slider"
                                />
                                <div className="slider-labels">
                                    <span>2s</span>
                                    <span>60s</span>
                                </div>
                            </div>
                        </div>

                        <div className="settings-info">
                            <AlertTriangle className="info-icon" />
                            <span>System will automatically water when moisture drops below threshold</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Plants;