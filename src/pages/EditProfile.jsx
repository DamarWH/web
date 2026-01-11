// src/pages/EditProfile.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Mail, Phone, MapPin, Save, Loader, CheckCircle } from 'lucide-react';
import { useToast } from '../components/ToastContext';
import api from '../services/api';

export default function EditProfile() {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Personal Information
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [telepon, setTelepon] = useState('');
  
  // Shipping Address
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [notes, setNotes] = useState('');
  
  const [errors, setErrors] = useState({});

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

      const userId = localStorage.getItem('user_id') || localStorage.getItem('user_email');
      console.log('🔍 Loading profile for user:', userId);

      const response = await api.get(`/users/${userId}/profile`);
      console.log('✅ Profile data:', response.data);

      const data = response.data;

      // Set personal information
      setNama(data.nama || data.display_name || '');
      setEmail(data.email || '');
      setTelepon(data.telepon || data.phone || '');

      // Set shipping address
      if (data.shippingAddress) {
        setFullName(data.shippingAddress.fullName || '');
        setPhone(data.shippingAddress.phone || '');
        setAddress(data.shippingAddress.address || '');
        setCity(data.shippingAddress.city || '');
        setPostalCode(data.shippingAddress.postalCode || '');
        setNotes(data.shippingAddress.notes || '');
      }

    } catch (err) {
      console.error('❌ Failed to load profile:', err);
      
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

  const validateForm = () => {
    const newErrors = {};

    // Validate personal information
    if (!nama.trim()) {
      newErrors.nama = 'Nama tidak boleh kosong';
    } else if (nama.trim().length < 2) {
      newErrors.nama = 'Nama minimal 2 karakter';
    }

    if (!email.trim()) {
      newErrors.email = 'Email tidak boleh kosong';
    } else if (!/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email)) {
      newErrors.email = 'Format email tidak valid';
    }

    if (telepon.trim() && telepon.trim().length < 10) {
      newErrors.telepon = 'Nomor telepon minimal 10 digit';
    }

    // Validate shipping address
    if (!fullName.trim()) {
      newErrors.fullName = 'Nama penerima tidak boleh kosong';
    } else if (fullName.trim().length < 2) {
      newErrors.fullName = 'Nama penerima minimal 2 karakter';
    }

    if (!phone.trim()) {
      newErrors.phone = 'Nomor telepon penerima tidak boleh kosong';
    } else if (phone.trim().length < 10) {
      newErrors.phone = 'Nomor telepon minimal 10 digit';
    }

    if (!address.trim()) {
      newErrors.address = 'Alamat tidak boleh kosong';
    } else if (address.trim().length < 10) {
      newErrors.address = 'Alamat minimal 10 karakter';
    }

    if (!city.trim()) {
      newErrors.city = 'Kota tidak boleh kosong';
    } else if (city.trim().length < 3) {
      newErrors.city = 'Kota minimal 3 karakter';
    }

    if (!postalCode.trim()) {
      newErrors.postalCode = 'Kode pos tidak boleh kosong';
    } else if (postalCode.trim().length !== 5) {
      newErrors.postalCode = 'Kode pos harus 5 digit';
    } else if (!/^[0-9]+$/.test(postalCode)) {
      newErrors.postalCode = 'Kode pos hanya boleh berisi angka';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.warning('Validasi Gagal', 'Mohon periksa kembali form Anda');
      return;
    }

    setSaving(true);

    try {
      const userId = localStorage.getItem('user_id') || localStorage.getItem('user_email');

      const requestBody = {
        nama: nama.trim(),
        email: email.trim(),
        telepon: telepon.trim(),
        shippingAddress: {
          fullName: fullName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          city: city.trim(),
          postalCode: postalCode.trim(),
          notes: notes.trim(),
        }
      };

      console.log('📤 Updating profile:', requestBody);

      const response = await api.put(`/users/${userId}/profile`, requestBody);

      console.log('✅ Profile updated:', response.data);

      // Update token if changed
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
      }

      toast.success('Berhasil!', 'Profil berhasil diperbarui');

      setTimeout(() => {
        navigate('/profile');
      }, 1000);

    } catch (err) {
      console.error('❌ Failed to update profile:', err);

      if (err.response?.status === 409) {
        toast.error('Email Sudah Digunakan', 'Email sudah digunakan oleh akun lain');
      } else if (err.response?.status === 400) {
        toast.error('Data Tidak Valid', err.response.data.error || 'Mohon periksa kembali data Anda');
      } else if (err.response?.status === 401 || err.response?.status === 403) {
        toast.error('Sesi Berakhir', 'Silakan login kembali');
        localStorage.removeItem('token');
        navigate('/login');
      } else {
        toast.error('Gagal', 'Gagal memperbarui profil');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 via-amber-50 to-orange-50">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-red-900 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600 font-medium">Memuat data profil...</p>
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

      <div className="max-w-4xl mx-auto px-6 py-12 relative">
        
        {/* Back Button */}
        <button
          onClick={() => navigate('/profile')}
          className="flex items-center gap-2 text-gray-600 hover:text-red-900 transition mb-8 group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-semibold">Kembali ke Profil</span>
        </button>

        {/* Header with Batik Pattern */}
        <div className="bg-gradient-to-r from-red-900 via-red-800 to-amber-900 rounded-3xl shadow-2xl p-8 mb-8 relative overflow-hidden">
          
          {/* Batik-inspired Pattern Overlay */}
          <div className="absolute inset-0 opacity-10">
            <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="edit-batik-pattern" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
                  <circle cx="25" cy="25" r="15" fill="white" opacity="0.3"/>
                  <circle cx="75" cy="75" r="15" fill="white" opacity="0.3"/>
                  <path d="M 0 50 Q 25 25, 50 50 T 100 50" stroke="white" strokeWidth="2" fill="none" opacity="0.2"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#edit-batik-pattern)"/>
            </svg>
          </div>

          <div className="relative z-10 flex items-center gap-6">
            {/* Avatar */}
            <div className="relative">
              <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-xl border-4 border-amber-200">
                <User className="w-12 h-12 text-red-900" />
              </div>
              <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center border-4 border-white shadow-lg">
                <CheckCircle className="w-4 h-4 text-white" />
              </div>
            </div>

            {/* Title */}
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-white mb-2">Edit Profil</h1>
              <p className="text-amber-100">Perbarui informasi pribadi dan alamat pengiriman Anda</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Personal Information Card */}
          <div className="bg-white rounded-3xl shadow-xl p-8 border-2 border-red-100">
            <div className="flex items-center gap-3 mb-6 pb-6 border-b-2 border-red-100">
              <div className="w-12 h-12 bg-gradient-to-br from-red-900 to-red-700 rounded-xl flex items-center justify-center shadow-lg">
                <User className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Informasi Pribadi</h2>
                <p className="text-sm text-gray-600">Data akun utama Anda</p>
              </div>
            </div>

            <div className="space-y-6">
              {/* Nama */}
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Nama Lengkap <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    className={`w-full pl-12 pr-4 py-4 border-2 rounded-xl focus:outline-none focus:ring-2 transition bg-gradient-to-r from-red-50 to-amber-50 ${
                      errors.nama
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-red-200 focus:ring-red-900 focus:border-red-900'
                    }`}
                    placeholder="Masukkan nama lengkap"
                  />
                </div>
                {errors.nama && (
                  <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                    <span className="font-semibold">⚠</span> {errors.nama}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Email <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full pl-12 pr-4 py-4 border-2 rounded-xl focus:outline-none focus:ring-2 transition bg-gradient-to-r from-red-50 to-amber-50 ${
                      errors.email
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-red-200 focus:ring-red-900 focus:border-red-900'
                    }`}
                    placeholder="Masukkan email"
                  />
                </div>
                {errors.email && (
                  <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                    <span className="font-semibold">⚠</span> {errors.email}
                  </p>
                )}
              </div>

              {/* Telepon */}
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Nomor Telepon
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="tel"
                    value={telepon}
                    onChange={(e) => setTelepon(e.target.value)}
                    className={`w-full pl-12 pr-4 py-4 border-2 rounded-xl focus:outline-none focus:ring-2 transition bg-gradient-to-r from-red-50 to-amber-50 ${
                      errors.telepon
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-red-200 focus:ring-red-900 focus:border-red-900'
                    }`}
                    placeholder="Masukkan nomor telepon"
                  />
                </div>
                {errors.telepon && (
                  <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                    <span className="font-semibold">⚠</span> {errors.telepon}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Shipping Address Card */}
          <div className="bg-white rounded-3xl shadow-xl p-8 border-2 border-amber-100">
            <div className="flex items-center gap-3 mb-6 pb-6 border-b-2 border-amber-100">
              <div className="w-12 h-12 bg-gradient-to-br from-amber-900 to-amber-700 rounded-xl flex items-center justify-center shadow-lg">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Alamat Pengiriman</h2>
                <p className="text-sm text-gray-600">Informasi alamat untuk pengiriman produk</p>
              </div>
            </div>

            <div className="space-y-6">
              {/* Nama Penerima */}
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Nama Penerima <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className={`w-full pl-12 pr-4 py-4 border-2 rounded-xl focus:outline-none focus:ring-2 transition bg-gradient-to-r from-amber-50 to-orange-50 ${
                      errors.fullName
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-amber-200 focus:ring-amber-900 focus:border-amber-900'
                    }`}
                    placeholder="Masukkan nama penerima"
                  />
                </div>
                {errors.fullName && (
                  <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                    <span className="font-semibold">⚠</span> {errors.fullName}
                  </p>
                )}
              </div>

              {/* Nomor Telepon Penerima */}
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Nomor Telepon Penerima <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={`w-full pl-12 pr-4 py-4 border-2 rounded-xl focus:outline-none focus:ring-2 transition bg-gradient-to-r from-amber-50 to-orange-50 ${
                      errors.phone
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-amber-200 focus:ring-amber-900 focus:border-amber-900'
                    }`}
                    placeholder="Masukkan nomor telepon penerima"
                  />
                </div>
                {errors.phone && (
                  <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                    <span className="font-semibold">⚠</span> {errors.phone}
                  </p>
                )}
              </div>

              {/* Alamat Lengkap */}
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Alamat Lengkap <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-4 w-5 h-5 text-gray-400" />
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    rows={3}
                    className={`w-full pl-12 pr-4 py-4 border-2 rounded-xl focus:outline-none focus:ring-2 transition resize-none bg-gradient-to-r from-amber-50 to-orange-50 ${
                      errors.address
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-amber-200 focus:ring-amber-900 focus:border-amber-900'
                    }`}
                    placeholder="Masukkan alamat lengkap (Jalan, RT/RW, Kelurahan)"
                  />
                </div>
                {errors.address && (
                  <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                    <span className="font-semibold">⚠</span> {errors.address}
                  </p>
                )}
              </div>

              {/* Grid 2 Columns */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Kota */}
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-2">
                    Kota/Kabupaten <span className="text-red-600">*</span>
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className={`w-full pl-12 pr-4 py-4 border-2 rounded-xl focus:outline-none focus:ring-2 transition bg-gradient-to-r from-amber-50 to-orange-50 ${
                        errors.city
                          ? 'border-red-500 focus:ring-red-500'
                          : 'border-amber-200 focus:ring-amber-900 focus:border-amber-900'
                      }`}
                      placeholder="Masukkan kota"
                    />
                  </div>
                  {errors.city && (
                    <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                      <span className="font-semibold">⚠</span> {errors.city}
                    </p>
                  )}
                </div>

                {/* Kode Pos */}
                <div>
                  <label className="block text-sm font-bold text-gray-900 mb-2">
                    Kode Pos <span className="text-red-600">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      maxLength={5}
                      className={`w-full pl-12 pr-4 py-4 border-2 rounded-xl focus:outline-none focus:ring-2 transition bg-gradient-to-r from-amber-50 to-orange-50 ${
                        errors.postalCode
                          ? 'border-red-500 focus:ring-red-500'
                          : 'border-amber-200 focus:ring-amber-900 focus:border-amber-900'
                      }`}
                      placeholder="50xxx"
                    />
                  </div>
                  {errors.postalCode && (
                    <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                      <span className="font-semibold">⚠</span> {errors.postalCode}
                    </p>
                  )}
                </div>
              </div>

              {/* Catatan */}
              <div>
                <label className="block text-sm font-bold text-gray-900 mb-2">
                  Catatan Alamat <span className="text-gray-500">(Opsional)</span>
                </label>
                <div className="relative">
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={2}
                    className="w-full px-4 py-4 border-2 border-amber-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-900 focus:border-amber-900 transition resize-none bg-gradient-to-r from-amber-50 to-orange-50"
                    placeholder="Contoh: Dekat minimarket, rumah pagar hijau, sebelah masjid"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">Berikan patokan untuk memudahkan kurir menemukan alamat Anda</p>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => navigate('/profile')}
              className="flex-1 py-4 bg-white border-2 border-gray-300 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition shadow-lg"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-4 bg-gradient-to-r from-red-900 to-amber-900 text-white font-bold rounded-xl hover:from-red-800 hover:to-amber-800 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-xl hover:shadow-2xl"
            >
              {saving ? (
                <>
                  <Loader className="w-6 h-6 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save className="w-6 h-6" />
                  Simpan Perubahan
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}