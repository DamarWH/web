import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Home from '../pages/Home';
import Sejarah from '../pages/Sejarah';
import Filosofi from '../pages/Filosofi';
import Shop from '../pages/Shop';
import ProductDetail from '../pages/ProductDetail';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Cart from '../pages/Cart';
import Checkout from '../pages/Checkout';
import Profile from '../pages/Profile';
import ProtectedRoute from '../components/ProtectedRoute'; 
import EditProfile from '../pages/EditProfile';
import Transactions from '../pages/Transaction';
import TransactionDetail from '../pages/TransactionDetail';

// Admin pages
import AdminDashboard from '../pages/Admin/AdminDashboard';
import AddProduct from '../pages/Admin/AddProduct';
import EditProduct from '../pages/Admin/EditProduct';
import OrdersManagement from '../pages/Admin/OrdersManagement';
// Admin Protected Route Component
function AdminProtectedRoute({ children }) {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('role');
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  if (userRole !== 'admin') {
    return <Navigate to="/" replace />;
  }
  
  return children;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* ================================
          USER ROUTES (WITH LAYOUT)
          ================================ */}
      <Route element={<Layout />}>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/sejarah" element={<Sejarah />} />
        <Route path="/filosofi" element={<Filosofi />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        
        {/* Protected User Routes */}
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/edit-profile" 
          element={
            <ProtectedRoute>
              <EditProfile />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/cart" 
          element={
            <ProtectedRoute>
              <Cart />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/checkout" 
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/transactions" 
          element={
            <ProtectedRoute>
              <Transactions />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/transactions/:id" 
          element={
            <ProtectedRoute>
              <TransactionDetail />
            </ProtectedRoute>
          } 
        />
      </Route>

      {/* ================================
          AUTHENTICATION ROUTES (NO LAYOUT)
          ================================ */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* ================================
          ADMIN ROUTES (NO LAYOUT)
          ================================ */}
      
      {/* Admin Dashboard */}
      <Route 
        path="/admin/dashboard" 
        element={
          <AdminProtectedRoute>
            <AdminDashboard />
          </AdminProtectedRoute>
        } 
      />

      {/* Admin Orders Management */}
      <Route 
        path="/admin/orders" 
        element={
          <AdminProtectedRoute>
            <OrdersManagement />
          </AdminProtectedRoute>
        } 
      />

      {/* Admin Product Management */}
      <Route 
        path="/admin/products/add" 
        element={
          <AdminProtectedRoute>
            <AddProduct />
          </AdminProtectedRoute>
        } 
      />
      <Route 
        path="/admin/products/edit/:id" 
        element={
          <AdminProtectedRoute>
            <EditProduct />
          </AdminProtectedRoute>
        } 
      />
      {/* ================================
          404 - CATCH ALL
          ================================ */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}