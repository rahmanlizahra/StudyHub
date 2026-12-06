import React from 'react';
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import AuthPage from './AuthPage.jsx';
import StudentDashboard from './StudentDashboard.jsx';
import AdminDashboard from './AdminDashboard.jsx';
import { getAuthToken } from './services/auth.js';
import './styles/global.css';

const isAuthPage = window.location.pathname === '/login' || window.location.pathname === '/signup';
const isDashboard = window.location.pathname.startsWith('/dashboard');
const isAdmin = window.location.pathname === '/admin' || window.location.pathname.startsWith('/admin/');
const isProtected = isAdmin || isDashboard;

function ProtectedPage({ children }) {
  const [hasSession, setHasSession] = useState(() => Boolean(getAuthToken()));
  useEffect(() => {
    const enforceSession = () => {
      if (!getAuthToken()) {
        setHasSession(false);
        if (window.location.pathname !== '/login') window.location.replace('/login');
      }
    };
    window.addEventListener('pageshow', enforceSession);
    window.addEventListener('popstate', enforceSession);
    enforceSession();
    return () => {
      window.removeEventListener('pageshow', enforceSession);
      window.removeEventListener('popstate', enforceSession);
    };
  }, []);
  return hasSession ? children : <AuthPage initialPage="login"/>;
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {isAuthPage ? <AuthPage initialPage={window.location.pathname.slice(1)} /> : isProtected ? <ProtectedPage>{isAdmin ? <AdminDashboard /> : <StudentDashboard />}</ProtectedPage> : <App />}
  </React.StrictMode>,
);
