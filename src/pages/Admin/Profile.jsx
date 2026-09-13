// src/pages/Admin/AdminProfile.jsx
import React, { useState, useEffect, useCallback } from'react';
import { useToast } from'../../components/ToastContext';

import api from'../../services/api';

// ── Password strength ─────────────────────────────────────────────────────────
const getStrength = (pw) => {
  if (!pw) return 0;
  if (pw.length < 6) return 1;
  if (pw.length >= 10 && /[0-9]/.test(pw) && /[a-zA-Z]/.test(pw)) return 3;
  return 2;
};
const strengthMeta = [
  null,
  { label:'Lemah', color:'#ef4444'},     // red-500
  { label:'Sedang', color:'#f59e0b'},    // amber-500
  { label:'Kuat', color:'#22c55e'},      // green-500
];

// ── Sub-components ────────────────────────────────────────────────────────────
const Avatar = ({ name, size = 80 }) => {
  const letter = (name ||'A')[0].toUpperCase();
  return (
    <div
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      className="rounded-full bg-gradient-to-br from-gray-900 to-black border-[3px] border-[#C62828] flex items-center justify-center font-black text-white shrink-0 shadow-[0_4px_24px_rgba(198,40,40,0.3)] tracking-tight">
      {letter}
    </div>
  );
};

const RoleBadge = ({ role }) => (
  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase bg-[#C62828]/10 text-[#C62828] border border-[#C62828]/20 backdrop-blur-sm shadow-sm">
    <div className="w-1.5 h-1.5 rounded-full bg-[#C62828] animate-pulse"/>
    {role}
  </span>
);

const InfoRow = ({ icon, label, value }) => (
  <div className="flex items-center gap-4 py-3.5 border-b border-white/60 last:border-0">
    <div className="w-10 h-10 rounded-xl bg-white/60 flex items-center justify-center text-lg shrink-0 shadow-sm border border-white">
      {icon}
    </div>
    <div className="flex-1 min-w-0 pr-4">
      <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">{label}</div>
      <div className="text-sm font-bold text-gray-900 truncate"title={value ||'—'}>{value ||'—'}</div>
    </div>
  </div>
);

const PasswordField = ({ label, value, onChange, error, placeholder }) => {
  const [show, setShow] = useState(false);
  return (
    <div className="mb-4">
      <label className="block text-xs font-black text-gray-500 mb-1.5 uppercase tracking-widest">{label}</label>
      <div className="relative">
        <input
          type={show ?'text':'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full px-4 py-3 pr-12 bg-white/50 border-2 rounded-xl text-sm font-bold text-gray-900 focus:outline-none focus:bg-white transition-all shadow-sm ${error ?'border-red-500 focus:border-red-600':'border-white/80 focus:border-[#C62828]'}`}
        />
        <button type="button"onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-gray-900 focus:outline-none transition-colors rounded-lg hover:bg-gray-100/50">
          {show ?'🙈':'👁️'}
        </button>
      </div>
      {error && <div className="text-xs text-red-500 mt-1.5 font-bold">{error}</div>}
    </div>
  );
};

const StrengthBar = ({ strength }) => {
  const meta = strengthMeta[strength];
  return (
    <div className="mb-4">
      <div className="flex gap-1.5 mb-1.5">
        {[1, 2, 3].map((i) => (
          <div key={i} className={`flex-1 h-1.5 rounded-full transition-colors duration-300 ${i <= strength ?'bg-current':'bg-gray-200'}`} style={{ color: i <= strength ? meta?.color : undefined }} />
        ))}
      </div>
      {meta && <div className="text-[10px] font-black uppercase tracking-widest text-right"style={{ color: meta.color }}>Kekuatan: {meta.label}</div>}
    </div>
  );
};

const Alert = ({ type, message, onClose }) => {
  const isSuccess = type ==='success';
  return (
    <div className={`flex items-start sm:items-center justify-between gap-3 px-4 py-3 rounded-xl border backdrop-blur-md mb-4 text-sm font-bold shadow-sm ${isSuccess ?'bg-green-50/80 border-green-200 text-green-700':'bg-red-50/80 border-red-200 text-red-700'}`}>
      <span className="flex items-center gap-2">
        <span className="text-lg flex-shrink-0">{isSuccess ?'✅':'❌'}</span>
        <span>{message}</span>
      </span>
      {onClose && <button onClick={onClose} className="p-1 px-2 hover:bg-black/5 rounded-lg transition-colors focus:outline-none text-lg leading-none ml-2">&times;</button>}
    </div>
  );
};

// ── Main Component ────────────────────────────────────────────────────────────
const AdminProfile = ({ onUnauthorized, setActiveTab }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [panel, setPanel] = useState(null); // null |'edit'|'password'// Edit profile
  const [editName, setEditName] = useState('');
  const [editError, setEditError] = useState('');
  const [editLoading, setEditLoading] = useState(false);
  const { toast } = useToast();

  // Change password
  const [pwCurrent, setPwCurrent] = useState('');
  const [pwNew, setPwNew] = useState('');
  const [pwConfirm, setPwConfirm] = useState('');
  const [pwErrors, setPwErrors] = useState({});
  const [pwLoading, setPwLoading] = useState(false);

  const fetchUser = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/admin/me');
      if (response.data && response.data.user) {
        setUser(response.data.user);
        setEditName(response.data.user.display_name || '');
      } else {
        setError('Data profil tidak lengkap.');
      }
    } catch (e) {
      if (e.response?.status === 401) { onUnauthorized?.(); return; }
      if (e.response?.status === 403) { setError('Akses ditolak.'); setLoading(false); return; }
      setError(e.response?.data?.message ||'Gagal memuat profil.');
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => { fetchUser(); }, [fetchUser]);

  const submitEdit = async () => {
    const name = editName.trim();
    if (!name) { setEditError('Nama tidak boleh kosong.'); return; }
    if (name.length > 80) { setEditError('Nama maksimal 80 karakter.'); return; }
    setEditError(''); setEditLoading(true);
    try {
      const response = await api.put('/admin/update-profile', { display_name: name });
      if (response.status === 200) {
        setUser((prev) => ({ ...prev, display_name: name }));
        toast.success('Berhasil','Profil berhasil diperbarui!');
        setTimeout(() => setPanel(null), 1200);
      }
    } catch (e) {
      if (e.response?.status === 401) { onUnauthorized?.(); return; }
      toast.error('Gagal', e.response?.data?.message ||'Gagal memperbarui profil.');
    } finally {
      setEditLoading(false);
    }
  };

  const validatePassword = () => {
    const errs = {};
    if (!pwCurrent.trim()) errs.current ='Password lama tidak boleh kosong.';
    if (!pwNew) errs.new ='Password baru tidak boleh kosong.';
    else if (pwNew.length < 6) errs.new ='Password baru minimal 6 karakter.';
    else if (pwNew === pwCurrent) errs.new ='Password baru harus berbeda dari password lama.';
    if (!pwConfirm) errs.confirm ='Konfirmasi password tidak boleh kosong.';
    else if (pwConfirm !== pwNew) errs.confirm ='Konfirmasi password tidak cocok.';
    setPwErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submitPassword = async () => {
    if (!validatePassword()) return;
    setPwLoading(true);
    try {
      const response = await api.put('/admin/change-password', {
        currentPassword: pwCurrent,
        newPassword: pwNew
      });
      if (response.status === 200) {
        toast.success('Berhasil','Password berhasil diperbarui!');
        setPwCurrent(''); setPwNew(''); setPwConfirm('');
        setTimeout(() => setPanel(null), 1200);
      }
    } catch (e) {
      if (e.response?.status === 401) { onUnauthorized?.(); return; }
      toast.error('Gagal', e.response?.data?.message ||'Gagal mengganti password.');
    } finally {
      setPwLoading(false);
    }
  };

  const formatDate = (iso) => {
    if (!iso) return'—';
    return new Date(iso).toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric'});
  };

  const cardClass ="bg-white/70 backdrop-blur-xl border border-white/50 shadow-[0_8px_32px_rgba(0,0,0,0.06)] rounded-3xl p-6 lg:p-8 mb-6";

  // ── Loading ───────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-6 pb-10 w-full overflow-x-hidden">
        <style>{`@keyframes slideIn{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}`}</style>
        {[40, 60].map((h, i) => (
          <div key={i} className={`h-${h} bg-white/40 backdrop-blur-md rounded-3xl animate-pulse border border-white/60`} />
        ))}
      </div>
    );
  }

  // ── Error ─────────────────────────────────────────────────────────────────
  if (error && !user) {
    return (
      <div className={`${cardClass} text-center py-20`}>
        <div className="w-20 h-20 bg-red-100/50 rounded-full flex items-center justify-center mx-auto mb-6 border border-white text-4xl">📡</div>
        <div className="text-xl font-black text-gray-900 mb-2 uppercase tracking-tight">Gagal Memuat Profil</div>
        <div className="text-sm font-bold text-gray-500 mb-8">{error}</div>
        <button onClick={fetchUser} className="px-8 py-4 bg-gradient-to-r from-gray-900 to-black text-white rounded-xl text-xs font-black uppercase tracking-widest hover:from-[#C62828] hover:to-red-900 transition-all flex items-center justify-center gap-2 mx-auto active:scale-95 shadow-[0_4px_14px_rgba(0,0,0,0.15)]">
          ↻ Coba Lagi
        </button>
      </div>
    );
  }

  const displayName = user?.display_name || user?.name ||'Admin';
  const strength = getStrength(pwNew);

  // ── Back button shared ────────────────────────────────────────────────────
  const BackBtn = () => (
    <button onClick={() => setPanel(null)} className="px-4 py-3 bg-white/60 hover:bg-white border border-white/80 rounded-xl text-xs font-black uppercase tracking-widest text-gray-600 transition-all shadow-sm active:scale-95 flex items-center gap-2">
      ← Kembali
    </button>
  );

  // ── Panel: Edit Profile ───────────────────────────────────────────────────
  if (panel ==='edit') {
    return (
      <div className="space-y-6 pb-10 w-full overflow-x-hidden">
        <style>{`@keyframes slideIn{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}`}</style>
        <div className="flex items-center gap-4 mb-6">
          <BackBtn />
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 uppercase tracking-widest m-0">Edit Profile</h2>
        </div>
        <div className={cardClass}>
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 p-5 bg-white/40 border border-white rounded-2xl mb-8 shadow-inner">
            <Avatar name={editName || displayName} size={72} />
            <div className="text-center sm:text-left mt-2 sm:mt-1 w-full flex-1 pr-2">
              <div className="text-lg font-black text-gray-900 tracking-tight truncate w-full">{displayName}</div>
              <div className="text-sm font-bold text-gray-500 truncate w-full">{user?.email}</div>
            </div>
          </div>
          <div className="mb-8 w-full max-w-2xl">
            <label className="block text-xs font-black text-gray-500 mb-2 uppercase tracking-widest">Display Name</label>
            <input
              type="text"value={editName}
              onChange={(e) => { setEditName(e.target.value); setEditError(''); }}
              placeholder="Masukkan nama tampilan"className={`w-full px-5 py-4 bg-white/50 border-2 rounded-xl text-sm font-bold text-gray-900 focus:outline-none focus:bg-white transition-all shadow-sm ${editError ?'border-red-500 focus:border-red-600':'border-white/80 focus:border-[#C62828]'}`}
            />
            {editError && <div className="text-xs text-red-500 mt-2 font-bold">{editError}</div>}
            <div className="text-[11px] font-bold text-gray-400 mt-2 uppercase tracking-wide">Nama ini akan ditampilkan di seluruh dashboard.</div>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-white/60">
            <button onClick={() => setPanel(null)} className="flex-1 sm:flex-none w-full sm:w-auto px-8 py-4 rounded-xl border-2 border-white/80 bg-white/60 text-gray-600 font-black text-xs uppercase tracking-widest hover:bg-white transition-all active:scale-95 shadow-sm text-center">Batal</button>
            <button onClick={submitEdit} disabled={editLoading} className="flex-1 sm:flex-none w-full sm:w-auto px-10 py-4 rounded-xl border border-gray-900 bg-gradient-to-r from-gray-900 to-black text-white font-black text-xs uppercase tracking-widest hover:shadow-[0_8px_20px_rgba(0,0,0,0.2)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 transition-all active:scale-95 shadow-[0_4px_14px_rgba(0,0,0,0.15)]">
              {editLoading ? <div className="w-5 h-5 border-[3px] border-white/30 border-t-white rounded-full animate-spin"/> :'💾'}
              <span>{editLoading ?'Menyimpan...':'Simpan Perubahan'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Panel: Change Password ────────────────────────────────────────────────
  if (panel ==='password') {
    return (
      <div className="space-y-6 pb-10 w-full overflow-x-hidden">
        <style>{`@keyframes slideIn{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}`}</style>
        <div className="flex items-center gap-4 mb-6">
          <BackBtn />
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 uppercase tracking-widest m-0">Ganti Password</h2>
        </div>
        <div className={cardClass}>

          <div className="space-y-5 w-full max-w-2xl">
            <PasswordField label="Password Saat Ini"value={pwCurrent} onChange={(v) => { setPwCurrent(v); setPwErrors(e => ({ ...e, current:''})); }} error={pwErrors.current} placeholder="Masukkan password lama Anda"/>

            <div className="border-t border-white/60 pt-5 mt-2">
              <PasswordField label="Password Baru"value={pwNew} onChange={(v) => { setPwNew(v); setPwErrors(e => ({ ...e, new:''})); }} error={pwErrors.new} placeholder="Minimal 6 karakter"/>
              {pwNew && <StrengthBar strength={strength} />}
              <PasswordField label="Konfirmasi Password Baru"value={pwConfirm} onChange={(v) => { setPwConfirm(v); setPwErrors(e => ({ ...e, confirm:''})); }} error={pwErrors.confirm} placeholder="Ulangi password baru"/>
            </div>
          </div>

          <div className="flex items-start gap-4 p-5 bg-blue-50/50 backdrop-blur-sm border border-blue-100 rounded-2xl mb-8 mt-6 shadow-inner w-full max-w-2xl">
            <div className="text-xl shrink-0 mt-0.5">ℹ️</div>
            <div className="text-xs font-bold text-blue-800/80 uppercase tracking-wide leading-relaxed">Gunakan kombinasi huruf & angka, minimal 6 karakter untuk memastikan keamanan akun Anda.</div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-white/60">
            <button onClick={() => setPanel(null)} className="flex-1 sm:flex-none w-full sm:w-auto px-8 py-4 rounded-xl border-2 border-white/80 bg-white/60 text-gray-600 font-black text-xs uppercase tracking-widest hover:bg-white transition-all active:scale-95 shadow-sm text-center">Batal</button>
            <button onClick={submitPassword} disabled={pwLoading} className="flex-1 sm:flex-none w-full sm:w-auto px-10 py-4 rounded-xl border border-red-500 bg-gradient-to-r from-[#C62828] to-red-600 hover:to-red-700 text-white font-black text-xs uppercase tracking-widest hover:shadow-[0_8px_20px_rgba(198,40,40,0.3)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 transition-all active:scale-95 shadow-[0_4px_14px_rgba(198,40,40,0.3)]">
              {pwLoading ? <div className="w-5 h-5 border-[3px] border-white/30 border-t-white rounded-full animate-spin"/> :'🔒'}
              <span>{pwLoading ?'Memperbarui...':'Simpan Password'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Main Profile View ─────────────────────────────────────────────────────
  return (
    <div className="space-y-6 pb-10 w-full overflow-x-hidden">
      <style>{`@keyframes slideIn{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}`}</style>

      {/* Header card */}
      <div className={`${cardClass} overflow-hidden relative !p-0 border-white shadow-[0_8px_32px_rgba(0,0,0,0.12)]`}>
        <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-black z-0"></div>
        {/* Subtle decorative overlay */}
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay pointer-events-none z-0"></div>

        <div className="relative z-10 p-8 lg:p-10 flex flex-col md:flex-row items-center md:items-start gap-8 md:gap-10">
          <Avatar name={displayName} size={100} />
          <div className="flex-1 w-full min-w-0 flex flex-col items-center md:items-start justify-center h-full text-center md:text-left">
            <div className="mb-3"><RoleBadge role={user?.role ||'admin'} /></div>
            <h1 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight mb-3 w-full truncate drop-shadow-md">{displayName}</h1>
            <div className="text-xs sm:text-sm font-bold text-white/70 tracking-wider flex items-center justify-center md:justify-start gap-2 w-full truncate">
              <span className="text-base flex-shrink-0">✉</span> <span className="truncate">{user?.email}</span>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 mt-6 md:mt-0 w-full md:w-auto self-center">
            <button onClick={() => { setEditName(user?.display_name ||''); setEditError(''); setPanel('edit'); }} className="flex-1 sm:flex-none px-6 py-4 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-white font-black text-xs uppercase tracking-widest transition-all backdrop-blur-md flex items-center justify-center gap-2 active:scale-95">
              ✏️ Edit Profile
            </button>
            <button onClick={() => { setPwCurrent(''); setPwNew(''); setPwConfirm(''); setPwErrors({}); setPanel('password'); }} className="flex-1 sm:flex-none px-6 py-4 bg-gradient-to-r from-[#C62828] to-red-600 hover:to-red-700 rounded-xl text-white font-black text-xs uppercase tracking-widest transition-all shadow-[0_4px_14px_rgba(198,40,40,0.3)] flex items-center justify-center gap-2 active:scale-95 border border-red-500">
              🔒 Ganti Password
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6 flex flex-col h-full">
          {/* Info card */}
          <div className={`${cardClass} flex-1`}>
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-6 pb-4 border-b border-white/60 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm shadow-sm border border-blue-200">ℹ️</span> Informasi Akun
            </h3>
            <div className="flex-1 space-y-2">
              <InfoRow icon="👤"label="Display Name"value={displayName} />
              <InfoRow icon="✉️"label="Email"value={user?.email} />
              <InfoRow icon="🛡️"label="Role"value={(user?.role ||'admin').toUpperCase()} />
              <InfoRow icon="📅"label="Bergabung Sejak"value={formatDate(user?.created_at)} />
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-6 flex flex-col h-full">
          {/* Quick Actions */}
          <div className={`${cardClass} !p-6 flex flex-col`}>
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-6 pb-4 border-b border-white/60 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm shadow-sm border border-indigo-200">🚀</span> Aksi Cepat
            </h3>
            <div className="flex flex-col gap-3">
              <button onClick={() => setActiveTab && setActiveTab('products')} className="w-full flex items-center gap-3 px-4 py-3 bg-white/60 hover:bg-white text-gray-700 hover:text-indigo-600 rounded-xl text-xs font-black uppercase tracking-widest border border-gray-100/80 shadow-sm hover:shadow-md transition-all group">
                <span className="w-8 h-8 rounded-lg bg-gray-100 group-hover:bg-indigo-50 flex items-center justify-center text-lg transition-colors">📦</span> Kelola Produk
              </button>
              <button onClick={() => setActiveTab && setActiveTab('orders')} className="w-full flex items-center gap-3 px-4 py-3 bg-white/60 hover:bg-white text-gray-700 hover:text-pink-600 rounded-xl text-xs font-black uppercase tracking-widest border border-gray-100/80 shadow-sm hover:shadow-md transition-all group">
                <span className="w-8 h-8 rounded-lg bg-gray-100 group-hover:bg-pink-50 flex items-center justify-center text-lg transition-colors">🛍️</span> Lihat Pesanan
              </button>
            </div>
          </div>

          {/* Security tip */}
          <div className={`${cardClass} !mb-0 !bg-gradient-to-br !from-amber-50/80 !to-orange-50/80 !border-amber-200/60 flex flex-col items-center text-center justify-center p-8 flex-1`}>
            <div className="w-16 h-16 rounded-full bg-amber-100/80 border border-amber-200 flex items-center justify-center mb-6 shadow-inner text-3xl">💡</div>
            <h3 className="text-sm font-black text-amber-900 uppercase tracking-widest mb-3">Tips Keamanan</h3>
            <p className="text-xs font-bold text-amber-800/80 leading-relaxed uppercase tracking-wide">
              Gunakan password yang kuat dan unik. Jangan berbagi kredensial akun admin dengan siapapun.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;