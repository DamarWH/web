// src/pages/Profile.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Edit3, 
  LogOut, 
  Package, 
  Heart, 
  ShoppingBag,
  CreditCard,
  Settings,
  ChevronRight,
  Home,
  CheckCircle
} from 'lucide-react';
import { useToast } from '../components/ToastContext';
import api from '../services/api';

export default function Profile() {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const token = localStorage.getItem('token');
      console.log('=== PROFILE PAGE DEBUG ===');
      console.log('🔑 Token exists:', !!token);
      console.log('🔑 Token preview:', token?.substring(0, 30));
      
      if (!token) {
        console.log('❌ No token found, redirecting to login');
        navigate('/login');
        return;
      }

      // Try multiple possible keys for user_id
      const userId = localStorage.getItem('user_id') || 
                     localStorage.getItem('user_email') ||
                     localStorage.getItem('userId');
      
      console.log('👤 User ID:', userId);
      console.log('📦 All localStorage keys:', Object.keys(localStorage));

      // If no userId, try to get from token verification
      if (!userId) {
        console.log('⚠️ No user_id found, trying to verify token...');
        
        try {
          const verifyResponse = await api.get('/auth/verify-token');
          console.log('✅ Verify response:', verifyResponse.data);
          
          const verifiedUserId = verifyResponse.data.user?.id || 
                                 verifyResponse.data.id ||
                                 verifyResponse.data.user?.user_id;
          
          if (verifiedUserId) {
            localStorage.setItem('user_id', verifiedUserId.toString());
            console.log('✅ Got user_id from verify:', verifiedUserId);
          } else {
            console.log('❌ Could not get user_id from verify');
            toast.error('Sesi Berakhir', 'Silakan login kembali');
            localStorage.clear();
            navigate('/login');
            return;
          }
        } catch (verifyErr) {
          console.error('❌ Token verification failed:', verifyErr);
          toast.error('Sesi Berakhir', 'Silakan login kembali');
          localStorage.clear();
          navigate('/login');
          return;
        }
      }

      const finalUserId = localStorage.getItem('user_id');
      console.log('📡 Fetching profile for user:', finalUserId);

      const response = await api.get(`/users/${finalUserId}/profile`);
      console.log('✅ Profile data received:', response.data);

      setUser(response.data);

    } catch (err) {
      console.error('❌ Failed to load profile:', err);
      console.error('Error details:', {
        status: err.response?.status,
        data: err.response?.data,
        message: err.message
      });
      
      if (err.response?.status === 401 || err.response?.status === 403) {
        console.log('❌ Unauthorized, clearing storage and redirecting');
        toast.error('Sesi Berakhir', 'Silakan login kembali');
        localStorage.clear();
        navigate('/login');
      } else if (err.response?.status === 404) {
        console.log('❌ User not found');
        toast.error('User Tidak Ditemukan', 'Silakan login kembali');
        localStorage.clear();
        navigate('/login');
      } else {
        toast.error('Gagal Memuat', 'Tidak dapat memuat data profil');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user_id');
    localStorage.removeItem('user_email');
    toast.success('Berhasil Logout', 'Sampai jumpa kembali!');
    setTimeout(() => {
      navigate('/login');
    }, 500);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 via-amber-50 to-orange-50">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-red-900 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600 font-medium">Memuat profil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-amber-50 to-orange-50 pb-20">
      
      {/* Decorative Background Pattern */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div className="absolute top-0 left-0 w-64 h-64 bg-red-900 rounded-full filter blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-900 rounded-full filter blur-3xl"></div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12 relative">
        
        {/* Header Section with Batik Pattern */}
        <div className="bg-gradient-to-r from-red-900 via-red-800 to-amber-900 rounded-3xl shadow-2xl p-8 mb-8 relative overflow-hidden">
          
          {/* Batik-inspired Pattern Overlay */}
          <div className="absolute inset-0 opacity-10">
            <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="batik-pattern" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
                  <circle cx="25" cy="25" r="15" fill="white" opacity="0.3"/>
                  <circle cx="75" cy="75" r="15" fill="white" opacity="0.3"/>
                  <path d="M 0 50 Q 25 25, 50 50 T 100 50" stroke="white" strokeWidth="2" fill="none" opacity="0.2"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#batik-pattern)"/>
            </svg>
          </div>

          <div className="relative z-10 flex items-center gap-6">
            {/* Avatar */}
            <div className="relative">
              <div className="w-28 h-28 bg-white rounded-full flex items-center justify-center shadow-xl border-4 border-amber-200">
                <User className="w-14 h-14 text-red-900" />
              </div>
              <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-green-500 rounded-full flex items-center justify-center border-4 border-white shadow-lg">
                <CheckCircle className="w-5 h-5 text-white" />
              </div>
            </div>

            {/* User Info */}
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-white mb-2">
                {user?.nama || user?.display_name || 'Pengguna'}
              </h1>
              <div className="flex items-center gap-2 text-amber-100 mb-3">
                <Mail className="w-4 h-4" />
                <span className="text-sm">{user?.email || '-'}</span>
              </div>
              {user?.telepon && (
                <div className="flex items-center gap-2 text-amber-100">
                  <Phone className="w-4 h-4" />
                  <span className="text-sm">{user.telepon}</span>
                </div>
              )}
            </div>

            {/* Edit Button */}
            <button
              onClick={() => navigate('/edit-profile')}
              className="px-6 py-3 bg-white text-red-900 font-bold rounded-xl hover:bg-amber-50 transition shadow-lg hover:shadow-xl flex items-center gap-2 group"
            >
              <Edit3 className="w-5 h-5 group-hover:rotate-12 transition-transform" />
              Edit Profil
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          
          {/* Left Column - Quick Stats */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Stats Cards */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Aktivitas Saya</h2>
              
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-red-50 to-amber-50 rounded-xl">
                  <div className="w-12 h-12 bg-red-900 rounded-full flex items-center justify-center">
                    <Package className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-600">Total Pesanan</p>
                    <p className="text-2xl font-bold text-gray-900">0</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl">
                  <div className="w-12 h-12 bg-amber-600 rounded-full flex items-center justify-center">
                    <ShoppingBag className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-600">Produk Dibeli</p>
                    <p className="text-2xl font-bold text-gray-900">0</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Aksi Cepat</h2>
              
              <div className="space-y-2">
                <button
                  onClick={() => navigate('/shop')}
                  className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-red-50 rounded-xl transition group"
                >
                  <div className="flex items-center gap-3">
                    <Home className="w-5 h-5 text-red-900" />
                    <span className="font-semibold text-gray-900">Belanja Sekarang</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => navigate('/cart')}
                  className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-red-50 rounded-xl transition group"
                >
                  <div className="flex items-center gap-3">
                    <ShoppingBag className="w-5 h-5 text-red-900" />
                    <span className="font-semibold text-gray-900">Lihat Keranjang</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>

          </div>

          {/* Right Column - Details */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Shipping Address */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <MapPin className="w-6 h-6 text-red-900" />
                  Alamat Pengiriman
                </h2>
                <button
                  onClick={() => navigate('/edit-profile')}
                  className="text-red-900 hover:text-red-700 font-semibold text-sm flex items-center gap-1 group"
                >
                  <Edit3 className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                  Ubah
                </button>
              </div>

              {user?.shippingAddress ? (
                <div className="bg-gradient-to-br from-red-50 to-amber-50 rounded-xl p-6 border-2 border-red-100">
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Nama Penerima</p>
                      <p className="text-lg font-bold text-gray-900">
                        {user.shippingAddress.fullName || '-'}
                      </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Nomor Telepon</p>
                        <p className="font-semibold text-gray-900 flex items-center gap-2">
                          <Phone className="w-4 h-4 text-red-900" />
                          {user.shippingAddress.phone || '-'}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Kode Pos</p>
                        <p className="font-semibold text-gray-900">
                          {user.shippingAddress.postalCode || '-'}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600 mb-1">Alamat Lengkap</p>
                      <p className="text-gray-900 leading-relaxed">
                        {user.shippingAddress.address || '-'}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600 mb-1">Kota</p>
                      <p className="font-semibold text-gray-900">
                        {user.shippingAddress.city || '-'}
                      </p>
                    </div>

                    {user.shippingAddress.notes && (
                      <div className="pt-4 border-t border-red-200">
                        <p className="text-sm text-gray-600 mb-1">Catatan</p>
                        <p className="text-gray-700 italic">
                          "{user.shippingAddress.notes}"
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 bg-gray-50 rounded-xl">
                  <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">Belum ada alamat pengiriman</p>
                  <button
                    onClick={() => navigate('/edit-profile')}
                    className="px-6 py-2 bg-red-900 text-white font-bold rounded-lg hover:bg-red-800 transition"
                  >
                    Tambah Alamat
                  </button>
                </div>
              )}
            </div>

            {/* Menu Options */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Pengaturan Akun</h2>
              
              <div className="space-y-3">
                <button className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-red-50 rounded-xl transition group">
                  <div className="flex items-center gap-3">
                    <Package className="w-5 h-5 text-red-900" />
                    <div className="text-left">
                      <p className="font-semibold text-gray-900">Riwayat Pesanan</p>
                      <p className="text-sm text-gray-600">Lihat semua pesanan Anda</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400 group-hover:translate-x-1 transition-transform" />
                </button>

                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-between p-4 bg-red-50 hover:bg-red-100 rounded-xl transition group border-2 border-red-200"
                >
                  <div className="flex items-center gap-3">
                    <LogOut className="w-5 h-5 text-red-700" />
                    <div className="text-left">
                      <p className="font-semibold text-red-700">Keluar</p>
                      <p className="text-sm text-red-600">Logout dari akun Anda</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-red-400 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}