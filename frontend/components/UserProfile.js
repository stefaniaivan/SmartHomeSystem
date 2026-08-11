import React, { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import "./UserProfile.css";
import { CirclePicker } from "react-color";
import API_BASE from "../config/config";

function UserProfile({ users }) {
    const { id } = useParams();
    const user = users.find((u) => u.id === parseInt(id));
    const [background, setBackground] = useState("#fff");
    const debounceTimeout = useRef(null);
    const [temperature, setTemperature] = useState(22);
    const [humidity, setHumidity] = useState(45);
    const [workDays, setWorkDays] = useState([1, 2, 3, 4, 5]);
    const [wakeTime, setWakeTime] = useState("07:00");
    const [sleepTime, setSleepTime] = useState("23:00");
    const [workStart, setWorkStart] = useState("08:00");
    const [workEnd, setWorkEnd] = useState("17:00");
    const [sleepTemp, setSleepTemp] = useState(18);
    const [ecoTemp, setEcoTemp] = useState(16);
    const [autoPreferences, setAutoPreferences] = useState(false);

    useEffect(() => {
        if (!id) return;

        fetch(`${API_BASE}/preferences/${id}`, {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        })
            .then(res => {
                if (!res.ok) throw new Error('Preferences not found');
                return res.json();
            })
            .then(data => {
                setAutoPreferences(data.autoPreferences ?? false);
                setTemperature(data.preferredTemp ?? 22);
                setSleepTemp(data.sleepTemp ?? 18);
                setEcoTemp(data.ecoTemp ?? 16);
                setWakeTime(data.wakeTime ?? '07:00');
                setSleepTime(data.sleepTime ?? '23:00');
                setWorkStart(data.workStart ?? '08:00');
                setWorkEnd(data.workEnd ?? '17:00');
                setWorkDays(data.workDays ? data.workDays.split(',').map(Number) : [1, 2, 3, 4, 5]);

                const r = data.preferredR ?? 255;
                const g = data.preferredG ?? 180;
                const b = data.preferredB ?? 80;
                const hex = '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
                setBackground(hex);
            })
            .catch(err => console.error('Error loading preferences:', err));
    }, [id]);

    const updatePreference = (params, successMessage) => {
        const query = new URLSearchParams(params);
        fetch(`${API_BASE}/preferences/${id}?${query}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        })
            .then(res => {
                if (!res.ok) throw new Error('Failed to save');
                return res.json();
            })
            .then(() => console.log(successMessage))
            .catch(err => console.error('Error saving preferences:', err));
    };

    const handleChangeComplete = (color) => {
        if (debounceTimeout.current) {
            clearTimeout(debounceTimeout.current);
        }
        setBackground(color.hex);
        debounceTimeout.current = setTimeout(() => {
            fetch(
                `${API_BASE}/device/led?mode=on&r=${color.rgb.r}&g=${color.rgb.g}&b=${color.rgb.b}`,
                {
                    method: "POST",
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                }
            )
                .then(() => console.log(`LED set to RGB(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b})`))
                .catch((error) => console.error("Error setting LED color:", error));
        }, 200);
    };

    const handleTemperatureSet = () => {
        fetch(
            `${API_BASE}/device/fan?mode=auto&speed=auto&targetTemp=${temperature}`,
            {
                method: "POST",
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            }
        )
            .then(() => console.log(`Temperature set to ${temperature}°C`))
            .catch((error) => console.error("Error setting temperature:", error));

        updatePreference({ preferredTemp: temperature }, 'Comfort temperature saved');
    };

    const handleSleepTempSave = () => {
        updatePreference({ sleepTemp: sleepTemp }, 'Sleep temperature saved');
    };

    const handleEcoTempSave = () => {
        updatePreference({ ecoTemp: ecoTemp }, 'Eco temperature saved');
    };

    const handleScheduleSave = () => {
        updatePreference({
            wakeTime: wakeTime,
            sleepTime: sleepTime,
            workStart: workStart,
            workEnd: workEnd,
            workDays: workDays.sort((a, b) => a - b).join(',')
        }, 'Schedule saved');
    };

    const handleColorSave = () => {
        const r = parseInt(background.slice(1, 3), 16);
        const g = parseInt(background.slice(3, 5), 16);
        const b = parseInt(background.slice(5, 7), 16);

        handleChangeComplete({
            hex: background,
            rgb: { r, g, b }
        });

        updatePreference({
            preferredR: r,
            preferredG: g,
            preferredB: b
        }, 'Preferred color saved');
    };

    const handleAutoPreferencesToggle = () => {
        const newState = !autoPreferences;
        setAutoPreferences(newState);
        updatePreference({ autoPreferences: newState },
            `Auto preferences ${newState ? 'enabled' : 'disabled'}`);
    };

    const handleHumiditySet = () => {
        console.log(`Set humidity to ${humidity}%`);
    };

    if (!user) {
        return (
            <div className="user-profile-container">
                <div className="user-profile-card">
                    <h2>User not found</h2>
                    <Link to="/" className="glass-button">
                        Back to Home
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="user-profile-container">
            <section>
                <div className="wave">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </section>
            <div className="stars">
                <div></div><div></div><div></div><div></div><div></div>
                <div></div><div></div><div></div><div></div><div></div>
            </div>
            <div className="user-profile-content">
                <div className="profile-header">
                    <h1>{user.name}'s Smart Home</h1>
                    <Link to="/" className="glass-button back-btn">
                        ← Back to Home
                    </Link>
                </div>

                <div className="glass-card" style={{ marginBottom: '20px' }}>
                    <h3>Auto Preferences</h3>
                    <div className="control-container">
                        <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px', marginBottom: '15px', textAlign: 'center' }}>
                            When enabled, your preferences are applied automatically when you authenticate with your fingerprint.
                        </p>
                        <button
                            className="glass-button apply-btn"
                            onClick={handleAutoPreferencesToggle}
                            style={{
                                background: autoPreferences ? 'rgba(34,197,94,0.4)' : 'rgba(255,255,255,0.2)',
                                borderColor: autoPreferences ? 'rgba(34,197,94,0.6)' : 'rgba(255,255,255,0.3)'
                            }}
                        >
                            {autoPreferences ? '✓ Auto Preferences ON' : 'Auto Preferences OFF'}
                        </button>
                    </div>
                </div>

                <div className="profile-grid">
                    <div className="glass-card temperature-card">
                        <h3>Temperature Preference</h3>
                        <div className="control-container">
                            <div className="slider-container">
                                <label className="schedule-label">Comfort Temperature</label>
                                <input
                                    type="range"
                                    min="15"
                                    max="35"
                                    value={temperature}
                                    onChange={(e) => setTemperature(parseInt(e.target.value))}
                                    className="temperature-slider"
                                />
                                <div className="slider-labels">
                                    <span>15°C</span>
                                    <span>35°C</span>
                                </div>
                            </div>
                            <div className="temperature-display">
                                <div className="temp-value">{temperature}°C</div>
                                <div className="temp-controls">
                                    <button className="glass-button-small" onClick={() => setTemperature(Math.max(15, temperature - 1))}>-</button>
                                    <button className="glass-button-small" onClick={() => setTemperature(Math.min(35, temperature + 1))}>+</button>
                                </div>
                            </div>
                            <button className="glass-button apply-btn" onClick={handleTemperatureSet}>
                                Save Comfort Temp
                            </button>

                            <div className="slider-container" style={{ marginTop: '25px' }}>
                                <label className="schedule-label">Sleep Temperature</label>
                                <input
                                    type="range"
                                    min="15"
                                    max="35"
                                    value={sleepTemp}
                                    onChange={(e) => setSleepTemp(parseInt(e.target.value))}
                                    className="temperature-slider"
                                />
                                <div className="slider-labels">
                                    <span>15°C</span>
                                    <span>35°C</span>
                                </div>
                            </div>
                            <div className="temperature-display">
                                <div className="temp-value">{sleepTemp}°C</div>
                                <div className="temp-controls">
                                    <button className="glass-button-small" onClick={() => setSleepTemp(Math.max(15, sleepTemp - 1))}>-</button>
                                    <button className="glass-button-small" onClick={() => setSleepTemp(Math.min(35, sleepTemp + 1))}>+</button>
                                </div>
                            </div>
                            <button className="glass-button apply-btn" onClick={handleSleepTempSave}>
                                Save Sleep Temp
                            </button>

                            <div className="slider-container" style={{ marginTop: '25px' }}>
                                <label className="schedule-label">Eco Temperature</label>
                                <input
                                    type="range"
                                    min="10"
                                    max="25"
                                    value={ecoTemp}
                                    onChange={(e) => setEcoTemp(parseInt(e.target.value))}
                                    className="temperature-slider"
                                />
                                <div className="slider-labels">
                                    <span>10°C</span>
                                    <span>25°C</span>
                                </div>
                            </div>
                            <div className="temperature-display">
                                <div className="temp-value">{ecoTemp}°C</div>
                                <div className="temp-controls">
                                    <button className="glass-button-small" onClick={() => setEcoTemp(Math.max(10, ecoTemp - 1))}>-</button>
                                    <button className="glass-button-small" onClick={() => setEcoTemp(Math.min(25, ecoTemp + 1))}>+</button>
                                </div>
                            </div>
                            <button className="glass-button apply-btn" onClick={handleEcoTempSave}>
                                Save Eco Temp
                            </button>
                        </div>
                    </div>

                    <div className="glass-card humidity-card">
                        <h3>Humidity Preference</h3>
                        <div className="control-container">
                            <div className="slider-container">
                                <input
                                    type="range"
                                    min="30"
                                    max="70"
                                    value={humidity}
                                    onChange={(e) => setHumidity(parseInt(e.target.value))}
                                    className="humidity-slider"
                                />
                                <div className="slider-labels">
                                    <span>30%</span>
                                    <span>70%</span>
                                </div>
                            </div>
                            <div className="humidity-display">
                                <div className="humidity-value">{humidity}%</div>
                                <div className="humidity-controls">
                                    <button className="glass-button-small" onClick={() => setHumidity(Math.max(30, humidity - 1))}>-</button>
                                    <button className="glass-button-small" onClick={() => setHumidity(Math.min(70, humidity + 1))}>+</button>
                                </div>
                            </div>
                            <button className="glass-button apply-btn" onClick={handleHumiditySet}>
                                Set Humidity
                            </button>
                        </div>
                    </div>

                    <div className="glass-card actions-card">
                        <h3>My Schedule</h3>
                        <div className="control-container">
                            <div style={{ marginBottom: "20px" }}>
                                <label style={{ color: "rgba(255,255,255,0.8)", fontSize: "14px", display: "block", marginBottom: "10px" }}>
                                    Work Days
                                </label>
                                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, index) => (
                                        <button
                                            key={day}
                                            className="glass-button-small"
                                            style={{
                                                background: workDays.includes(index + 1) ? "rgba(34,197,94,0.4)" : "rgba(255,255,255,0.2)",
                                                borderColor: workDays.includes(index + 1) ? "rgba(34,197,94,0.6)" : "rgba(255,255,255,0.3)",
                                                fontSize: "12px",
                                                padding: "6px 10px",
                                            }}
                                            onClick={() => {
                                                const day_num = index + 1;
                                                setWorkDays((prev) =>
                                                    prev.includes(day_num)
                                                        ? prev.filter((d) => d !== day_num)
                                                        : [...prev, day_num]
                                                );
                                            }}
                                        >
                                            {day}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "25px", marginBottom: "20px" }}>
                                <div>
                                    <label style={{ color: "rgba(255,255,255,0.8)", fontSize: "14px", display: "block", marginBottom: "6px" }}>
                                        Wake Time
                                    </label>
                                    <input
                                        type="time"
                                        value={wakeTime}
                                        onChange={(e) => setWakeTime(e.target.value)}
                                        style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: "8px", color: "white", padding: "8px", width: "100%" }}
                                    />
                                </div>
                                <div>
                                    <label style={{ color: "rgba(255,255,255,0.8)", fontSize: "14px", display: "block", marginBottom: "6px" }}>
                                        Sleep Time
                                    </label>
                                    <input
                                        type="time"
                                        value={sleepTime}
                                        onChange={(e) => setSleepTime(e.target.value)}
                                        style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: "8px", color: "white", padding: "8px", width: "100%" }}
                                    />
                                </div>
                                <div>
                                    <label style={{ color: "rgba(255,255,255,0.8)", fontSize: "14px", display: "block", marginBottom: "6px" }}>
                                        Work Start
                                    </label>
                                    <input
                                        type="time"
                                        value={workStart}
                                        onChange={(e) => setWorkStart(e.target.value)}
                                        style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: "8px", color: "white", padding: "8px", width: "100%" }}
                                    />
                                </div>
                                <div>
                                    <label style={{ color: "rgba(255,255,255,0.8)", fontSize: "14px", display: "block", marginBottom: "6px" }}>
                                        Work End
                                    </label>
                                    <input
                                        type="time"
                                        value={workEnd}
                                        onChange={(e) => setWorkEnd(e.target.value)}
                                        style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: "8px", color: "white", padding: "8px", width: "100%" }}
                                    />
                                </div>
                            </div>
                            <button className="glass-button apply-btn" onClick={handleScheduleSave}>
                                Save Schedule
                            </button>
                        </div>
                    </div>

                    <div className="glass-card lighting-card">
                        <h3>Lighting Control</h3>
                        <div className="color-picker-container">
                            <div className="picker-spacer"></div>
                            <CirclePicker
                                color={background}
                                onChangeComplete={handleChangeComplete}
                                width="100%"
                            />
                            <div className="picker-spacer"></div>
                        </div>
                        <div className="color-preview">
                            <div className="color-circle" style={{ backgroundColor: background }}></div>
                            <span className="color-info">{background.toUpperCase()}</span>
                            <button className="glass-button apply-btn" onClick={handleColorSave}>
                                Set & Save Color
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default UserProfile;