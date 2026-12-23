import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Deals from './pages/Deals';
import LandLeasing from './pages/LandLeasing';
import LandDetail from './pages/LandDetail';
import About from './pages/About';
import Contact from './pages/Contact';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import FarmingInfo from './pages/FarmingInfo';
import NotFound from './pages/NotFound';

import FarmerDashboard from './dashboards/FarmerDashboard';
import CustomerDashboard from './dashboards/CustomerDashboard';
import BusinessDashboard from './dashboards/BusinessDashboard';
import LandownerDashboard from './dashboards/LandownerDashboard';
import AdminDashboard from './dashboards/AdminDashboard';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <CartProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Layout Routes */}
              <Route element={<MainLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/products" element={<Products />} />
                <Route path="/products/:id" element={<ProductDetail />} />
                <Route path="/deals" element={<Deals />} />
                <Route path="/land-leasing" element={<LandLeasing />} />
                <Route path="/land-leasing/:id" element={<LandDetail />} />
                <Route path="/about" element={<About />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password/:token" element={<ResetPassword />} />
                <Route path="/farming-info" element={<FarmingInfo />} />
                <Route path="*" element={<NotFound />} />
              </Route>

              {/* Protected Role-Based Dashboards */}
              <Route
                path="/dashboard/farmer"
                element={
                  <ProtectedRoute allowedRoles={['farmer']}>
                    <FarmerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/customer"
                element={
                  <ProtectedRoute allowedRoles={['customer']}>
                    <CustomerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/shop"
                element={
                  <ProtectedRoute allowedRoles={['shop']}>
                    <BusinessDashboard forcedType="shop" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/juice-business"
                element={
                  <ProtectedRoute allowedRoles={['juice_business']}>
                    <BusinessDashboard forcedType="juice_business" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/goshala"
                element={
                  <ProtectedRoute allowedRoles={['goshala']}>
                    <BusinessDashboard forcedType="goshala" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/landowner"
                element={
                  <ProtectedRoute allowedRoles={['landowner']}>
                    <LandownerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
