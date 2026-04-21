import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import KioskPage from './pages/KioskPages';
import CheckoutPage from './pages/CheckoutPage';
import LoginPage from './pages/LoginPage';
import AdminLayout from './layout/AdminLayout';
import DashboardPage from './pages/admin/DashboardPage';
import AreaPage from './pages/admin/AreaPage';
import TarifPage from './pages/admin/TarifPage';
import LaporanPage from './pages/admin/LaporanPage';
import LogPage from './pages/admin/LogPages';
import UserPage from './pages/admin/UserPage';

function App() {
  return (
    <Router>
      <Routes>
        {/* Rute untuk Mesin Gerbang Motor */}
        <Route 
          path="/kiosk/motor" 
          element={
            <KioskPage 
              title="Gerbang Motor" 
              jenisKendaraan="motor" 
              idArea={1} 
              idUser={1} 
            />
          } 
        />

        {/* Rute untuk Mesin Gerbang Mobil */}
        <Route 
          path="/kiosk/mobil" 
          element={
            <KioskPage 
              title="Gerbang Mobil" 
              jenisKendaraan="mobil" 
              idArea={2} 
              idUser={1} 
            />
          } 
        />

        <Route path="/kasir" element={<CheckoutPage />} />

        {/* 👈 RUTE PORTAL LOGIN */}
        <Route path="/login" element={<LoginPage />} />

        <Route path="/admin" element={<AdminLayout />}>
          {/* Index route: jika URL /admin, maka render DashboardPage */}
          <Route index element={<DashboardPage />} />
          
          {/* Dummy route untuk menu lain agar tidak error (akan kita buat nanti) */}
          <Route path="area" element={<AreaPage />} />
          <Route path="tarif" element={<TarifPage />} />
          <Route path="laporan" element={<LaporanPage />} />
          <Route path="logs" element={<LogPage />} />
          <Route path="users" element={<UserPage />} />
        </Route>

        {/* Default / Fallback */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;