import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import Login from './pages/Login';
import Register from './pages/Register'; 
import Dashboard from './pages/Dashboard';
import Rentals from './pages/Rentals';
import Machines from './pages/Machines';
import Wallet from './pages/Wallet';
import Users from './pages/Users';
import Customers from './pages/Customers';
import Maintenance from './pages/Maintenance';
import Reports from './pages/Reports';
import MyRentals from './pages/MyRentals';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} /> 

          <Route path="/" element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="machines" element={<Machines />} />
            <Route path="rentals" element={<Rentals />} />
            <Route path="wallet" element={<Wallet />} />
            <Route path="users" element={<Users />} />
            <Route path="customers" element={<Customers />} />
            <Route path="maintenance" element={<Maintenance />} />
            <Route path="reports" element={<Reports />} />
            <Route path="my-rentals" element={<MyRentals />} />

            <Route index element={<Navigate to="/machines" replace />} />
          </Route>

          <Route path="*" element={<Navigate to="/machines" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;