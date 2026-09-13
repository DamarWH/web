import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Edit3,
  LogOut,
  Package,
  ShoppingBag,
  ChevronRight,
  ShieldCheck,
  History,
  Settings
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
      if (!token) {
        navigate('/login');
        return;
      }

      // ✅ Use standard JWT route - server determines identity from token
      const response = await api.get('/users/profile');
      setUser(response.data);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        toast.error('Sesi Berakhir', 'Silakan login kembali');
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
    localStorage.clear();
    toast.success('Berhasil Logout', 'Sampai jumpa kembali!');
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-[#8B1E1E] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF] pb-16 transition-colors duration-300 selection:bg-[#8B1E1E]/10 selection:text-[#8B1E1E]">

      {/* COMPACT HEADER */}
      <section className="bg-[#1C1C1C] border-b border-white/5 relative z-20 pt-32 pb-10 flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[#8B1E1E]/5 rounded-full blur-[100px]"></div>
        </div>

        <div className="container mx-auto px-6 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-xl md:text-3xl font-outfit font-bold text-white uppercase leading-none tracking-[0.3em] mb-4">
              Dashboard <span className="opacity-40">Pribadi.</span>
            </h1>
            <div className="flex items-center justify-center gap-6">
              <div className="flex flex-col items-center">
                <h2 className="text-sm md:text-base font-outfit font-bold text-white uppercase tracking-widest">{user?.nama || 'Pelanggan'}</h2>
                <p className="text-white/30 font-inter text-[9px] tracking-[0.3em] uppercase">{user?.email || '-'}</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="container mx-auto px-6 mt-8 relative z-30">

        {/* 2. OVERVIEW ACTION CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {[
            { label: 'Alamat Pengiriman', icon: MapPin, sub: 'Lokasi Mahakarya Utama', path: '#address' },
            { label: 'Pengaturan Akun', icon: Settings, sub: 'Personalisasi Akses', path: '/edit-profile' }
          ].map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * idx }}
              onClick={() => item.path.startsWith('/') ? navigate(item.path) : document.getElementById(item.path.substring(1))?.scrollIntoView({ behavior: 'smooth' })}
              className="group bg-white p-4 border border-[#E5E5E5] hover:border-[#D4AF37]/30 transition-all duration-700 shadow-sm hover:shadow-2xl rounded-sm cursor-pointer relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gray-50 rounded-bl-full -z-0 group-hover:bg-[#8B1E1E]/5 transition-colors"></div>
              <div className="relative z-10 flex flex-col items-center text-center">
                <item.icon className="w-6 h-6 text-[#1C1C1C] mb-4 group-hover:text-[#8B1E1E] transition-colors" />
                <h3 className="text-[14px] font-outfit font-bold text-[#1C1C1C] uppercase tracking-[0.2em] mb-2">{item.label}</h3>
                <p className="text-[9px] font-outfit font-bold text-gray-400 uppercase tracking-widest opacity-60">{item.sub}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-12 gap-12">

          {/* 3. SIDEBAR NAVIGATION */}
          <div className="lg:col-span-3">
            <div className="bg-white p-4 border border-[#E5E5E5] shadow-xl rounded-sm sticky top-30">
              <nav className="space-y-4">
                {[
                  { id: 'profile', label: 'Dashboard Pribadi', icon: User, path: '/profile' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => navigate(item.path)}
                    className={`w-full flex items-center gap-4 px-4 py-3 transition-all text-[11px] font-outfit font-bold uppercase tracking-[0.2em] relative group ${
                      item.id === 'profile' ? 'text-[#8B1E1E]' : 'text-[#1C1C1C]/40 hover:text-[#1C1C1C]'
                    }`}
                  >
                    <div className={`w-1 h-full absolute left-0 bg-[#8B1E1E] transition-all duration-500 rounded-full ${item.id === 'profile' ? 'opacity-100 scale-y-100' : 'opacity-0 scale-y-50'}`}></div>
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </button>
                ))}
                <div className="pt-6 mt-6 border-t border-[#E5E5E5]">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-4 px-4 py-3 text-[11px] font-outfit font-bold uppercase tracking-[0.2em] text-[#8B1E1E] hover:bg-red-50 transition-all rounded-sm"
                  >
                    <LogOut className="w-4 h-4" />
                    Keluar Sesi
                  </button>
                </div>
              </nav>
            </div>
          </div>

          {/* 4. MAIN CONTENT PANELS */}
          <div className="lg:col-span-9 space-y-6">

            {/* Informational Panel: Personal */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white border border-[#E5E5E5] hover:border-[#D4AF37]/30 transition-all duration-700 shadow-sm hover:shadow-2xl rounded-sm group overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between bg-white group-hover:bg-gray-50/20 transition-colors">
                <div>
                  <h2 className="text-[16px] font-outfit font-bold text-[#1C1C1C] uppercase tracking-[0.3em]">Informasi Pribadi</h2>
                  <p className="text-[11px] font-outfit font-medium text-gray-400 uppercase tracking-widest mt-1">Data akun sentral Anda</p>
                </div>
                <button 
                  onClick={() => navigate('/edit-profile')}
                  className="px-6 py-3 bg-[#1C1C1C] text-white text-[11px] font-outfit font-bold uppercase tracking-widest hover:bg-[#8B1E1E] transition-all rounded-sm shadow-lg"
                >
                  Ubah Profil
                </button>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <label className="text-[11px] font-outfit font-bold text-gray-400 uppercase tracking-[0.3em]">Nama Lengkap Sesuai Identitas</label>
                    <p className="text-base md:text-lg font-outfit font-bold text-[#1C1C1C] uppercase tracking-tight">{user?.nama || '-'}</p>
                  </div>
                  <div className="space-y-4">
                    <label className="text-[11px] font-outfit font-bold text-gray-400 uppercase tracking-[0.3em]">Email Korespondensi</label>
                    <p className="text-base md:text-lg font-outfit font-bold text-[#1C1C1C] tracking-tight">{user?.email || '-'}</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Informational Panel: Shipping */}
            <motion.div
              id="address"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white border border-[#E5E5E5] hover:border-[#D4AF37]/30 transition-all duration-700 shadow-sm hover:shadow-2xl rounded-sm group overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between bg-white group-hover:bg-gray-50/20 transition-colors">
                <div>
                  <h2 className="text-[16px] font-outfit font-bold text-[#1C1C1C] uppercase tracking-[0.3em]">Destinasi Pengiriman</h2>
                  <p className="text-[11px] font-outfit font-medium text-gray-400 uppercase tracking-widest mt-1">Lokasi esensial pengiriman mahakarya</p>
                </div>
                <button 
                  onClick={() => navigate('/edit-profile')}
                  className="px-6 py-3 bg-[#1C1C1C] text-white text-[11px] font-outfit font-bold uppercase tracking-widest hover:bg-[#8B1E1E] transition-all rounded-sm shadow-lg"
                >
                  Ubah Alamat
                </button>
              </div>
              <div className="p-6">
                {user?.shippingAddress ? (
                  <div className="space-y-6">
                    <div className="flex flex-col md:flex-row gap-16">
                      <div className="space-y-4">
                        <label className="text-[11px] font-outfit font-bold text-gray-400 uppercase tracking-[0.3em]">Penerima Paket</label>
                        <p className="text-base md:text-lg font-outfit font-bold text-[#1C1C1C] uppercase tracking-tight">{user.shippingAddress.fullName || '-'}</p>
                      </div>
                      <div className="space-y-4">
                        <label className="text-[11px] font-outfit font-bold text-gray-400 uppercase tracking-[0.3em]">Nomor Telepon Aktif</label>
                        <p className="text-base md:text-lg font-outfit font-bold text-[#1C1C1C] tracking-tight">{user.shippingAddress.phone || '-'}</p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <label className="text-[11px] font-outfit font-bold text-gray-400 uppercase tracking-[0.3em]">Alamat Lengkap Pengiriman</label>
                      <p className="text-lg font-outfit text-[#1C1C1C] leading-relaxed max-w-2xl">
                        {user.shippingAddress.address || '-'}
                      </p>
                      <div className="pt-4 border-t border-[#E5E5E5] mt-6 flex items-center gap-4">
                        <MapPin size={14} className="text-[#8B1E1E]" />
                        <span className="text-[12px] font-outfit font-bold text-[#1C1C1C] uppercase tracking-[0.2em]">
                          {user.shippingAddress.city || '-'}, {user.shippingAddress.postalCode || '-'}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="py-20 text-center">
                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-8 border border-gray-100">
                      <MapPin className="w-8 h-8 text-gray-200" />
                    </div>
                    <p className="text-[11px] font-outfit text-gray-400 mb-10 tracking-widest">Belum ada identitas pengiriman yang tersinkronisasi.</p>
                    <button
                      onClick={() => navigate('/edit-profile')}
                      className="px-12 py-5 bg-[#1C1C1C] text-white text-[10px] font-bold uppercase tracking-widest hover:bg-[#8B1E1E] transition-all duration-500 rounded-sm shadow-xl"
                    >
                      Konfigurasi Alamat Baru
                    </button>
                  </div>
                )}
              </div>
            </motion.div>


            {/* Informational Panel: Security */}
            <motion.div
              id="security"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white border border-[#E5E5E5] hover:border-[#D4AF37]/30 transition-all duration-700 shadow-sm hover:shadow-2xl rounded-sm group overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-[#E5E5E5] bg-white group-hover:bg-gray-50/20 transition-colors">
                <h2 className="text-[16px] font-outfit font-bold text-[#1C1C1C] uppercase tracking-[0.3em]">Pengaturan Keamanan</h2>
                <p className="text-[11px] font-outfit font-medium text-gray-400 uppercase tracking-widest mt-1">Proteksi data dan akses akun</p>
              </div>
              <div className="p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-8">
                  <div className="p-5 bg-[#1A0505] rounded-sm">
                    <ShieldCheck className="w-8 h-8 text-[#D4AF37]" />
                  </div>
                  <div className="text-left space-y-4">
                    <h3 className="text-lg md:text-xl font-outfit font-bold text-[#1C1C1C] uppercase tracking-tight">Kredensial Login</h3>
                    <p className="text-[12px] font-outfit font-medium text-gray-400 uppercase tracking-[0.1em] leading-relaxed max-w-sm">Jaga keamanan akun Anda dengan pembaruan sandi secara berkala.</p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/edit-profile?fokus=password')}
                  className="px-10 py-5 border border-[#1C1C1C] text-[12px] font-bold uppercase tracking-widest text-[#1C1C1C] hover:bg-[#1C1C1C] hover:text-white transition-all duration-500 rounded-sm"
                >
                  Ubah Kredensial Akses
                </button>
              </div>
            </motion.div>

          </div>
        </div>
      </div>
    </div>
  );
}