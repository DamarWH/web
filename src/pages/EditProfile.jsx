// src/pages/EditProfile.jsx
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, User, Mail, Phone, MapPin, Save, Loader, CheckCircle, ShieldAlert, KeyRound, Eye, EyeOff, Sparkles } from 'lucide-react';
import { useToast } from '../components/ToastContext';
import api from '../services/api';

export default function EditProfile() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('profile'); //'profile'or'security'// Personal Information
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');

  // Shipping Address
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [notes, setNotes] = useState('');

  // Password Change
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [errors, setErrors] = useState({});

  useEffect(() => {
    // Check if user came from"Ubah Sandi"button
    const searchParams = new URLSearchParams(location.search);
    if (searchParams.get('fokus') === 'password') {
      setActiveTab('security');
    }
    loadUserData();
  }, [location]);

  const loadUserData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      // ✅ Use standard JWT route - server determines identity from token
      const response = await api.get('/users/profile');
      const data = response.data;

      setNama(data.nama || data.display_name || '');
      setEmail(data.email || '');

      if (data.shippingAddress) {
        setFullName(data.shippingAddress.fullName || '');
        setPhone(data.shippingAddress.phone || '');
        setAddress(data.shippingAddress.address || '');
        setCity(data.shippingAddress.city || '');
        setPostalCode(data.shippingAddress.postalCode || '');
        setNotes(data.shippingAddress.notes || '');
      }

    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        toast.error('Sesi Berakhir', 'Silakan login kembali');
        localStorage.removeItem('token');
        navigate('/login');
      } else {
        toast.error('Gagal Memuat', 'Tidak dapat memuat data profil');
      }
    } finally {
      setLoading(false);
    }
  };

  const validateProfileForm = () => {
    const newErrors = {};

    if (!nama.trim()) newErrors.nama = 'Nama tidak boleh kosong';
    if (!email.trim()) newErrors.email = 'Email tidak boleh kosong';
    else if (!/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email)) newErrors.email = 'Format email tidak valid';

    if (!fullName.trim()) newErrors.fullName = 'Nama penerima tidak boleh kosong';
    if (!phone.trim()) newErrors.phone = 'Nomor telepon penerima tidak boleh kosong';
    else if (phone.trim().length < 10) newErrors.phone = 'Nomor telepon minimal 10 digit';
    if (!address.trim()) newErrors.address = 'Alamat tidak boleh kosong';
    if (!city.trim()) newErrors.city = 'Kota tidak boleh kosong';
    if (!postalCode.trim()) newErrors.postalCode = 'Kode pos tidak boleh kosong';
    else if (postalCode.trim().length !== 5 || !/^[0-9]+$/.test(postalCode)) newErrors.postalCode = 'Kode pos harus 5 digit angka';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    if (!validateProfileForm()) {
      toast.warning('Validasi Gagal', 'Mohon periksa kembali form Anda');
      return;
    }

    setSaving(true);
    try {
      // ✅ Dynamically fetch ID to ensure we update the correct record
      const verifyResponse = await api.get('/auth/verify-token');
      const userId = verifyResponse.data.user?.id;

      const requestBody = {
        nama: nama.trim(),
        email: email.trim(),
        shippingAddress: {
          fullName: fullName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          postalCode: postalCode.trim(),
          notes: notes.trim(),
        }
      };

      // ✅ Use standard JWT route - server determines identity from token
      const response = await api.put('/users/profile', requestBody);

      if (response.data.token) localStorage.setItem('token', response.data.token);
      toast.success('Berhasil!', 'Profil berhasil diperbarui');

      setTimeout(() => navigate('/profile'), 1000);

    } catch (err) {
      if (err.response?.status === 409) toast.error('Email Terpakai', 'Email sudah digunakan akun lain');
      else if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem('token');
        navigate('/login');
      } else toast.error('Gagal', 'Gagal memperbarui profil');
    } finally {
      setSaving(false);
    }
  };

  const validatePasswordForm = () => {
    const newErrors = {};
    if (!currentPassword) newErrors.currentPassword = 'Sandi lama dibutuhkan';
    if (!newPassword) newErrors.newPassword = 'Sandi baru dibutuhkan';
    else if (newPassword.length < 6) newErrors.newPassword = 'Sandi baru minimal 6 karakter';
    if (newPassword !== confirmPassword) newErrors.confirmPassword = 'Konfirmasi sandi tidak cocok';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!validatePasswordForm()) return;

    setChangingPassword(true);
    try {
      await api.put('/auth/password', {
        current_password: currentPassword,
        new_password: newPassword
      });

      toast.success('Sandi Diperbarui', 'Silakan login kembali dengan sandi baru');
      localStorage.clear();
      setTimeout(() => navigate('/login'), 1500);

    } catch (err) {
      if (err.response?.status === 401) {
        toast.error('Sandi Salah', 'Sandi lama yang dimasukkan tidak cocok');
      } else {
        toast.error('Gagal', err.response?.data?.error || 'Gagal mengubah sandi');
      }
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#1A0505] transition-colors duration-300 pt-20">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-[#C62828] border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-[#D4AF37] font-medium font-bold tracking-widest uppercase">Memuat Konfigurasi...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative pb-12 pt-16 bg-[#FFFFFF] overflow-hidden transition-colors duration-300 selection:bg-[#8B1E1E]/10 selection:text-[#8B1E1E]">


      {/* LUXURY BACKGROUND PATTERN */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-[0.03]">
        <div className="w-full h-full bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-black via-gray-900 to-[#C62828]"></div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-4 relative z-10">

        <div className="flex items-center justify-between mb-8 bg-[#1C1C1C] px-8 py-6 rounded-sm shadow-xl border border-white/5 relative overflow-hidden">
          <div className="absolute inset-0 z-0">
            <div className="absolute top-0 right-0 w-[200px] h-[200px] bg-[#8B1E1E]/5 rounded-full blur-[60px]"></div>
          </div>
          
          <div className="relative z-10">
            <h1 className="text-xl font-outfit font-bold text-white uppercase tracking-[0.3em]">Portal <span className="opacity-40">Pembaruan</span></h1>
            <p className="text-[10px] font-outfit font-medium text-white/30 uppercase mt-1 tracking-widest">Sempurnakan identitas digital Anda</p>
          </div>

          <button
            onClick={() => navigate('/profile')}
            className="relative z-10 flex items-center gap-3 text-[10px] font-outfit font-bold uppercase tracking-[0.2em] text-[#D4AF37] hover:text-white transition-all group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Kembali
          </button>
        </div>


        {/* Tab Navigation */}
        <div className="flex justify-center border-b border-[#E5E5E5] mb-6">
          <div className="flex w-full md:w-auto overflow-x-auto hide-scrollbar">
            <button
              onClick={() => { setActiveTab('profile'); setErrors({}); }}
              className={`relative px-6 py-4 text-[10px] font-outfit font-bold uppercase tracking-[0.2em] transition-all whitespace-nowrap ${activeTab === 'profile' ? 'text-[#1C1C1C]' : 'text-gray-300 hover:text-gray-500'}`}
            >
              Identitas
              {activeTab === 'profile' && (
                <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-1 bg-[#8B1E1E]" />
              )}
            </button>
            <button
              onClick={() => { setActiveTab('security'); setErrors({}); }}
              className={`relative px-6 py-4 text-[10px] font-outfit font-bold uppercase tracking-[0.2em] transition-all whitespace-nowrap ${activeTab === 'security' ? 'text-[#1C1C1C]' : 'text-gray-300 hover:text-gray-500'}`}
            >
              Pengaturan Keamanan
              {activeTab === 'security' && (
                <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-1 bg-[#8B1E1E]" />
              )}
            </button>
          </div>
        </div>


        <AnimatePresence mode="wait">
          {activeTab === 'profile' && (
            <motion.form
              key="profileDataForm" initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              onSubmit={handleProfileSubmit}
              className="space-y-10">
              {/* Personal Information */}
              <div className="bg-white border border-[#E5E5E5] p-5 rounded-sm shadow-sm relative overflow-hidden transition-all hover:shadow-2xl">
                <div className="absolute top-0 left-0 w-full h-[4px] bg-[#1C1C1C]"></div>

                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 bg-[#F8F8F8] border border-[#E5E5E5] flex items-center justify-center rounded-full">
                    <User className="w-7 h-7 text-[#1C1C1C]" />
                  </div>
                  <div>
                    <h2 className="text-lg font-outfit font-bold text-[#1C1C1C] uppercase tracking-[0.1em]">Informasi Pribadi</h2>
                    <p className="text-[9px] font-outfit font-bold text-gray-400 uppercase tracking-widest mt-1">Data akun sentral Anda</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[11px] font-outfit font-bold text-gray-400 uppercase tracking-[0.3em]">Nama Lengkap Sesuai Identitas</label>
                    <input type="text" value={nama} onChange={(e) => setNama(e.target.value)}
                      className={`w-full px-4 py-3 border-b bg-transparent text-sm font-outfit font-bold text-[#1C1C1C] focus:outline-none focus:border-[#8B1E1E] transition-all placeholder:text-gray-200 ${errors.nama ? 'border-[#C62828]' : 'border-gray-200'}`}
                      placeholder="Masukkan nama lengkap Anda..."
                    />
                    {errors.nama && <p className="text-[#C62828] text-[9px] font-bold mt-2 uppercase tracking-widest flex items-center gap-2 animate-pulse"><ShieldAlert size={10} /> {errors.nama}</p>}
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[11px] font-outfit font-bold text-gray-400 uppercase tracking-[0.3em]">Alamat Email Korespondensi</label>
                      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                        className={`w-full px-4 py-3 border-b bg-transparent text-sm font-outfit font-bold text-[#1C1C1C] focus:outline-none focus:border-[#8B1E1E] transition-all placeholder:text-gray-200 ${errors.email ? 'border-[#C62828]' : 'border-gray-200'}`}
                      />
                      {errors.email && <p className="text-[#C62828] text-[10px] font-bold mt-3 uppercase tracking-widest flex items-center gap-2 animate-pulse"><ShieldAlert size={12} /> {errors.email}</p>}
                    </div>
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              <div className="bg-white border border-[#E5E5E5] p-5 rounded-sm shadow-sm relative overflow-hidden transition-all hover:shadow-2xl">
                <div className="absolute top-0 left-0 w-full h-[4px] bg-[#8B1E1E]"></div>

                <div className="flex items-center gap-4 mb-6">
                  <div className="w-10 h-10 bg-[#F8F8F8] border border-[#E5E5E5] flex items-center justify-center rounded-full">
                    <MapPin className="w-5 h-5 text-[#8B1E1E]" />
                  </div>
                  <div>
                    <h2 className="text-lg font-outfit font-bold text-[#1C1C1C] uppercase tracking-[0.1em]">Destinasi Pengiriman</h2>
                    <p className="text-[9px] font-outfit font-bold text-gray-400 uppercase tracking-widest mt-1">Lokasi esensial pengiriman mahakarya</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-[11px] font-outfit font-bold text-gray-400 uppercase tracking-[0.3em]">Nama Lengkap Penerima</label>
                      <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)}
                        className={`w-full px-4 py-3 border-b bg-transparent text-sm font-outfit font-bold text-[#1C1C1C] focus:outline-none focus:border-[#8B1E1E] transition-all placeholder:text-gray-200 ${errors.fullName ? 'border-[#C62828]' : 'border-gray-200'}`}
                      />
                      {errors.fullName && <p className="text-[#C62828] text-[10px] font-bold mt-3 uppercase tracking-widest flex items-center gap-2 animate-pulse"><ShieldAlert size={12} /> {errors.fullName}</p>}
                    </div>
                    <div className="space-y-3">
                      <label className="text-[11px] font-outfit font-bold text-gray-400 uppercase tracking-[0.3em]">Nomor Kontak Aktif</label>
                      <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                        className={`w-full px-4 py-3 border-b bg-transparent text-sm font-outfit font-bold text-[#1C1C1C] focus:outline-none focus:border-[#8B1E1E] transition-all placeholder:text-gray-200 ${errors.phone ? 'border-[#C62828]' : 'border-gray-200'}`}
                      />
                      {errors.phone && <p className="text-[#C62828] text-[10px] font-bold mt-3 uppercase tracking-widest flex items-center gap-2 animate-pulse"><ShieldAlert size={12} /> {errors.phone}</p>}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-outfit font-bold text-gray-400 uppercase tracking-[0.2em]">Alamat Lengkap</label>
                    <textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={2}
                      className={`w-full px-4 py-3 border-b bg-transparent text-sm font-outfit text-[#1C1C1C] focus:outline-none focus:border-[#8B1E1E] transition-all resize-none placeholder:text-gray-200 ${errors.address ? 'border-[#C62828]' : 'border-gray-200'}`}
                    />
                    {errors.address && <p className="text-[#C62828] text-[10px] font-bold mt-3 uppercase tracking-widest flex items-center gap-2 animate-pulse"><ShieldAlert size={12} /> {errors.address}</p>}
                  </div>

                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-[11px] font-outfit font-bold text-gray-400 uppercase tracking-[0.3em]">Kota / Kabupaten</label>
                      <input type="text" value={city} onChange={(e) => setCity(e.target.value)}
                        className={`w-full px-4 py-3 border-b bg-transparent text-sm font-outfit font-bold text-[#1C1C1C] focus:outline-none focus:border-[#8B1E1E] transition-all placeholder:text-gray-200 ${errors.city ? 'border-[#C62828]' : 'border-gray-200'}`}
                      />
                      {errors.city && <p className="text-[#C62828] text-[10px] font-bold mt-3 uppercase tracking-widest flex items-center gap-2 animate-pulse"><ShieldAlert size={12} /> {errors.city}</p>}
                    </div>
                    <div className="space-y-3">
                      <label className="text-[11px] font-outfit font-bold text-gray-400 uppercase tracking-[0.3em]">Kode Pos</label>
                      <input type="text" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} maxLength={5}
                        className={`w-full px-4 py-3 border-b bg-transparent text-sm font-outfit font-bold text-[#1C1C1C] focus:outline-none focus:border-[#8B1E1E] transition-all placeholder:text-gray-200 ${errors.postalCode ? 'border-[#C62828]' : 'border-gray-200'}`}
                      />
                      {errors.postalCode && <p className="text-[#C62828] text-[10px] font-bold mt-3 uppercase tracking-widest flex items-center gap-2 animate-pulse"><ShieldAlert size={12} /> {errors.postalCode}</p>}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-8">
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-5 bg-[#1C1C1C] text-white font-outfit font-bold uppercase tracking-[0.5em] text-[11px] hover:bg-[#8B1E1E] transition-all duration-700 shadow-2xl rounded-sm disabled:opacity-50 group overflow-hidden relative"
                >
                  <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
                  <span className="relative z-10 flex items-center justify-center gap-6">
                    {saving ? 'Menyingkronkan Data...' : 'Simpan Perubahan Identitas'}
                    {!saving && <Sparkles size={14} className="animate-pulse text-[#D4AF37]" />}
                  </span>
                </button>
              </div>

            </motion.form>
          )}

          {activeTab === 'security' && (
            <motion.form
              key="securityForm" initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              onSubmit={handlePasswordSubmit}
              className="space-y-6">
              <div className="bg-white border border-[#E5E5E5] p-6 rounded-sm shadow-sm relative overflow-hidden transition-all hover:shadow-2xl">
                <div className="absolute top-0 right-0 w-4 h-full bg-[#8B1E1E]"></div>

                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 bg-[#1A0505] flex items-center justify-center rounded-full">
                    <KeyRound className="w-5 h-5 text-[#D4AF37]" />
                  </div>
                  <div>
                    <h2 className="text-xl font-outfit font-bold text-[#1C1C1C] uppercase tracking-[0.1em]">Manajemen Kredensial</h2>
                    <p className="text-[10px] font-outfit font-bold text-gray-400 uppercase tracking-widest mt-1">Perbarui lapisan keamanan akses Anda</p>
                  </div>
                </div>

                <div className="space-y-4 max-w-2xl">
                  {/* Current Password Form */}
                  <div className="space-y-3">
                    <label className="text-[11px] font-outfit font-bold text-gray-400 uppercase tracking-[0.3em]">Kredensial Saat Ini</label>
                    <div className="relative">
                      <input
                        type={showCurrentPassword ? "text" : "password"}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className={`w-full px-8 py-6 border-b bg-transparent text-xl font-outfit font-bold text-[#1C1C1C] focus:outline-none focus:border-[#8B1E1E] transition-all ${errors.currentPassword ? 'border-[#C62828]' : 'border-gray-200'}`}
                        placeholder="••••••••"
                      />
                      <button type="button" onClick={() => setShowCurrentPassword(!showCurrentPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 hover:text-[#8B1E1E]">
                        {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                    {errors.currentPassword && <p className="text-[#C62828] text-[10px] font-bold mt-3 uppercase tracking-widest flex items-center gap-2 animate-pulse"><ShieldAlert size={12} /> {errors.currentPassword}</p>}
                  </div>

                  {/* New Password Form */}
                  <div className="space-y-3 pt-6">
                    <label className="text-[11px] font-outfit font-bold text-gray-400 uppercase tracking-[0.3em]">Kredensial Baru</label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className={`w-full px-8 py-6 border-b bg-transparent text-xl font-outfit font-bold text-[#1C1C1C] focus:outline-none focus:border-[#8B1E1E] transition-all ${errors.newPassword ? 'border-[#C62828]' : 'border-gray-200'}`}
                        placeholder="••••••••"
                      />
                      <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 hover:text-[#8B1E1E]">
                        {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                    {errors.newPassword && <p className="text-[#C62828] text-[10px] font-bold mt-3 uppercase tracking-widest flex items-center gap-2 animate-pulse"><ShieldAlert size={12} /> {errors.newPassword}</p>}
                  </div>

                  {/* Confirm Password Form */}
                  <div className="space-y-3 pt-6">
                    <label className="text-[11px] font-outfit font-bold text-gray-400 uppercase tracking-[0.3em]">Konfirmasi Kredensial Baru</label>
                    <input
                      type="password" value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={`w-full px-8 py-6 border-b bg-transparent text-xl font-outfit font-bold text-[#1C1C1C] focus:outline-none focus:border-[#8B1E1E] transition-all placeholder:text-gray-200 ${errors.confirmPassword ? 'border-[#C62828]' : 'border-gray-200'}`}
                      placeholder="••••••••"
                    />
                    {errors.confirmPassword && <p className="text-[#C62828] text-[10px] font-bold mt-3 uppercase tracking-widest flex items-center gap-2 animate-pulse"><ShieldAlert size={12} /> {errors.confirmPassword}</p>}
                  </div>
                </div>

                <div className="mt-12">
                  <button type="submit" disabled={changingPassword} className="w-full py-10 bg-[#1C1C1C] text-white font-outfit font-bold uppercase tracking-[0.5em] text-[11px] hover:bg-[#8B1E1E] transition-all duration-700 shadow-2xl rounded-sm disabled:opacity-50">
                    {changingPassword ? 'Memperkuat Keamanan...' : 'Perbarui Kredensial Keamanan'}
                  </button>
                </div>

              </div>
            </motion.form>
          )}
        </AnimatePresence>

      </div>
      <style>{`.hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }`}</style>
    </div>
  );
}

const Edit3Icon = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 20h9"></path>
    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
  </svg>
);