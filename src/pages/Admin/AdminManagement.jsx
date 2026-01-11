// src/pages/Admin/AdminManagement.jsx
import React, { useState, useEffect } from 'react';
import { 
  UserPlus, Users, Trash2, Mail, Lock, 
  User, AlertCircle, CheckCircle, RefreshCw,
  Eye, EyeOff
} from 'lucide-react';

const BASE_URL = "http://103.175.219.112:3000";

const getToken = () => localStorage.getItem('token') || '';
const getCurrentUserId = () => {
  const userId = localStorage.getItem('user_id');
  return userId ? parseInt(userId) : null;
};

const AdminManagement = () => {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [adminList, setAdminList] = useState([]);
  const [loadError, setLoadError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    display_name: ''
  });
  const [formErrors, setFormErrors] = useState({});

  const currentUserId = getCurrentUserId();

  useEffect(() => {
    loadAdminList();
  }, []);

  const loadAdminList = async () => {
    setLoading(true);
    setLoadError(null);

    try {
      const token = getToken();

      if (!token) {
        setLoadError('Token tidak ditemukan. Silakan login kembali.');
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000);
        return;
      }

      const response = await fetch(`${BASE_URL}/admin/list`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });

      console.log('Admin list response:', response.status);

      if (response.ok) {
        const data = await response.json();
        const admins = data.admins || [];
        
        // Process admin list
        const processedAdmins = admins.map(admin => ({
          id: parseInt(admin.id) || 0,
          email: admin.email || '',
          display_name: admin.display_name || 'Tidak ada nama',
          role: admin.role || 'admin',
          created_at: admin.created_at || '',
          is_current_user: parseInt(admin.id) === currentUserId
        }));

        setAdminList(processedAdmins);
        console.log('Loaded admins:', processedAdmins.length);
      } else if (response.status === 401) {
        setLoadError('Sesi Anda telah berakhir. Silakan login kembali.');
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000);
      } else if (response.status === 403) {
        setLoadError('Anda tidak memiliki akses admin.');
      } else {
        setLoadError(`Gagal memuat daftar admin (${response.status})`);
      }
    } catch (error) {
      console.error('Error loading admins:', error);
      setLoadError('Terjadi kesalahan saat memuat data');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.display_name.trim()) {
      errors.display_name = 'Nama tidak boleh kosong';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email tidak boleh kosong';
    } else if (!formData.email.includes('@')) {
      errors.email = 'Email tidak valid';
    }

    if (!formData.password) {
      errors.password = 'Password tidak boleh kosong';
    } else if (formData.password.length < 6) {
      errors.password = 'Password minimal 6 karakter';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setSubmitting(true);

    try {
      const token = getToken();

      if (!token) {
        alert('Token tidak ditemukan. Silakan login kembali.');
        return;
      }

      const response = await fetch(`${BASE_URL}/admin/create`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email.trim(),
          password: formData.password,
          display_name: formData.display_name.trim(),
        }),
      });

      console.log('Create admin response:', response.status);

      if (response.ok) {
        alert('Admin baru berhasil ditambahkan!');
        setFormData({ email: '', password: '', display_name: '' });
        setFormErrors({});
        await loadAdminList();
      } else {
        const error = await response.json();
        alert(error.error || 'Gagal menambahkan admin');
      }
    } catch (error) {
      console.error('Error adding admin:', error);
      alert('Gagal menambahkan admin: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (adminId, email) => {
    if (!window.confirm(`Apakah Anda yakin ingin menghapus admin: ${email}?`)) {
      return;
    }

    try {
      const token = getToken();

      if (!token) {
        alert('Token tidak ditemukan. Silakan login kembali.');
        return;
      }

      const response = await fetch(`${BASE_URL}/admin/delete/${adminId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });

      console.log('Delete admin response:', response.status);

      if (response.ok) {
        alert('Admin berhasil dihapus');
        await loadAdminList();
      } else {
        const error = await response.json();
        alert(error.error || 'Gagal menghapus admin');
      }
    } catch (error) {
      console.error('Error deleting admin:', error);
      alert('Gagal menghapus admin: ' + error.message);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error for this field
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Kelola Admin</h2>
        <p className="text-gray-500 mt-1">Tambah dan kelola akun admin sistem</p>
      </div>

      {/* Form Tambah Admin */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-blue-50 rounded-lg">
            <UserPlus className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Tambah Admin Baru</h3>
            <p className="text-sm text-gray-500">Isi form untuk menambahkan admin baru</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Nama Lengkap */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nama Lengkap
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                name="display_name"
                value={formData.display_name}
                onChange={handleInputChange}
                placeholder="Masukkan nama lengkap"
                className={`w-full pl-11 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  formErrors.display_name ? 'border-red-500' : 'border-gray-300'
                }`}
              />
            </div>
            {formErrors.display_name && (
              <p className="mt-1 text-sm text-red-600">{formErrors.display_name}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="admin@example.com"
                className={`w-full pl-11 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  formErrors.email ? 'border-red-500' : 'border-gray-300'
                }`}
              />
            </div>
            {formErrors.email && (
              <p className="mt-1 text-sm text-red-600">{formErrors.email}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="Minimal 6 karakter"
                className={`w-full pl-11 pr-12 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  formErrors.password ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {formErrors.password && (
              <p className="mt-1 text-sm text-red-600">{formErrors.password}</p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl font-medium hover:from-red-700 hover:to-red-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Menambahkan...</span>
              </>
            ) : (
              <>
                <UserPlus className="w-5 h-5" />
                <span>Tambah Admin</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Daftar Admin */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-50 rounded-lg">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Daftar Admin</h3>
              <p className="text-sm text-gray-500">{adminList.length} admin terdaftar</p>
            </div>
          </div>
          <button
            onClick={loadAdminList}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Memuat daftar admin...</p>
          </div>
        ) : loadError ? (
          // Error State
          <div className="p-12 text-center">
            <AlertCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
            <p className="text-gray-900 font-medium mb-2">{loadError}</p>
            <button
              onClick={loadAdminList}
              className="mt-4 px-6 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
            >
              Coba Lagi
            </button>
          </div>
        ) : adminList.length === 0 ? (
          // Empty State
          <div className="p-12 text-center">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">Belum ada admin terdaftar</p>
          </div>
        ) : (
          // Admin List
          <div className="divide-y divide-gray-200">
            {adminList.map((admin) => (
              <div
                key={admin.id}
                className="px-6 py-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-1">
                    {/* Avatar */}
                    <div className="w-12 h-12 bg-gradient-to-br from-gray-700 to-gray-900 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-lg">
                        {admin.display_name.charAt(0).toUpperCase()}
                      </span>
                    </div>

                    {/* Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-gray-900">
                          {admin.display_name}
                        </h4>
                        {admin.is_current_user && (
                          <span className="px-2 py-1 bg-red-600 text-white text-xs font-semibold rounded">
                            Anda
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500">{admin.email}</p>
                      {admin.created_at && (
                        <p className="text-xs text-gray-400 mt-1">
                          Terdaftar: {new Date(admin.created_at).toLocaleDateString('id-ID')}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Delete Button */}
                  {!admin.is_current_user && (
                    <button
                      onClick={() => handleDelete(admin.id, admin.email)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Hapus admin"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminManagement;