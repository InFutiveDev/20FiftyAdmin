import React, { useEffect, useState } from 'react';
import './App.css';
import FormDataList from './components/FormDataList';
import LoginPage from './components/LoginPage';

function App() {
  const [auth, setAuth] = useState({ isLoggedIn: false, token: null });

  useEffect(() => {
    const storedToken = localStorage.getItem('admin_token');
    const storedLoggedIn = localStorage.getItem('admin_logged_in');
    if (storedLoggedIn === 'true' || storedToken) {
      setAuth({ isLoggedIn: true, token: storedToken || null });
    }
  }, []);

  const handleLoginSuccess = ({ token }) => {
    if (token) {
      localStorage.setItem('admin_token', token);
    }
    localStorage.setItem('admin_logged_in', 'true');
    setAuth({ isLoggedIn: true, token: token || null });
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_logged_in');
    setAuth({ isLoggedIn: false, token: null });
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>20Fifty Admin</h1>
        <p>Form Data Management</p>
        {auth.isLoggedIn && (
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        )}
      </header>
      <main className="App-main">
        {auth.isLoggedIn ? (
          <FormDataList token={auth.token} />
        ) : (
          <LoginPage onLoginSuccess={handleLoginSuccess} />
        )}
      </main>
    </div>
  );
}

export default App;
