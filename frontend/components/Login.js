import React, { useState } from 'react';
import API_BASE from '../config/config';
import logo from '../logo.svg';
import './Login.css';

function Login({ onLogin }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        setLoading(true);
        setError('');

        try {
            const response = await fetch(`${API_BASE}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            if (response.ok) {
                const data = await response.json();
                localStorage.setItem('token', data.token);
                onLogin();
            } else {
                setError('Invalid username or password');
            }
        } catch (err) {
            setError('Connection error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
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

            <div className="login-content">
                <div className="animate-spin">
                    <img src={logo} alt="Smart Home Logo" width="200" height="200" />
                </div>

                <div className="login-card">
                    <h2 className="login-title">Smart Home</h2>
                    <p className="login-subtitle">Sign in to continue</p>

                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="login-input"
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                        className="login-input"
                    />

                    {error && <p className="login-error">{error}</p>}

                    <button
                        onClick={handleLogin}
                        disabled={loading}
                        className="login-button"
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Login;