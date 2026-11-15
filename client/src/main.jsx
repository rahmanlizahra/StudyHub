import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import AuthPage from './AuthPage.jsx';
import StudentDashboard from './StudentDashboard.jsx';
import AdminDashboard from './AdminDashboard.jsx';
import './styles/global.css';

const isAuthPage = window.location.pathname === '/login' || window.location.pathname === '/signup';
const isDashboard = window.location.pathname.startsWith('/dashboard');
const isAdmin = window.location.pathname === '/admin' || window.location.pathname.startsWith('/admin/');

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {isAuthPage ? <AuthPage initialPage={window.location.pathname.slice(1)} /> : isAdmin ? <AdminDashboard /> : isDashboard ? <StudentDashboard /> : <App />}
  </React.StrictMode>,
);
