import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import 'bootstrap-icons/font/bootstrap-icons.css';


import HomePage from './pages/HomePage';
import LogInPage from './pages/LogInPage';
import RegistrationPage from './pages/RegistrationPage';
import OglasiPage from './pages/OglasiPage'; 
import AdminDashboard from './pages/AdminDashboard';
import SupportDashboard from './pages/SupportDashboard';
import UserDashboard from './pages/UserDashboard';

/* === REAL ESTATE PAGES === */
import CreateRealEstatePage from './pages/CreateRealEstatePage';
import RealEstateDetailsPage from './pages/RealEstateDetailsPage';
import RealEstateDetailsWithInteractionsPage from './pages/RealEstateDetailsWithInteractionsPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LogInPage />} />
        <Route path="/registration" element={<RegistrationPage />} /> 
        <Route path="/oglasi" element={<OglasiPage />} />


        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/support/dashboard" element={<SupportDashboard />} />
        <Route path="/user/dashboard" element={<UserDashboard />} />


        {/* ===== REAL ESTATE (USER ADS) ===== */}
        <Route path="/real-estate/:id" element={<RealEstateDetailsPage />} />
        <Route path="/real-estate/create" element={<CreateRealEstatePage />} />
      <Route path="/real-estate/:id/interactive" element={<RealEstateDetailsWithInteractionsPage />}
/>


      </Routes>
    </Router>
  );
}

export default App;