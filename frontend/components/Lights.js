import React, { useState } from "react";
import "./Lights.css";
import API_BASE from '../config/config';

const COLOR_PALETTE = [
    { name: "Red", value: "244/67/54", hex: "#F44336" },
    { name: "Pink", value: "233/30/99", hex: "#E91E63" },
    { name: "Purple", value: "156/39/176", hex: "#9C27B0" },
    { name: "Deep purple", value: "103/58/183", hex: "#673AB7" },
    { name: "Indigo", value: "63/81/181", hex: "#3F51B5" },
    { name: "Blue", value: "33/150/243", hex: "#2196F3" },
    { name: "Light blue", value: "3/169/244", hex: "#03A9F4" },
    { name: "Cyan", value: "0/188/212", hex: "#00BCD4" },
    { name: "Teal", value: "0/150/136", hex: "#009688" },
    { name: "Green", value: "76/175/80", hex: "#4CAF50" },
    { name: "Light green", value: "139/195/74", hex: "#8BC34A" },
    { name: "Lime", value: "205/220/57", hex: "#CDDC39" },
    { name: "Yellow", value: "255/235/59", hex: "#FFEB3B" },
    { name: "Amber", value: "255/193/7", hex: "#FFC107" },
    { name: "Orange", value: "255/152/0", hex: "#FF9800" },
    { name: "Deep Orange", value: "255/87/34", hex: "#FF5722" },
    { name: "Brown", value: "121/85/72", hex: "#795548" },
    { name: "Blue Grey", value: "96/125/139", hex: "#607D8B" }
];

export default function Lights() {
    const [isOn, setIsOn] = useState(false);
    const [selectedColor, setSelectedColor] = useState(COLOR_PALETTE[0]);
    const [brightness, setBrightness] = useState(100);
    const [autoLight, setAutoLight] = useState(true);

    const toggleOnOff = () => {
        const newState = !isOn;
        setIsOn(newState);

        if (newState) {
            const [r, g, b] = selectedColor.value.split("/");
            const url = `${API_BASE}/device/led?mode=on&r=${r}&g=${g}&b=${b}`;
            fetch(url, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            })
                .then(res => console.log(`Arduino response: ${res.status}`))
                .catch(err => console.error(err));
        } else {
            const url = `${API_BASE}/device/led?mode=off`;
            fetch(url, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            })
                .then(res => console.log(`Arduino response: ${res.status}`))
                .catch(err => console.error(err));
        }
    };

    const handleColorSelect = (colorObj) => {
        setSelectedColor(colorObj);
        if (isOn) {
            console.log(`Color changed to: ${colorObj.name} (${colorObj.value})`);
            const [r, g, b] = colorObj.value.split("/");
            fetch(`${API_BASE}/device/led?mode=on&r=${r}&g=${g}&b=${b}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            })
                .then(res => console.log("LED color updated:", res.status))
                .catch(err => console.error("Error:", err));
        }
    };

    const toggleAutoLight = () => {
        const newState = !autoLight;
        setAutoLight(newState);
        const mode = newState ? 'home' : 'home_nolight';
        fetch(`${API_BASE}/device/motion?mode=${mode}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        })
            .then(res => console.log(`Auto-light ${newState ? 'enabled' : 'disabled'}:`, res.status))
            .catch(err => console.error(err));
    };

    return (
        <div className="plants-container">
            <div className="stars">
                <div></div><div></div><div></div><div></div><div></div>
                <div></div><div></div><div></div><div></div><div></div>
            </div>

            <div className="lights-container">
                <div className="lights-content">
                    <div className="lights-header">
                        <h1 className="lights-title">💡 Lights Control</h1>
                        <div className="header-stats">
                            <div className="stat-badge">
                                <div className="stat-value">{isOn ? 'ON' : 'OFF'}</div>
                                <div className="stat-label">STATUS</div>
                            </div>
                            <div className="stat-badge">
                                <div className="stat-value">{selectedColor.name}</div>
                                <div className="stat-label">COLOR</div>
                            </div>
                        </div>
                    </div>

                    <div className="controls-grid">
                        <div className="control-card">
                            <div className="card-header">
                                <span className="card-icon">⚡</span>
                                <h3 className="card-title">Power Control</h3>
                            </div>

                            <button
                                className={`power-button ${isOn ? 'on' : 'off'}`}
                                onClick={toggleOnOff}
                            >
                                {isOn ? 'Turn OFF' : 'Turn ON'}
                            </button>
                        </div>

                        <div className="control-card">
                            <div className="card-header">
                                <span className="card-icon">🔆</span>
                                <h3 className="card-title">Brightness</h3>
                            </div>
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={brightness}
                                onChange={(e) => {
                                    const newBrightness = parseInt(e.target.value);
                                    setBrightness(newBrightness);
                                    if (isOn) {
                                        const factor = newBrightness / 100;
                                        const [r, g, b] = selectedColor.value.split("/");
                                        fetch(`${API_BASE}/device/led?mode=on&r=${Math.round(r * factor)}&g=${Math.round(g * factor)}&b=${Math.round(b * factor)}`, {
                                            method: 'POST',
                                            headers: {
                                                'Authorization': `Bearer ${localStorage.getItem('token')}`
                                            }
                                        })
                                            .catch(err => console.error(err));
                                    }
                                }}
                                style={{
                                    width: '100%',
                                    marginBottom: '10px',
                                    accentColor: '#ffb347'
                                }}
                            />
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                color: 'rgba(255, 255, 255, 0.7)',
                                fontSize: '14px'
                            }}>
                                <span>0%</span>
                                <span style={{ color: '#ffb347', fontWeight: '600' }}>{brightness}%</span>
                                <span>100%</span>
                            </div>
                        </div>
                    </div>
                    <div className="control-card">
                        <div className="card-header">
                            <span className="card-icon">🚶</span>
                            <h3 className="card-title">Motion Auto-Light</h3>
                        </div>
                        <button
                            className={`power-button ${autoLight ? 'on' : 'off'}`}
                            onClick={toggleAutoLight}
                        >
                            {autoLight ? 'Auto-Light ON' : 'Auto-Light OFF'}
                        </button>
                        <div style={{
                            marginTop: '10px',
                            color: 'rgba(255, 255, 255, 0.7)',
                            fontSize: '13px',
                            textAlign: 'center'
                        }}>
                            {autoLight ? 'Lights turn on when motion is detected' : 'Motion detection will not trigger lights'}
                        </div>
                    </div>
                    <div className="color-palette-card">
                        <div className="card-header">
                            <span className="card-icon">🎨</span>
                            <h3 className="card-title">Colors</h3>
                        </div>

                        <div className="color-grid">
                            {COLOR_PALETTE.map((colorObj) => (
                                <div key={colorObj.name} className="color-item">
                                    <button
                                        className={`color-button ${selectedColor.name === colorObj.name ? 'selected' : ''}`}
                                        onClick={() => handleColorSelect(colorObj)}
                                        style={{ backgroundColor: colorObj.hex }}
                                    />
                                    <div className={`color-name ${selectedColor.name === colorObj.name ? 'selected' : ''}`}>
                                        {colorObj.name}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="settings-display">
                        <div className="settings-label">Current Settings:</div>
                        <div className="settings-values">
                            <span className="setting-item">
                                Status: <strong className={`status-value ${isOn ? 'on' : 'off'}`}>
                                    {isOn ? 'ON' : 'OFF'}
                                </strong>
                            </span>
                            <span className="setting-item">
                                Color: <strong className="highlight">{selectedColor.name}</strong>
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}