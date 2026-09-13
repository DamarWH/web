import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { jwtDecode } from 'jwt-decode';
import Layout from '../components/Layout';

// pages
import Home from '../pages/Home';
import Sejarah from '../pages/Sejarah';
import Filosofi from '../pages/Filosofi';
import Shop from '../pages/Shop';
import ProductDetail from '../pages/ProductDetail';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Cart from '../pages/Cart';
import Checkout from '../pages/Checkout';
import Payment from '../pages/Payment';
import PaymentSuccess from '../pages/PaymentSuccess';
import Profile from '../pages/Profile';
import EditProfile from '../pages/EditProfile';
import Transactions from '../pages/Transaction';
import TransactionDetail from '../pages/TransactionDetail';

// admin
import AdminDashboard from '../pages/Admin/AdminDashboard';
import AddProduct from '../pages/Admin/AddProduct';
import EditProduct from '../pages/Admin/EditProduct';
import OrdersManagement from '../pages/Admin/OrdersManagement';

// guards
import ProtectedRoute from '../components/ProtectedRoute';

// ===============================
// ADMIN PROTECTED ROUTE
// ===============================
function AdminProtectedRoute({ children }) {
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" replace />;

  try {
    const decoded = jwtDecode(token);
    const role = decoded.role || decoded.user_role || 'user';

    if (role !== 'admin') return <Navigate to="/" replace />;

    return children;
  } catch (err) {
    console.error("Invalid token on Admin Route", err);
    return <Navigate to="/login" replace />;
  }
}

// SilkTransition component for curtain effect
const SilkTransition = ({ children }) => {
  return (
    <motion.div className="relative overflow-hidden w-full h-full min-h-screen">
      {/* Curtain Layer - NOW WITH OVERFLOW HIDDEN */}
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: "-100%" }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.8, ease: [0.77, 0, 0.175, 1] }}
        className="fixed inset-0 z-[9999] bg-[#8B1E1E] pointer-events-none overflow-hidden"
      >
      </motion.div>

      {/* Page Content with Slide-up entrance */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
};

export default function AppRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>

        {/* ===============================
            PUBLIC ROUTES (WITH LAYOUT)
        =============================== */}
        <Route element={<Layout />}>
          <Route path="/" element={<SilkTransition><Home /></SilkTransition>} />
          <Route path="/sejarah" element={<SilkTransition><Sejarah /></SilkTransition>} />
          <Route path="/filosofi" element={<SilkTransition><Filosofi /></SilkTransition>} />
          <Route path="/shop" element={<SilkTransition><Shop /></SilkTransition>} />
          <Route path="/product/:id" element={<SilkTransition><ProductDetail /></SilkTransition>} />

          {/* USER PROTECTED */}
          <Route
            path="/profile" element={<ProtectedRoute><SilkTransition><Profile /></SilkTransition></ProtectedRoute>}
          />
          <Route
            path="/edit-profile" element={<ProtectedRoute><SilkTransition><EditProfile /></SilkTransition></ProtectedRoute>}
          />
          <Route
            path="/cart" element={<Navigate to="/" replace />}
          />
          <Route
            path="/checkout" element={<Navigate to="/" replace />}
          />
          <Route
            path="/payment" element={<Navigate to="/" replace />}
          />
          <Route
            path="/payment-success" element={<Navigate to="/" replace />}
          />
          <Route
            path="/transactions" element={<Navigate to="/" replace />}
          />
          <Route
            path="/transactions/:id" element={<Navigate to="/" replace />}
          />
        </Route>

        {/* ===============================
            AUTH ROUTES (NO LAYOUT)
        =============================== */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* ===============================
            ADMIN ROUTES
        =============================== */}
        <Route
          path="/admin/dashboard" element={
            <AdminProtectedRoute>
              <AdminDashboard />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/orders" element={
            <Navigate to="/admin/dashboard" replace />
          }
        />

        <Route
          path="/admin/products/add" element={
            <AdminProtectedRoute>
              <AddProduct />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/products/edit/:id" element={
            <AdminProtectedRoute>
              <EditProduct />
            </AdminProtectedRoute>
          }
        />

        {/* ===============================
            FALLBACK
        =============================== */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </AnimatePresence>
  );
}