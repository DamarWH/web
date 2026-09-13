import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import logo from '../assets/batiksekarniti.png';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (location.state?.message) {
      setSuccess(location.state.message);
      window.history.replaceState({}, document.title);
    }

    const verified = searchParams.get('verified');
    if (verified === 'success') {
      setSuccess('Email berhasil diverifikasi! Silakan login.');
    } else if (verified === 'already') {
      setSuccess('Email sudah diverifikasi sebelumnya. Silakan login.');
    }
  }, [location.state, searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.email.trim()) {
      setError('Silakan masukkan email Anda');
      return;
    }
    if (!formData.password) {
      setError('Silakan masukkan password Anda');
      return;
    }

    setLoading(true);

    try {
      const response = await api.post('/auth/login', formData);
      localStorage.setItem('token', response.data.accessToken);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      window.dispatchEvent(new Event('loginSuccess'));

      if (response.data.user.role === 'admin' || response.data.user.peran === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Login gagal. Periksa email dan password Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex overflow-hidden font-outfit">
      
      {/* Left Wall: Cinematic Branding (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-[#0A0A0A] items-end p-20 overflow-hidden">
        <motion.img 
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.5 }}
          transition={{ duration: 2, ease: "easeOut" }}
          src="/images/4.JPG" 
          className="absolute inset-0 w-full h-full object-cover grayscale-[20%]"
          alt="Batik Background"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent opacity-80" />
        
        <div className="relative z-10 w-full max-w-md">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="space-y-8"
          >
            <img src={logo} alt="Logo" className="h-16 brightness-0 invert" />
            
            <div className="space-y-4">
              <h2 className="text-5xl font-serif text-white leading-tight tracking-tight">
                A Legacy <br />
                <span className="italic font-light opacity-50 italic">Reimagined.</span>
              </h2>
              <div className="w-12 h-0.5 bg-[#8B1E1E]" />
              <p className="text-sm text-white/40 uppercase tracking-[0.3em] leading-relaxed">
                Eksplorasi mahakarya batik tulis yang dibuat dengan dedikasi tinggi oleh perajin lokal.
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right Wall: Premium Auth Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white overflow-y-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-[440px] py-12"
        >
          {/* Back Nav */}
          <Link to="/" className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400 hover:text-[#8B1E1E] transition-colors mb-16">
            <ArrowLeft size={14} className="stroke-[3px]" /> Back to Gallery
          </Link>

          {/* Heading Section */}
          <div className="mb-16">
            <h1 className="text-[44px] md:text-[56px] font-serif text-[#1A1A1A] leading-[1.1] tracking-tight">
              WELCOME <br />
              <span className="text-[#8B1E1E] italic">BACK.</span>
            </h1>
            <div className="w-12 h-1 bg-[#D4AF37] mt-6" />
          </div>

          {/* Alert Handlers */}
          <AnimatePresence mode="wait">
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: 'auto' }} 
                exit={{ opacity: 0, height: 0 }}
                className="mb-8 p-4 bg-red-50 text-red-700 flex items-center gap-3 border-l-4 border-red-500 rounded-r-md"
              >
                <AlertCircle size={18} />
                <p className="text-[11px] font-bold uppercase tracking-wider">{error}</p>
              </motion.div>
            )}
            {success && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: 'auto' }} 
                exit={{ opacity: 0, height: 0 }}
                className="mb-8 p-4 bg-green-50 text-green-700 flex items-center gap-3 border-l-4 border-green-500 rounded-r-md"
              >
                <CheckCircle size={18} />
                <p className="text-[11px] font-bold uppercase tracking-wider">{success}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-12">
            
            {/* Email Field */}
            <div className="space-y-4 group">
              <label className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400 group-focus-within:text-[#1A1A1A] transition-colors">
                Identitas Email
              </label>
              <div className="flex items-center gap-4 border-b border-gray-100 group-focus-within:border-[#1A1A1A] transition-all pb-2">
                <Mail size={18} className="text-gray-300 group-focus-within:text-[#1A1A1A] transition-colors" />
                <input 
                  type="email" 
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full bg-transparent focus:outline-none text-sm font-medium placeholder:text-gray-300 placeholder:italic"
                  placeholder="your@email.com"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-4 group">
              <div className="flex justify-between items-end">
                <label className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400 group-focus-within:text-[#1A1A1A] transition-colors">
                  Kata Sandi
                </label>
                <button type="button" className="text-[9px] font-black uppercase tracking-widest text-[#8B1E1E] hover:opacity-70">
                  Forgot?
                </button>
              </div>
              <div className="flex items-center gap-4 border-b border-gray-100 group-focus-within:border-[#1A1A1A] transition-all pb-2">
                <Lock size={18} className="text-gray-300 group-focus-within:text-[#1A1A1A] transition-colors" />
                <input 
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="w-full bg-transparent focus:outline-none text-sm font-medium placeholder:text-gray-300"
                  placeholder="••••••••"
                  required
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-gray-300 hover:text-[#1A1A1A]">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button 
              type="submit"
              disabled={loading}
              className="w-full py-6 bg-[#1A1A1A] hover:bg-[#8B1E1E] text-white text-[11px] font-bold uppercase tracking-[0.5em] transition-all duration-500 rounded-sm shadow-xl flex items-center justify-center gap-4 group disabled:opacity-50"
            >
              <span className="group-hover:translate-x-1 transition-transform">
                {loading ? 'Processing...' : 'Sign In Now'}
              </span>
              {!loading && <div className="w-4 h-px bg-white/40 group-hover:w-8 transition-all" />}
            </button>
          </form>

          {/* Bottom Nav */}
          <div className="mt-24 pt-10 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-center gap-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400">
              New to the Legacy?
            </p>
            <Link 
              to="/register" 
              className="text-[10px] font-black uppercase tracking-[0.3em] text-[#1A1A1A] border-b-2 border-[#1A1A1A] pb-0.5 hover:text-[#8B1E1E] hover:border-[#8B1E1E] transition-all"
            >
              Create Account
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

