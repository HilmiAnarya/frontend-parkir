import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import KioskPage from './pages/KioskPages';
import CheckoutPage from './pages/CheckoutPage';

function App() {
  return (
    <Router>
      <Routes>
        {/* Rute untuk Mesin Gerbang Motor */}
        <Route 
          path="/kiosk/motor" 
          element={
            <KioskPage 
              title="Kiosk Gerbang Motor" 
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
              title="Kiosk Gerbang Mobil VIP" 
              jenisKendaraan="mobil" 
              idArea={2} 
              idUser={1} 
            />
          } 
        />

        <Route path="/kasir" element={<CheckoutPage />} />

        {/* Default / Fallback */}
        <Route path="*" element={<Navigate to="/kiosk/motor" />} />
      </Routes>
    </Router>
  );
}

export default App;