import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import axios from "axios";
import "./Climate.css"
import API_BASE from '../config/config';

const Climate = () => {
  const [zones, setZones] = useState([
    {
      id: 1,
      name: "Living Room",
      currentTemp: 22.5,
      targetTemp: 23,
      humidity: 45,
      mode: "heat",
      fanSpeed: "medium",
      isOn: true,
      schedule: { enabled: true, time: "07:00", temp: 21 }
    },
    {
      id: 2,
      name: "Bedroom",
      currentTemp: 21.8,
      targetTemp: 22,
      humidity: 48,
      mode: "cool",
      fanSpeed: "low",
      isOn: true,
      schedule: { enabled: true, time: "22:00", temp: 20 }
    },
    {
      id: 3,
      name: "Kitchen",
      currentTemp: 24.2,
      targetTemp: 22,
      mode: "auto",
      fanSpeed: "high",
      humidity: 52,
      isOn: false,
      schedule: { enabled: false, time: "06:00", temp: 22 }
    },
    {
      id: 4,
      name: "Office",
      currentTemp: 23.1,
      targetTemp: 24,
      humidity: 43,
      mode: "heat",
      fanSpeed: "auto",
      isOn: true,
      schedule: { enabled: true, time: "08:00", temp: 23 }
    }
  ]);

  const [selectedZone, setSelectedZone] = useState(1);
  const [weatherData, setWeatherData] = useState({
    outdoor: 0,
    humidity: 0,
  });
  const [climateHistory, setClimateHistory] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);
  const [city, setCity] = useState('Cluj-Napoca');
  const [deviceState, setDeviceState] = useState(null);

  useEffect(() => {
    const fetchClimate = () => {
      fetch(API_BASE + "/climate/getAll", {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
        .then(res => res.json())
        .then(data => {
          setClimateHistory(data);
          setZones(prevZones =>
            prevZones.map(zone => {
              const zoneData = data.find(item => item.zoneId === zone.id);
              if (!zoneData) return zone;

              let newMode = zone.mode;
              if (zone.mode === "auto") {
                if (zoneData.temperature < zone.targetTemp) {
                  newMode = "heat";
                } else if (zoneData.temperature > zone.targetTemp) {
                  newMode = "cool";
                }
              }

              return {
                ...zone,
                currentTemp: zoneData.temperature,
                humidity: zoneData.humidity,
                mode: newMode
              };
            })
          );
        })
        .catch(err => console.error(err));
    };

    fetchClimate();
    const interval = setInterval(fetchClimate, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchDeviceState = () => {
      fetch(`${API_BASE}/device/state`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
        .then(res => res.json())
        .then(data => setDeviceState(data))
        .catch(err => console.error('Error fetching device state:', err));
    };

    fetchDeviceState();
    const interval = setInterval(fetchDeviceState, 2000);
    return () => clearInterval(interval);
  }, []);

  const groupByDay = (history) => {
    const grouped = {};

    history.forEach(item => {
      const day = new Date(item.timestamp).toLocaleDateString('ro-RO');
      if (!grouped[day]) grouped[day] = [];
      grouped[day].push(item);
    });

    return grouped;
  };

  const groupedData = groupByDay(climateHistory);
  const days = Object.keys(groupedData).sort((a, b) => new Date(b) - new Date(a));

  useEffect(() => {
    if (days.length > 0 && !selectedDay) setSelectedDay(days[0]);
  }, [days, selectedDay]);

  const fetchWeather = async () => {
    try {
      const apiKey = "3be564ada6059b34698abfbd7c36c5c5";
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
      const response = await axios.get(url);
      const data = response.data;
      console.log(response);

      setWeatherData({
        outdoor: data.main.temp,
        humidity: data.main.humidity,
        condition: data.weather[0].main
      });
    } catch (err) {
      console.log("Error fetching weather data!");
    }
  };

  const sendFanCommand = async (zone) => {
    try {
      let url = "";

      if (zone.mode === "off") {
        url = `${API_BASE}/device/fan?mode=off`;
      } else if (zone.mode === "fan") {
        url = `${API_BASE}/device/fan?mode=on&speed=${zone.fanSpeed}`;
      } else if (zone.mode === "heat" || zone.mode === "cool") {
        url = `${API_BASE}/device/fan?mode=${zone.mode}&speed=${zone.fanSpeed}&targetTemp=${zone.targetTemp}`;
      } else if (zone.mode === "auto") {
        url = `${API_BASE}/device/fan?mode=auto&speed=${zone.fanSpeed}&targetTemp=${zone.targetTemp}`;
      }

      console.log(url);
      await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
    } catch (err) {
      console.error("Error sending fan command", err);
    }
  };

  const updateZone = (zoneId, updates) => {
    setZones(prevZones =>
      prevZones.map(zone =>
        zone.id === zoneId ? { ...zone, ...updates } : zone
      )
    );
  };

  const toggleZone = (zoneId) => {
    const zone = zones.find(z => z.id === zoneId);
    const newState = !zone.isOn;
    const updatedZone = { ...zone, isOn: newState, mode: newState ? "fan" : "off" };
    updateZone(zoneId, updatedZone);
    sendFanCommand(updatedZone);
  };

  const adjustTargetTemp = (zoneId, change) => {
    const zone = zones.find(z => z.id === zoneId);
    const newTemp = Math.max(10, Math.min(35, zone.targetTemp + change));
    updateZone(zoneId, { targetTemp: newTemp });
  };

  const changeMode = async (zoneId, newMode) => {
    const zone = zones.find(z => z.id === zoneId);
    const updatedZone = { ...zone, mode: newMode };

    updateZone(zoneId, updatedZone);
    sendFanCommand(updatedZone);
  };

  const changeFanSpeed = (zoneId, newSpeed) => {
    const zone = zones.find(z => z.id === zoneId);
    const updatedZone = { ...zone, fanSpeed: newSpeed };

    updateZone(zoneId, updatedZone);
    sendFanCommand(updatedZone);
  };

  const getModeIcon = (mode) => {
    const icons = {
      heat: "🔥",
      cool: "❄️",
      auto: "🔄",
      fan: "💨",
      off: "⏸️"
    };
    return icons[mode] || "🌡️";
  };

  const getModeColor = (mode) => {
    const colors = {
      heat: "#ff6b35",
      cool: "#4a90e2",
      auto: "#50c878",
      fan: "#9b59b6",
      off: "#95a5a6"
    };
    return colors[mode] || "#ffffff";
  };

  return (
    <div className="climate-container">

      <div className="stars">
        <div></div><div></div><div></div><div></div><div></div>
        <div></div><div></div><div></div><div></div><div></div>
      </div>
      <div className="climate-content">
        <div className="climate-header">
          <h1>🌡️ Climate Control</h1>
          <div className="climate-stats">
            <div className="stat-card">
              <span className="stat-value">{zones.filter(z => z.isOn).length}</span>
              <span className="stat-label">Active Zones</span>
            </div>
          </div>
        </div>

        <div className="climate-overview">
          <div className="weather-card">
            <h3>🌤️ Outdoor Weather</h3>
            <div className="weather-input">
              <input
                type="text"
                placeholder="Enter city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
              <button onClick={fetchWeather}>Update</button>
            </div>
            <div className="weather-info">
              <span className="outdoor-temp">{weatherData.outdoor}°C</span>
              <span className="outdoor-humidity">{weatherData.humidity}% humidity</span>
            </div>
          </div>
        </div>

        {deviceState && (
          <div style={{
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '16px',
            padding: '20px',
            marginBottom: '20px'
          }}>
            <h3 style={{ color: 'white', marginTop: 0, marginBottom: '15px' }}>
              🔍 System Status (Live)
            </h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '12px',
              fontFamily: 'monospace',
              fontSize: '13px',
              color: 'rgba(255,255,255,0.8)'
            }}>
              <div>
                Fan Mode: <strong style={{ color: '#4ade80' }}>{deviceState.fanMode}</strong>
              </div>
              <div>
                Fan Speed: <strong>{deviceState.fanSpeed}</strong>
              </div>
              <div>
                Target: <strong style={{ color: '#fbbf24' }}>{deviceState.targetTemp}°C</strong>
              </div>
              <div>
                Current: <strong>
                  {climateHistory.length > 0
                    ? `${climateHistory[climateHistory.length - 1].temperature}°C`
                    : '--'}
                </strong>
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                Last Command: <strong style={{ color: '#60a5fa' }}>
                  {deviceState.pendingCommand || 'none'}
                </strong>
              </div>
              <div>
                Status: <strong style={{ color: deviceState.commandExecuted ? '#4ade80' : '#fbbf24' }}>
                  {deviceState.commandExecuted ? '✓ executed' : '⏳ pending'}
                </strong>
              </div>
              <div>
                Away: <strong>{deviceState.away ? 'ON' : 'OFF'}</strong>
              </div>
            </div>
          </div>
        )}

        <div className="zone-tabs">
          {zones.map(zone => (
            <button
              key={zone.id}
              className={`zone-tab ${selectedZone === zone.id ? 'active' : ''} ${!zone.isOn ? 'disabled' : ''}`}
              onClick={() => setSelectedZone(zone.id)}
            >
              <span className="zone-name">{zone.name}</span>
              <span className="zone-temp">{zone.currentTemp}°C</span>
              <span
                className="zone-mode"
                style={{ color: getModeColor(zone.mode) }}
              >
                {getModeIcon(zone.mode)}
              </span>
            </button>
          ))}
        </div>

        {zones.filter(zone => zone.id === selectedZone).map(zone => (
          <div key={zone.id} className="zone-detail">
            <div className="zone-header">
              <div className="zone-info">
                <h2>{zone.name}</h2>
                <span className={`zone-status ${zone.isOn ? 'on' : 'off'}`}>
                  {zone.isOn ? 'ACTIVE' : 'OFF'}
                </span>
              </div>
              <button
                className={`zone-toggle ${zone.isOn ? 'on' : 'off'}`}
                onClick={() => toggleZone(zone.id)}
              >
                <div className="toggle-circle"></div>
              </button>
            </div>

            {zone.isOn && (
              <div className="zone-controls">
                <div className="temp-control-section">
                  <div className="current-temp">
                    <span className="temp-label">Current</span>
                    <span className="temp-value">{climateHistory.length > 0 ? `${climateHistory[climateHistory.length - 1].temperature}°C` : "--"}</span>
                    <span className="humidity">💧 {climateHistory.length > 0 ? `${climateHistory[climateHistory.length - 1].humidity}%` : "--"}</span>
                  </div>

                  <div className="target-temp">
                    <span className="temp-label">Target</span>
                    <div className="temp-adjuster">
                      <button
                        className="temp-btn decrease"
                        onClick={() => adjustTargetTemp(zone.id, -0.5)}
                      >
                        -
                      </button>
                      <span className="target-temp-value">{zone.targetTemp}°C</span>
                      <button
                        className="temp-btn increase"
                        onClick={() => adjustTargetTemp(zone.id, 0.5)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <div className="control-section">
                  <h4>📈 Temperature & Humidity History</h4>
                  <div className="day-navigation">
                    <button
                      className="day-btn"
                      onClick={() => {
                        const index = days.indexOf(selectedDay);
                        if (index > 0) setSelectedDay(days[index - 1]);
                      }}
                    >
                      &lt;
                    </button>
                    <span>{selectedDay}</span>
                    <button
                      className="day-btn"
                      onClick={() => {
                        const index = days.indexOf(selectedDay);
                        if (index < days.length - 1) setSelectedDay(days[index + 1]);
                      }}
                    >
                      &gt;
                    </button>

                  </div>
                  {climateHistory.length > 0 && selectedDay && groupedData[selectedDay] && (
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={groupedData[selectedDay]}>
                        <XAxis dataKey="timestamp" tickFormatter={ts => new Date(ts).toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })} />
                        <YAxis yAxisId="left" label={{ value: '°C', position: 'insideLeft' }} />
                        <YAxis yAxisId="right" orientation="right" label={{ value: '%', angle: 0, position: 'insideRight' }} />
                        <Tooltip labelFormatter={ts => new Date(ts).toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} />
                        <Line yAxisId="left" type="monotone" dataKey="temperature" stroke="#e74c3c" name="Temperature (°C)" />
                        <Line yAxisId="right" type="monotone" dataKey="humidity" stroke="#3498db" name="Humidity (%)" />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </div>

                <div className="control-section">
                  <h4>Mode</h4>
                  <div className="mode-buttons">
                    {['heat', 'cool', 'auto', 'fan', 'off'].map(mode => (
                      <button
                        key={mode}
                        className={`mode-btn ${zone.mode === mode ? 'active' : ''}`}
                        onClick={() => changeMode(zone.id, mode)}
                        style={{
                          backgroundColor: zone.mode === mode ? getModeColor(mode) : 'transparent',
                          borderColor: getModeColor(mode)
                        }}
                      >
                        <span className="mode-icon">{getModeIcon(mode)}</span>
                        <span className="mode-name">{mode.toUpperCase()}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="control-section">
                  <h4>Fan Speed</h4>
                  <div className="fan-buttons">
                    {['low', 'medium', 'high', 'auto'].map(speed => (
                      <button
                        key={speed}
                        className={`fan-btn ${zone.fanSpeed === speed ? 'active' : ''}`}
                        onClick={() => changeFanSpeed(zone.id, speed)}
                      >
                        {speed.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Climate;