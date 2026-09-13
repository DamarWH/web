import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Eye, EyeOff, AlertCircle, CheckCircle, ArrowLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import logo from '../assets/batiksekarniti.png';

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    display_name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.password !== formData.confirmPassword) {
      setError('Konfirmasi password tidak cocok');
      return;
    }

    setLoading(true);

    try {
      await api.post('/auth/register', {
        email: formData.email,
        password: formData.password,
        display_name: formData.display_name
      });
      
      setSuccess('Registrasi berhasil! Mengalihkan ke halaman login...');
      setTimeout(() => navigate('/login', { state: { message: 'Registrasi berhasil! Silakan login.' } }), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Registrasi gagal. Silakan coba lagi.');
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
                Join the <br />
                <span className="italic font-light opacity-50 italic">Legacy.</span>
              </h2>
              <div className="w-12 h-0.5 bg-[#8B1E1E]" />
              <p className="text-sm text-white/40 uppercase tracking-[0.3em] leading-relaxed">
                Menjadi bagian dari pelestari budaya dengan koleksi mahakarya batik tulis autentik.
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
          className="w-full max-w-[480px] py-12"
        >
          {/* Back Nav */}
          <Link to="/" className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400 hover:text-[#8B1E1E] transition-colors mb-12">
            <ArrowLeft size={14} className="stroke-[3px]" /> Back to Gallery
          </Link>

          {/* Heading Section */}
          <div className="mb-12">
            <h1 className="text-[44px] md:text-[56px] font-serif text-[#1A1A1A] leading-[1.1] tracking-tight">
              CREATE <br />
              <span className="text-[#8B1E1E] italic">ACCOUNT.</span>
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
                <AlertCircle size={18} className="flex-shrink-0" />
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
                <CheckCircle size={18} className="flex-shrink-0" />
                <p className="text-[11px] font-bold uppercase tracking-wider">{success}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Register Form */}
          <form onSubmit={handleSubmit} className="space-y-10">
            
            {/* Name Field */}
            <div className="space-y-3 group">
              <label className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400 group-focus-within:text-[#1A1A1A] transition-colors">
                Nama Lengkap Identitas
              </label>
              <div className="flex items-center gap-4 border-b border-gray-100 group-focus-within:border-[#1A1A1A] transition-all pb-2">
                <User size={18} className="text-gray-300 group-focus-within:text-[#1A1A1A] transition-colors" />
                <input 
                  type="text" 
                  required
                  value={formData.display_name}
                  onChange={(e) => setFormData({...formData, display_name: e.target.value})}
                  className="w-full bg-transparent focus:outline-none text-sm font-medium placeholder:text-gray-300 placeholder:italic"
                  placeholder="John Doe"
                />
              </div>
            </div>

            {/* Email Field */}
            <div className="space-y-3 group">
              <label className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400 group-focus-within:text-[#1A1A1A] transition-colors">
                Alamat Email Korespondensi
              </label>
              <div className="flex items-center gap-4 border-b border-gray-100 group-focus-within:border-[#1A1A1A] transition-all pb-2">
                <Mail size={18} className="text-gray-300 group-focus-within:text-[#1A1A1A] transition-colors" />
                <input 
                  type="email" 
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full bg-transparent focus:outline-none text-sm font-medium placeholder:text-gray-300 placeholder:italic"
                  placeholder="you@heritage.com"
                />
              </div>
            </div>

            {/* Password Grid */}
            <div className="grid md:grid-cols-2 gap-10">
              <div className="space-y-3 group">
                <label className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400 group-focus-within:text-[#1A1A1A] transition-colors">
                  Kata Sandi
                </label>
                <div className="flex items-center gap-4 border-b border-gray-100 group-focus-within:border-[#1A1A1A] transition-all pb-2">
                  <input 
                    type={showPassword ? "text" : "password"}
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    className="w-full bg-transparent focus:outline-none text-sm font-medium placeholder:text-gray-300"
                    placeholder="••••••••"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-gray-300 hover:text-[#1A1A1A]">
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="space-y-3 group">
                <label className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400 group-focus-within:text-[#1A1A1A] transition-colors">
                  Konfirmasi
                </label>
                <div className="flex items-center gap-4 border-b border-gray-100 group-focus-within:border-[#1A1A1A] transition-all pb-2">
                  <input 
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                    className="w-full bg-transparent focus:outline-none text-sm font-medium placeholder:text-gray-300"
                    placeholder="••••••••"
                  />
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="text-gray-300 hover:text-[#1A1A1A]">
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button 
              type="submit"
              disabled={loading}
              className="w-full py-6 bg-[#1A1A1A] hover:bg-[#8B1E1E] text-white text-[11px] font-bold uppercase tracking-[0.5em] transition-all duration-700 rounded-sm shadow-xl flex items-center justify-center gap-6 group disabled:opacity-50 mt-4"
            >
              <span className="group-hover:translate-x-1 transition-transform">
                {loading ? 'Processing...' : 'Daftar sebagai Member'}
              </span>
              {!loading && <ChevronRight size={16} className="group-hover:translate-x-2 transition-transform opacity-50 group-hover:opacity-100" />}
            </button>
          </form>

          {/* Bottom Nav */}
          <div className="mt-20 pt-10 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-center gap-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-gray-400">
              Sudah memiliki akun?
            </p>
            <Link 
              to="/login" 
              className="text-[10px] font-black uppercase tracking-[0.3em] text-[#1A1A1A] border-b-2 border-[#1A1A1A] pb-0.5 hover:text-[#8B1E1E] hover:border-[#8B1E1E] transition-all"
            >
              Masuk Sekarang
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
