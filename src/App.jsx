import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import 'bootstrap-icons/font/bootstrap-icons.css';
import { useEffect, useState } from 'react';
import ProtectedRoute from './routes/ProtectedRoute';

import HomePage from './pages/HomePage';
import LogInPage from './pages/LogInPage';
import RegistrationPage from './pages/RegistrationPage';
import OglasiPage from './pages/OglasiPage'; 
import AdminDashboard from './pages/AdminDashboard';
import SupportDashboard from './pages/SupportDashboard';
import UserDashboard from './pages/UserDashboard';
import { Navigate } from 'react-router-dom';

/* === REAL ESTATE PAGES === */
import CreateRealEstatePage from './pages/CreateRealEstatePage';
import RealEstateDetailsPage from './pages/RealEstateDetailsPage';
import api from './api/api';

function App() {

   const [loading, setLoading] = useState(true);

useEffect(() => {
  const checkSession = async () => {
    // Ako nema ovog markera, znači da korisnik nije ulogovan (ili se izlogovao)
    if (localStorage.getItem('isAuthenticated') !== 'true') {
      setLoading(false);
      return;
    }
    
    try {
      const res = await api.get('/auth/me');
      const role = res.data.role; 
      const username = res.data.username;

      localStorage.setItem('role', role); 
      localStorage.setItem('username', username);
    } catch {
      localStorage.clear();
    } finally {
      setLoading(false);
    }
  };
  checkSession();
}, []);

if (loading) {
  return <div className="text-center mt-5">Loading...</div>;
}

  return (
    <Router>
      <Routes>
          {/* PUBLIC */}
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LogInPage />} />
        <Route path="/registration" element={<RegistrationPage />} /> 
        <Route path="/oglasi" element={<OglasiPage />} />


         {/* ADMIN */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* SUPPORT */}
        <Route
          path="/support/dashboard"
          element={
            <ProtectedRoute allowedRoles={['SUPPORT']}>
              <SupportDashboard />
            </ProtectedRoute>
          }
        />

        {/* USER */}
        <Route
          path="/user/dashboard"
          element={
            <ProtectedRoute allowedRoles={['USER']}>
              <UserDashboard />
            </ProtectedRoute>
          }
        />

        {/* ===== REAL ESTATE (USER ADS) ===== */}
       <Route path="/real-estates/:id" element={<RealEstateDetailsPage />} />
        <Route path="/real-estates/create" element={<CreateRealEstatePage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
  
      </Routes>
    </Router>
  );
}

export default App;