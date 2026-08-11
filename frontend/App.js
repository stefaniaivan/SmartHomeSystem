import React, { useState, useEffect } from 'react';
import { Routes, Route, BrowserRouter, useNavigate } from 'react-router-dom';
import './App.css';
import logo from './logo.svg';
import user from './user.png'
import UserProfile from './components/UserProfile';
import Climate from './components/Climate';
import Security from './components/Security';
import Plants from './components/Plants';
import Lights from './components/Lights';
import API_BASE from './config/config';
import Login from './components/Login';


function App() {

  const [message, setMessage] = useState(null);
  const [displayedMessage, setDisplayedMessage] = useState('');
  const [loggedInUsers, setLoggedInUsers] = useState(() => {
    const saved = localStorage.getItem('loggedInUsers');
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedUser, setSelectedUser] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));

  const addLoggedUser = (user) => {
    setLoggedInUsers((prevUsers) => {
      const alreadyExists = prevUsers.some((u) => u.id === user.id);
      if (!alreadyExists) {
        const newUsers = [...prevUsers, user];
        localStorage.setItem('loggedInUsers', JSON.stringify(newUsers));
        return newUsers;
      }
      return prevUsers;
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
  };

  useEffect(() => {
    let eventSource;

    const connectSSE = () => {
      const token = localStorage.getItem('token');
      eventSource = new EventSource(`${API_BASE}/user/auth/sse?token=${token}`);

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          console.log(data);

          if (data && data.user && data.user.name && data.user.id) {
            setMessage(`Welcome home, ${data.user.name}!`);
            addLoggedUser(data.user);
          } else {
            setMessage(`Access denied!`);
          }
        } catch (error) {
          setMessage('Error receiving data');
          console.error('SSE error:', error);
        }
      };

      eventSource.onerror = () => {
        setMessage('Error connecting to server, reconnecting...');
        setTimeout(() => setMessage(null), 5000);
        eventSource.close();
        setTimeout(connectSSE, 5000);
      };
    };

    connectSSE();

    return () => eventSource && eventSource.close();
  }, []);

  const removeLoggedUser = (userId) => {
    setLoggedInUsers((prevUsers) => {
      const newUsers = prevUsers.filter(u => u.id !== userId);
      localStorage.setItem('loggedInUsers', JSON.stringify(newUsers));
      return newUsers;
    });
  };

  useEffect(() => {
    if (message) {
      setDisplayedMessage('');
      let index = 0;
      const interval = setInterval(() => {
        if (index < message.length) {
          const char = message[index];
          setDisplayedMessage((prev) => prev + char);
          index++;
        } else {
          clearInterval(interval);
          setTimeout(() => {
            setMessage(null);
          }, 5000);
        }
      }, 70);

      return () => clearInterval(interval);
    }
  }, [message]);

  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />;
  }

  const Home = () => {
    const navigate = useNavigate();

    const handleUserClick = (userId) => {
      navigate(`/user/${userId}`);
    };

    const toggleSidebar = () => {
      setSidebarCollapsed(!sidebarCollapsed);
    };

    return (
      <div>
        <div className={`dashboard-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
          <div className="dashboard-header">
            <div className="dashboard-logo">
              <img src={logo} alt="Logo" width="80" height="80" />
              {!sidebarCollapsed && <span>Smart Home</span>}
            </div>
            <button className="sidebar-toggle" onClick={toggleSidebar}>
              {sidebarCollapsed ? '→' : '←'}
            </button>
          </div>

          <nav className="dashboard-nav">
            <div className="nav-section">
              {!sidebarCollapsed && <h3>Control</h3>}
              <button className="nav-item" onClick={() => navigate('/lights')}>
                <span className="nav-icon">💡</span>
                {!sidebarCollapsed && <span>Lights</span>}
              </button>
              <button className="nav-item" onClick={() => navigate('/climate')}>
                <span className="nav-icon">🌡️</span>
                {!sidebarCollapsed && <span>Climate</span>}
              </button>
              <button className="nav-item" onClick={() => navigate('/security')}>
                <span className="nav-icon">🔐</span>
                {!sidebarCollapsed && <span>Security</span>}
              </button>
              <button className="nav-item" onClick={() => navigate('/plants')}>
                <span className="nav-icon">🪴</span>
                {!sidebarCollapsed && <span>Plants</span>}
              </button>
            </div>


            {loggedInUsers.length > 0 && (
              <div className="nav-section">
                {!sidebarCollapsed && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3>Users</h3>
                  </div>
                )}
                {loggedInUsers.map((u) => (
                  <div key={u.id} style={{ display: 'flex', alignItems: 'center' }}>
                    <button
                      className="nav-item user-item"
                      onClick={() => handleUserClick(u.id)}
                      style={{ flex: 1 }}
                    >
                      <span className="nav-icon">👤</span>
                      {!sidebarCollapsed && <span>{u.name}</span>}
                    </button>
                    {!sidebarCollapsed && (
                      <button
                        onClick={() => removeLoggedUser(u.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#ff4444',
                          cursor: 'pointer',
                          marginLeft: '8px',
                          fontSize: '12px'
                        }}
                        title={`Remove ${u.name}`}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
            <div className="nav-section" style={{ marginTop: 'auto' }}>
              <button
                className="nav-item"
                onClick={handleLogout}
                style={{ color: '#e74c3c' }}
              >
                <span className="nav-icon">🚪</span>
                {!sidebarCollapsed && <span>Logout</span>}
              </button>
            </div>
          </nav>
        </div>

        <div className={`main-content ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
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

          <div >
            {message ? (
              <h1 >
                {displayedMessage}
              </h1>
            ) : (
              <div className="animate-spin">
                <img src={logo} alt="Smart Home Logo" width="350" height="350" />
              </div>
            )}
          </div>

          {!message && loggedInUsers.length > 0 && (
            <div className="users">
              {loggedInUsers.map((u) => (
                <div key={u.id} className="users">
                  <img
                    src={user}
                    alt="User Icon"
                    width="100"
                    height="100"
                    onClick={() => handleUserClick(u.id)}
                  />
                  <span className="users-name">{u.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/user/:id" element={<UserProfile users={loggedInUsers} />} />
        <Route path="/climate" element={<Climate />} />
        <Route path="/security" element={<Security />} />
        <Route path="/plants" element={<Plants />} />
        <Route path="/lights" element={<Lights />} />
      </Routes>
    </BrowserRouter>
  );

}

export default App;
