import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { ShoppingCart, Menu, X, User, LogOut, ChevronDown, UserCircle, Package, Shield } from 'lucide-react';
import { jwtDecode } from 'jwt-decode';
import logo from "../assets/batiksekarniti.png";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userRole, setUserRole] = useState('user');
  const [showDropdown, setShowDropdown] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [sectionsInView, setSectionsInView] = useState({ hero: false, sejarah: false, filosofi: false, produk: false });
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const isHomePage = location.pathname === '/';
  const transparentPaths = ['/', '/sejarah', '/filosofi', '/shop'];
  const isTransparentPath = transparentPaths.includes(location.pathname);
  
  const isHomeActive = isHomePage && (scrollY < 120 || sectionsInView.hero);
  const isSejarahActive = location.pathname === '/sejarah' || (isHomePage && sectionsInView.sejarah);
  const isFilosofiActive = location.pathname === '/filosofi' || (isHomePage && sectionsInView.filosofi);
  const isShopActive = location.pathname === '/shop' || (isHomePage && sectionsInView.produk);

  useEffect(() => {
    loadUserData();

    // Listen untuk custom event saat login berhasil
    const handleLoginSuccess = () => {
      console.log('🔄 Login success event detected, reloading user data...');
      loadUserData();
    };

    window.addEventListener('loginSuccess', handleLoginSuccess);
    return () => window.removeEventListener('loginSuccess', handleLoginSuccess);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Scroll: hanya untuk posisi (navbar tetap tampil, tidak hilang)
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          setScrollY(window.scrollY);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Detect when Home sections (hero, sejarah, filosofi, produk) are in view for nav active states
  useEffect(() => {
    if (location.pathname !== '/') return;
    const ids = ['hero', 'sejarah', 'filosofi', 'produk'];
    const elements = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (elements.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        setSectionsInView((prev) => {
          const next = { ...prev };
          entries.forEach((entry) => {
            const id = entry.target.id;
            if (ids.includes(id)) next[id] = entry.isIntersecting;
          });
          return next;
        });
      },
      { threshold: 0.15, rootMargin: '-10% 0px -55% 0px' }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [location.pathname]);

  const loadUserData = () => {
    try {
      const token = localStorage.getItem('token');

      if (!token) {
        // console.log('❌ No token found');
        setIsLoggedIn(false);
        setUserName('');
        setUserEmail('');
        setUserRole('');
        return;
      }

      // Decode token untuk mendapatkan user info (Source of Truth)
      const decoded = jwtDecode(token);
      console.log('🔑 Decoded token:', decoded);

      // Validasi JWT expiration (exp)
      const currentTime = Math.floor(Date.now() / 1000);
      if (decoded.exp && decoded.exp < currentTime) {
        console.warn('⚠️ Token expired');

        // Bersihkan localStorage jika token kadaluarsa
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('user_id');
        localStorage.removeItem('user_name');
        localStorage.removeItem('user_email');
        localStorage.removeItem('display_name');
        localStorage.removeItem('role');

        setIsLoggedIn(false);
        setUserName('');
        setUserEmail('');
        setUserRole('');
        return;
      }

      setIsLoggedIn(true);

      // 1. Coba ambil nama & email dari localStorage untuk fallback UI (non-role data)
      const storedName = localStorage.getItem('user_name') || localStorage.getItem('display_name');
      const storedEmail = localStorage.getItem('user_email');

      let userData = null;
      const userDataStr = localStorage.getItem('user');
      if (userDataStr) {
        try {
          userData = JSON.parse(userDataStr);
        } catch (e) {
          console.error('⚠️ Failed to parse user data:', e);
        }
      }

      // 2. Tentukan nama & email
      const name = storedName ||
        (userData?.nama) ||
        (userData?.name) ||
        (userData?.display_name) ||
        (userData?.username) ||
        decoded.nama ||
        decoded.name ||
        decoded.display_name ||
        decoded.username ||
        decoded.sub || 'User';

      const email = storedEmail ||
        (userData?.email) ||
        decoded.email || '';

      // 3. Tentukan ROLE SECARA KETAT HANYA DARI TOKEN atau OBJECT USER YANG VALID
      let role = 'user'; // Fallback aman
      if (decoded.role) {
        role = decoded.role;
      } else if (decoded.user_role) {
        role = decoded.user_role;
      } else if (userData && userData.role) {
        role = userData.role;
      }

      // Pastikan tidak pernah default ke admin
      if (role !== 'admin' && role !== 'user') {
        role = 'user';
      }

      console.log('✅ Final user data:', { name, email, role });

      setUserName(name);
      setUserEmail(email);
      setUserRole(role);

    } catch (err) {
      console.error('❌ Failed to decode token or process user data:', err);
      // Jika error (misalnya token invalid), hapus semua
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('user_id');
      localStorage.removeItem('user_name');
      localStorage.removeItem('user_email');
      localStorage.removeItem('display_name');
      localStorage.removeItem('role');

      setIsLoggedIn(false);
      setUserName('');
      setUserEmail('');
      setUserRole('');
    }
  };

  const handleLogout = () => {
    // Clear semua localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('user_id');
    localStorage.removeItem('user_name');
    localStorage.removeItem('user_email');
    localStorage.removeItem('display_name');
    localStorage.removeItem('role');

    setIsLoggedIn(false);
    setUserName('');
    setUserEmail('');
    setUserRole('user');
    setShowDropdown(false);
    navigate('/');
  };

  const handleProfileClick = () => {
    setShowDropdown(false);
    navigate('/profile');
  };

  const handleTransactionsClick = () => {
    setShowDropdown(false);
    navigate('/transactions');
  };

  const handleAdminDashboardClick = () => {
    setShowDropdown(false);
    navigate('/admin/dashboard');
  };

  const getDisplayName = () => {
    if (!userName || userName === 'User') return 'User';
    // Gunakan split(' ') untuk mengambil kata pertama
    const firstName = userName.split(' ')[0];
    return firstName.length > 12 ? firstName.substring(0, 12) + '...' : firstName;
  };

  const atTop = scrollY < 60;
  const anySectionActive = isHomeActive || isSejarahActive || isFilosofiActive || isShopActive;
  const isCompact = !atTop && !anySectionActive;
  const navHeight = isCompact ? 'h-14 md:h-16' : 'h-16 md:h-20 lg:h-24';
  const logoSize = isCompact ? 'h-7 md:h-8 lg:h-9' : 'h-8 md:h-10 lg:h-12';

  return (
    <>
      <style>{`@keyframes navMobileItemIn {
        from { opacity: 0; transform: translateY(-6px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .animate-nav-mobile-in { animation: navMobileItemIn 0.35s ease-out both; }`}</style>
      <nav
        className={`print:hidden fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-in-out ${isTransparentPath && atTop 
          ? 'bg-transparent' 
          : 'bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-sm'}`}
      >
        <div className={`max-w-7xl mx-auto px-3 sm:px-4 md:px-6 ${navHeight} flex items-center justify-between transition-all duration-300 ease-out`}>

          <Link to="/" className="flex items-center shrink-0">
            <img
              src={logo}
              alt="Batik Sekarniti Logo" 
              className={`${logoSize} w-auto object-contain transition-all duration-300 ${isTransparentPath && atTop ? '' : ''}`}
            />
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {/* Home – animated underline + hover scale */}
            <NavLink
              to="/" className="group relative inline-flex items-center py-2.5 px-3 rounded-md transition-all duration-300 ease-out hover:scale-[1.02] active:scale-[0.99]">
              <span
                className={`relative text-[10px] font-black tracking-[0.4em] uppercase transition-colors duration-300 ${isTransparentPath && atTop ? 'text-white' : (isHomeActive ? 'text-[#C62828]' : 'text-gray-500 group-hover:text-[#1C1C1C]')}`}
              >
                Beranda
              </span>
              <span
                className={`absolute bottom-1 left-3 right-3 h-px bg-[#C62828] transition-transform duration-300 ease-out origin-left ${isHomeActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}
                aria-hidden
              />
              <span className="absolute inset-0 rounded-md bg-transparent group-hover:bg-[#C62828]/5 transition-colors duration-300 pointer-events-none" />
            </NavLink>

            {/* Sejarah – satu link seperti Home */}
            <NavLink
              to="/sejarah" className="group relative inline-flex items-center py-2.5 px-3 rounded-md transition-all duration-300 ease-out hover:scale-[1.02] active:scale-[0.99]">
              <span
                className={`relative text-[10px] font-black tracking-[0.4em] uppercase transition-colors duration-300 ${isTransparentPath && atTop ? 'text-white' : (isSejarahActive ? 'text-[#C62828]' : 'text-gray-500 group-hover:text-[#1C1C1C]')}`}
              >
                Sejarah
              </span>
              <span
                className={`absolute bottom-1 left-3 right-3 h-px bg-[#C62828] transition-transform duration-300 ease-out origin-left ${isSejarahActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}
                aria-hidden
              />
              <span className="absolute inset-0 rounded-md bg-transparent group-hover:bg-[#C62828]/5 transition-colors duration-300 pointer-events-none" />
            </NavLink>

            {/* Filosofi & Visi – sama seperti Home */}
            <NavLink
              to="/filosofi" className="group relative inline-flex items-center py-2.5 px-3 rounded-md transition-all duration-300 ease-out hover:scale-[1.02] active:scale-[0.99]">
              <span
                className={`relative text-[10px] font-black tracking-[0.4em] uppercase transition-colors duration-300 ${isTransparentPath && atTop ? 'text-white' : (isFilosofiActive ? 'text-[#C62828]' : 'text-gray-500 group-hover:text-[#1C1C1C]')}`}
              >
                Filosofi
              </span>
              <span
                className={`absolute bottom-1 left-3 right-3 h-px bg-[#C62828] transition-transform duration-300 ease-out origin-left ${isFilosofiActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}
                aria-hidden
              />
              <span className="absolute inset-0 rounded-md bg-transparent group-hover:bg-[#C62828]/5 transition-colors duration-300 pointer-events-none" />
            </NavLink>

            {/* Shop */}
            <NavLink
              to="/shop" className="group relative inline-flex items-center py-2.5 px-3 rounded-md transition-all duration-300 ease-out hover:scale-[1.02] active:scale-[0.99]">
              <span
                className={`relative text-[10px] font-black tracking-[0.4em] uppercase transition-colors duration-300 ${isTransparentPath && atTop ? 'text-white' : (isShopActive ? 'text-[#C62828]' : 'text-gray-500 group-hover:text-[#1C1C1C]')}`}
              >
                Toko
              </span>
              <span
                className={`absolute bottom-1 left-3 right-3 h-px bg-[#C62828] transition-transform duration-300 ease-out origin-left ${isShopActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}
                aria-hidden
              />
              <span className="absolute inset-0 rounded-md bg-transparent group-hover:bg-[#C62828]/5 transition-colors duration-300 pointer-events-none" />
            </NavLink>
          </div>

          <div className="hidden md:flex items-center gap-2">
            {isLoggedIn ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold uppercase tracking-widest rounded-lg transition-all duration-300 ease-out hover:scale-[1.02] active:scale-[0.99] ${isTransparentPath && atTop ? 'text-white hover:bg-white/10' : 'text-gray-700 hover:text-[#1C1C1C] hover:bg-gray-50'}`}>
                  <UserCircle className="w-5 h-5" />
                  <span className="text-[10px] font-black tracking-[0.4em] uppercase">{getDisplayName()}</span>
                  {userRole === 'admin' && (
                    <Shield className="w-4 h-4 text-gray-400" />
                  )}
                  <ChevronDown className={`w-4 h-4 transition-transform duration-300 ease-out ${showDropdown ? 'rotate-180' : ''}`} />
                </button>

                <div
                  className={`absolute right-0 mt-1.5 w-56 rounded-xl border py-2 z-50 transition-all duration-300 ease-out ${showDropdown ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-1 pointer-events-none'} bg-white border-gray-100 shadow-xl`}
                >
                  <div className="px-4 py-3 border-b border-gray-100">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[#1C1C1C] truncate">{userName || 'User'}</p>
                        <p className="text-xs text-gray-500 truncate">{userEmail || 'No email'}</p>
                      </div>
                      {userRole === 'admin' && (
                        <span className="ml-2 px-2 py-0.5 text-xs font-semibold text-[#1C1C1C] bg-gray-100 border border-gray-200 rounded">
                          Admin
                        </span>
                      )}
                    </div>
                  </div>

                  {userRole === 'admin' && (
                    <>
                      <button
                        onClick={handleAdminDashboardClick}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-white bg-[#C62828] hover:bg-[#B71C1C] transition">
                        <Shield className="w-4 h-4 text-white" />
                        <span className="font-semibold text-white">Admin Dashboard</span>
                      </button>
                      <div className="border-b border-gray-100 my-1"></div>
                    </>
                  )}

                  <button
                    onClick={handleProfileClick}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition">
                    <User className="w-4 h-4" />
                    <span>Profil Saya</span>
                  </button>

                  <div className="border-t border-gray-100 mt-1 pt-1">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-500 hover:text-[#1C1C1C] hover:bg-gray-50 transition-colors duration-200">
                      <LogOut className="w-4 h-4" />
                      <span>Keluar</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 md:gap-2 px-4 md:px-6 py-2 md:py-2.5 bg-[#C62828] text-white text-xs md:text-sm font-semibold rounded-lg hover:bg-[#B71C1C] transition shadow-sm hover:shadow-md"
              >
                <User className="w-4 h-4" />
                <span className="text-[10px] font-black tracking-[0.4em] uppercase">Masuk</span>
              </Link>
            )}
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-lg text-gray-600 hover:text-[#1C1C1C] hover:bg-[#C62828]/5 transition-all duration-300 ease-out"
            aria-expanded={isOpen}
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
          >
            {isOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
          </button>
        </div>

        {isOpen && (
          <div
            className="md:hidden border-t bg-white/90" style={{
              backdropFilter: 'blur(16px)',
            }}
          >
            <div className="px-4 sm:px-6 py-3 sm:py-4 space-y-0 max-h-[85vh] overflow-y-auto">
              {isLoggedIn && (
                <div className="animate-nav-mobile-in pb-3 mb-3 border-b border-gray-200" style={{ animationDelay: '0ms' }}>
                  <div className="flex items-center gap-3">
                    <UserCircle className="w-8 h-8 text-gray-600" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-gray-900 truncate">{userName || 'User'}</p>
                        {userRole === 'admin' && (
                          <span className="px-2 py-0.5 text-xs font-semibold text-red-700 bg-red-100 rounded">
                            Admin
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 truncate">{userEmail || 'No email'}</p>
                    </div>
                  </div>
                </div>
              )}

              {isLoggedIn && userRole === 'admin' && (
                <>
                  <NavLink
                    to="/admin/dashboard" onClick={() => setIsOpen(false)}
                    className="animate-nav-mobile-in flex items-center gap-2 py-2.5 px-3 bg-batik-primary text-white rounded-lg font-semibold block" style={{ animationDelay: '30ms' }}
                  >
                    <Shield className="w-4 h-4" />
                    Admin Dashboard
                  </NavLink>
                  <div className="border-b border-gray-200 my-2" />
                </>
              )}

              <NavLink
                to="/" onClick={() => setIsOpen(false)}
                className={`animate-nav-mobile-in block py-2.5 px-3 -mx-3 rounded-lg transition-colors duration-200 ${isHomeActive ? 'bg-red-50 text-batik-primary font-semibold' : 'text-gray-700 hover:bg-red-50/60 hover:text-batik-primary'}`}
                style={{ animationDelay: `${(isLoggedIn && userRole === 'admin' ? 60 : 0) + 40}ms` }}
              >
                Beranda
              </NavLink>

              <NavLink
                to="/sejarah" onClick={() => setIsOpen(false)}
                className={`animate-nav-mobile-in block py-2.5 px-3 -mx-3 rounded-lg transition-colors duration-200 ${isSejarahActive ? 'bg-red-50 text-batik-primary font-semibold' : 'text-gray-700 hover:bg-red-50/60 hover:text-batik-primary'}`}
                style={{ animationDelay: '70ms' }}
              >
                Sejarah
              </NavLink>

              <NavLink
                to="/filosofi" onClick={() => setIsOpen(false)}
                className={`animate-nav-mobile-in block py-2.5 px-3 -mx-3 rounded-lg transition-colors duration-200 ${isFilosofiActive ? 'bg-red-50 text-batik-primary font-semibold' : 'text-gray-700 hover:bg-red-50/60 hover:text-batik-primary'}`}
                style={{ animationDelay: '100ms' }}
              >
                Filosofi & Visi
              </NavLink>
              <NavLink
                to="/shop" onClick={() => setIsOpen(false)}
                className={`animate-nav-mobile-in block py-2.5 px-3 -mx-3 rounded-lg transition-colors duration-200 ${isShopActive ? 'bg-red-50 text-batik-primary font-semibold' : 'text-gray-700 hover:bg-red-50/60 hover:text-batik-primary'}`}
                style={{ animationDelay: '160ms' }}
              >
                Toko
              </NavLink>

              {isLoggedIn ? (
                <>
                  <NavLink
                    to="/profile" onClick={() => setIsOpen(false)}
                    className="animate-nav-mobile-in block py-2.5 px-3 -mx-3 rounded-lg text-gray-700 hover:bg-red-50/60 hover:text-batik-primary transition-colors duration-200" style={{ animationDelay: '190ms' }}
                  >
                    Profil Saya
                  </NavLink>
                  <button
                    onClick={() => { handleLogout(); setIsOpen(false); }}
                    className="animate-nav-mobile-in block w-full text-left py-2.5 px-3 -mx-3 rounded-lg text-batik-primary-light hover:bg-red-50 hover:text-batik-primary transition-colors duration-200" style={{ animationDelay: '220ms' }}
                  >
                    Keluar
                  </button>
                </>
              ) : (
                <NavLink
                  to="/login" onClick={() => setIsOpen(false)}
                  className="animate-nav-mobile-in block py-2.5 px-3 -mx-3 rounded-lg text-batik-primary font-semibold hover:bg-red-50 transition-colors duration-200" style={{ animationDelay: '190ms' }}
                >
                  Masuk
                </NavLink>
              )}
            </div>
          </div>
        )}
      </nav>
    </>
  );
}