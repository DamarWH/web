// src/pages/Admin/AdminManagement.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useToast } from '../../components/ToastContext';
import {
  Users, Trash2,
  AlertCircle, CheckCircle, RefreshCw,
  Eye, EyeOff, Shield, ShieldOff, ArrowUpCircle, ShieldCheck, X
} from 'lucide-react';

import api from '../../services/api';

const getCurrentUserId = () => {
  const userId = localStorage.getItem('user_id');
  return userId ? parseInt(userId) : null;
};

// ─── Toast removed, using global ToastContext ─────────

// ─── Confirm Dialog ─────────────────────────────────
const ConfirmDialog = ({ title, message, confirmLabel, danger, onConfirm, onCancel }) => (
  <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
    <div className="bg-[#FDFBF7] rounded-[2rem] max-w-sm w-full p-8 shadow-2xl border border-white/50 transform transition-all scale-100">
      <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-6 shadow-inner ${danger ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
        {danger ? <AlertCircle className="w-7 h-7" /> : <ShieldCheck className="w-7 h-7" />}
      </div>
      <h3 className="text-xl font-black text-gray-900 mb-3 uppercase tracking-widest">{title}</h3>
      <p className="text-sm font-medium text-gray-500 mb-8 leading-relaxed whitespace-pre-line">{message}</p>
      <div className="flex gap-3">
        <button onClick={onCancel}
          className="flex-1 px-4 py-3 border-2 border-gray-200 bg-white/50 text-gray-700 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-white transition-all">
          Batal
        </button>
        <button onClick={onConfirm}
          className={`flex-1 px-4 py-3 text-white rounded-xl font-bold text-xs uppercase tracking-widest transition-all shadow-lg ${danger ? 'bg-gradient-to-r from-[#C62828] to-red-600 hover:to-red-700 hover:shadow-red-500/30' : 'bg-gradient-to-r from-green-600 to-green-700 hover:to-green-800 hover:shadow-green-500/30'}`}>
          {confirmLabel}
        </button>
      </div>
    </div>
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────
const AdminManagement = () => {
  const [loading, setLoading] = useState(true);
  const [adminList, setAdminList] = useState([]);
  const [loadError, setLoadError] = useState(null);

  const [activeTab, setActiveTab] = useState('admins');
  const [userList, setUserList] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState(null);
  const { toast } = useToast();
  const [confirm, setConfirm] = useState(null);

  const currentUserId = getCurrentUserId();

  const loadAdminList = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const response = await api.get('/admin/list');
      if (response.data) {
        const data = response.data;
        const processedAdmins = (data.admins || []).map(admin => ({
          id: parseInt(admin.id) || 0,
          email: admin.email || '',
          display_name: admin.display_name || 'Tidak ada nama',
          role: admin.role || 'admin',
          created_at: admin.created_at || '',
          is_current_user: parseInt(admin.id) === currentUserId
        }));
        setAdminList(processedAdmins);
      }
    } catch (error) {
      setLoadError('Terjadi kesalahan saat memuat data');
    } finally {
      setLoading(false);
    }
  }, [currentUserId]);

  const hasFetchedAdmins = useRef(false);
  useEffect(() => {
    if (!hasFetchedAdmins.current) {
      loadAdminList();
      hasFetchedAdmins.current = true;
    }
  }, [loadAdminList]);

  const loadAllUsers = useCallback(async () => {
    setUsersLoading(true);
    setUsersError(null);
    try {
      const response = await api.get('/admin/users');
      if (response.data) {
        const data = response.data;
        const users = (data.users || []).map(u => ({
          id: parseInt(u.id) || 0,
          email: u.email || '',
          display_name: u.display_name || 'Tidak ada nama',
          role: u.role || 'user',
          created_at: u.created_at || '',
          is_current_user: parseInt(u.id) === currentUserId,
        }));
        setUserList(users);
      }
    } catch (error) {
      setUsersError('Terjadi kesalahan saat memuat data');
    } finally {
      setUsersLoading(false);
    }
  }, [currentUserId]);

  const hasFetchedUsers = useRef(false);
  useEffect(() => {
    if (activeTab === 'users' && !hasFetchedUsers.current) {
      loadAllUsers();
      hasFetchedUsers.current = true;
    }
  }, [activeTab, loadAllUsers]);


  const handleDelete = (adminId, email) => {
    setConfirm({
      title: 'Hapus Admin',
      message: `Apakah Anda yakin ingin menghapus admin:\n"${email}"?`,
      confirmLabel: 'Hapus',
      danger: true,
      onConfirm: async () => {
        setConfirm(null);
        try {
          const response = await api.delete(`/admin/delete/${adminId}`);
          if (response.status === 200) {
            toast.success('Berhasil', 'Admin berhasil dihapus');
            await loadAdminList();
            if (userList.length > 0) await loadAllUsers();
          } else {
            const error = response.data || {};
            toast.error('Gagal', error.error || 'Gagal menghapus admin');
          }
        } catch (error) {
          toast.error('Kesalahan', 'Gagal menghapus admin: ' + error.message);
        }
      },
    });
  };

  const handlePromote = (userId, email) => {
    setConfirm({
      title: 'Jadikan Admin',
      message: `Jadikan "${email}" sebagai admin?\nUser ini akan mendapat akses penuh ke panel admin.`,
      confirmLabel: 'Jadikan Admin',
      danger: false,
      onConfirm: async () => {
        setConfirm(null);
        try {
          const response = await api.put(`/admin/promote/${userId}`);
          if (response.status === 200) {
            toast.success('Berhasil', `User berhasil dijadikan admin`);
            await Promise.all([loadAdminList(), loadAllUsers()]);
          } else {
            const error = response.data || {};
            toast.error('Gagal', error.error || 'Gagal mempromosikan user');
          }
        } catch (error) {
          toast.error('Kesalahan', 'Gagal mempromosikan user: ' + error.message);
        }
      },
    });
  };

  const handleDemote = (userId, email) => {
    setConfirm({
      title: 'Turunkan ke User',
      message: `Turunkan "${email}" menjadi user biasa?\nAkses admin akan dicabut.`,
      confirmLabel: 'Turunkan',
      danger: true,
      onConfirm: async () => {
        setConfirm(null);
        try {
          const response = await api.put(`/admin/demote/${userId}`);
          if (response.status === 200) {
            toast.success('Berhasil', `Admin berhasil diturunkan ke user`);
            await Promise.all([loadAdminList(), loadAllUsers()]);
          } else {
            const error = response.data || {};
            toast.error('Gagal', error.error || 'Gagal menurunkan admin');
          }
        } catch (error) {
          toast.error('Kesalahan', 'Gagal menurunkan admin: ' + error.message);
        }
      },
    });
  };

  return (
    <div className="space-y-8 pb-10 w-full overflow-x-hidden">
      {/* Confirm dialog */}
      {confirm && (
        <ConfirmDialog
          title={confirm.title} message={confirm.message}
          confirmLabel={confirm.confirmLabel} danger={confirm.danger}
          onConfirm={confirm.onConfirm} onCancel={() => setConfirm(null)}
        />
      )}

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 bg-white/70 backdrop-blur-xl border border-white/50 shadow-[0_4px_24px_rgba(0,0,0,0.04)] rounded-3xl p-5 md:p-8">
        <div className="space-y-1">
          <h2 className="text-xl md:text-2xl font-black text-gray-900 uppercase tracking-wide">Kelola Admin</h2>
          <p className="text-gray-500 font-medium text-xs md:text-sm">Promosikan user terdaftar menjadi admin sistem</p>
        </div>
      </div>

      {/* ── List Section ── */}
      <div className="bg-white/70 backdrop-blur-xl border border-white/50 shadow-[0_8px_32px_rgba(0,0,0,0.06)] rounded-3xl overflow-hidden w-full">
        {/* Tab header */}
        <div className="px-6 py-5 border-b border-white flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/40">
          {/* Tab pills */}
          <div className="flex w-full sm:w-auto p-1 bg-white/60 border border-gray-200/60 rounded-xl overflow-x-auto">
            <button
              onClick={() => setActiveTab('admins')}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap
 ${activeTab === 'admins' ? 'bg-gradient-to-r from-gray-900 to-black text-white shadow-md' : 'text-gray-500 hover:bg-white hover:text-gray-900'}`}
            >
              <Shield className="w-3.5 h-3.5" />
              Admin
              <span className={`px-2 py-0.5 rounded-full text-[10px] ${activeTab === 'admins' ? 'bg-white/20' : 'bg-gray-200/50'}`}>
                {adminList.length}
              </span>
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap
 ${activeTab === 'users' ? 'bg-gradient-to-r from-gray-900 to-black text-white shadow-md' : 'text-gray-500 hover:bg-white hover:text-gray-900'}`}
            >
              <Users className="w-3.5 h-3.5" />
              Semua User
              {userList.length > 0 && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] ${activeTab === 'users' ? 'bg-white/20' : 'bg-gray-200/50'}`}>
                  {userList.length}
                </span>
              )}
            </button>
          </div>

          <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest hidden lg:block whitespace-nowrap">
              {activeTab === 'admins' ? 'Total Admin Terdaftar' : 'Total User Ditemukan'}
            </p>
            <button
              onClick={() => activeTab === 'admins' ? loadAdminList() : loadAllUsers()}
              disabled={loading || usersLoading}
              className="flex items-center gap-2 px-4 py-2 bg-white/80 hover:bg-white border text-gray-700 rounded-xl font-bold text-xs uppercase tracking-widest shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-gray-200 active:scale-95 ml-auto sm:ml-0 whitespace-nowrap">
              <RefreshCw className={`w-3.5 h-3.5 ${(loading || usersLoading) ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>

        {/* ── Tab Content ── */}
        <div className="p-4">
          <div className="w-full">
            {activeTab === 'admins' ? (
              loading ? (
                <div className="py-20 text-center flex flex-col items-center justify-center">
                  <div className="w-10 h-10 border-[3px] border-gray-200 border-t-gray-900 rounded-full animate-spin mb-4"></div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Memuat daftar admin...</p>
                </div>
              ) : loadError ? (
                <div className="py-20 text-center">
                  <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-100">
                    <AlertCircle className="w-8 h-8 text-red-500" />
                  </div>
                  <p className="text-sm font-bold text-gray-900 mb-6">{loadError}</p>
                  <button onClick={loadAdminList} className="px-6 py-3 bg-white border shadow-sm rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 uppercase tracking-widest transition-all">
                    Coba Lagi
                  </button>
                </div>
              ) : adminList.length === 0 ? (
                <div className="py-20 text-center">
                  <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100">
                    <Shield className="w-8 h-8 text-gray-300" />
                  </div>
                  <p className="text-sm font-bold text-gray-500">Belum ada admin terdaftar</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                  {adminList.map((admin) => (
                    <div key={admin.id} className="bg-white/60 p-5 rounded-2xl border border-white/80 shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:shadow-[0_4px_14px_rgba(0,0,0,0.05)] transition-all flex flex-col items-start gap-4 justify-between h-full">
                      <div className="flex items-start gap-4 w-full">
                        <div className="w-12 h-12 bg-gradient-to-br from-gray-800 to-black rounded-full flex items-center justify-center flex-shrink-0 shadow-md">
                          <span className="text-white font-black text-lg">{admin.display_name.charAt(0).toUpperCase()}</span>
                        </div>
                        <div className="flex-1 w-full min-w-0 pr-2">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-bold text-gray-900 truncate" title={admin.display_name}>{admin.display_name}</h4>
                            {admin.is_current_user && (
                              <span className="px-2 py-0.5 bg-[#C62828] text-white text-[9px] font-black uppercase tracking-widest rounded flex-shrink-0">Anda</span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 font-medium truncate" title={admin.email}>{admin.email}</p>
                          {admin.created_at && (
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-1.5 hidden sm:block">
                              Bergabung: {new Date(admin.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </p>
                          )}
                        </div>
                      </div>
                      {!admin.is_current_user && (
                        <div className="flex gap-2 w-full pt-4 mt-auto border-t border-gray-100">
                          <button
                            onClick={() => handleDemote(admin.id, admin.email)}
                            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-orange-50 hover:bg-orange-100 text-orange-600 border border-orange-100 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all" title="Turunkan ke user">
                            <ShieldOff className="w-3.5 h-3.5" /> <span className="inline">Turunkan</span>
                          </button>
                          <button
                            onClick={() => handleDelete(admin.id, admin.email)}
                            className="flex-none flex items-center justify-center gap-1.5 px-4 py-2 bg-red-50 hover:bg-red-100 text-[#C62828] border border-red-100 rounded-xl text-[10px] transition-all" title="Hapus Admin">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )
            ) : (
              // USERS TAB
              usersLoading ? (
                <div className="py-20 text-center flex flex-col items-center justify-center">
                  <div className="w-10 h-10 border-[3px] border-gray-200 border-t-gray-900 rounded-full animate-spin mb-4"></div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Memuat daftar user...</p>
                </div>
              ) : usersError ? (
                <div className="py-20 text-center">
                  <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-100">
                    <AlertCircle className="w-8 h-8 text-red-500" />
                  </div>
                  <p className="text-sm font-bold text-gray-900 mb-6">{usersError}</p>
                  <button onClick={loadAllUsers} className="px-6 py-3 bg-white border shadow-sm rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 uppercase tracking-widest transition-all">
                    Coba Lagi
                  </button>
                </div>
              ) : userList.length === 0 ? (
                <div className="py-20 text-center">
                  <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100">
                    <Users className="w-8 h-8 text-gray-300" />
                  </div>
                  <p className="text-sm font-bold text-gray-500">Belum ada user terdaftar</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-blue-50/50 backdrop-blur-sm border border-blue-100/60 rounded-xl px-5 py-4 flex items-start gap-3 w-full">
                    <ShieldCheck className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                    <p className="text-xs font-medium text-blue-800 leading-relaxed">
                      Klik <strong className="font-bold text-blue-900 uppercase tracking-wider text-[10px] mx-1">Jadikan Admin</strong> untuk memberi akses penuh pada panel administrasi ke akun yang sudah terdaftar.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {userList.map((user) => (
                      <div key={user.id} className="bg-white/60 p-4 rounded-2xl border border-white/80 shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:shadow-[0_4px_14px_rgba(0,0,0,0.05)] transition-all flex flex-col justify-between h-full">
                        <div className="flex items-center gap-3 w-full mb-4">
                          <div className={`w-10 h-10 rounded-full flex flex-shrink-0 items-center justify-center text-white font-black shadow-inner ${user.role === 'admin' ? 'bg-gradient-to-br from-[#C62828] to-red-800' : 'bg-gradient-to-br from-gray-400 to-gray-600'}`}>
                            {user.display_name.charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0 pr-2">
                            <h4 className="font-bold text-gray-900 truncate text-sm" title={user.display_name}>{user.display_name}</h4>
                            <p className="text-[11px] text-gray-500 font-medium truncate" title={user.email}>{user.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between border-t border-gray-100/80 pt-3 mt-auto">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {user.role === 'admin' ? (
                              <span className="flex items-center gap-1 bg-red-50 text-[#C62828] px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border border-red-100/50">
                                <Shield className="w-3 h-3" /> Admin
                              </span>
                            ) : (
                              <span className="bg-gray-100 text-gray-500 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border border-gray-200">
                                User
                              </span>
                            )}
                            {user.is_current_user && (
                              <span className="bg-gray-900 text-white px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest">Anda</span>
                            )}
                          </div>

                          {user.role === 'user' && !user.is_current_user && (
                            <button
                              onClick={() => handlePromote(user.id, user.email)}
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-gray-800 to-gray-900 hover:from-black hover:to-black text-white text-[10px] font-black uppercase tracking-widest rounded-lg transition-all active:scale-95 shadow-sm ml-auto">
                              <ArrowUpCircle className="w-3.5 h-3.5" /> Jadikan Admin
                            </button>
                          )}
                          {user.role === 'admin' && !user.is_current_user && (
                            <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-[#C62828] ml-auto">
                              <ShieldCheck className="w-3.5 h-3.5" /> Admin
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminManagement;