// src/components/Admin/Sidebar.jsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../../assets/batiksekarniti.png';
import {
  TrendingUp,
  Package,
  ShoppingBag,
  Users,
  UserCircle,
  X,
  Menu,
  LogOut,
} from 'lucide-react';

const Sidebar = ({ sidebarOpen, setSidebarOpen, activeTab, setActiveTab }) => {
  const navigate = useNavigate();

  const menuItems = [
    { id: 'overview', icon: TrendingUp, label: 'Dashboard' },
    { id: 'products', icon: Package, label: 'Produk' },
    { id: 'admins', icon: Users, label: 'Admin' },
    { id: 'profile', icon: UserCircle, label: 'Profile' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user_id');
    localStorage.removeItem('user_email');
    localStorage.removeItem('user_name');
    navigate('/Home');
  };

  return (
    <aside
      className={`print:hidden ${sidebarOpen ? 'translate-x-0 w-72' : '-translate-x-full md:translate-x-0 md:w-24'}
 fixed top-0 left-0 h-screen
 glass-panel
 text-white transition-all duration-500 ease-in-out
 shadow-2xl flex flex-col z-50 premium-gradient-ink`}
    >
      {/* TOP */}
      <div className={`flex-1 flex flex-col py-8 overflow-hidden relative z-10 ${sidebarOpen ? 'px-6' : 'px-4'}`}>
        {/* HEADER */}
        <div className={`flex items-center mb-12 ${sidebarOpen ? 'justify-between' : 'justify-center'}`}>
          {sidebarOpen && (
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 group-hover:border-white/20 transition-all duration-500 premium-shadow">
                <img
                  src={logo}
                  alt="Batik Sekarniti" 
                  className="h-7 w-auto object-contain" 
                  style={{ filter: 'brightness(0) invert(1)' }}
                />
              </div>
              <div className="flex flex-col">
                <span className="font-black text-[10px] tracking-[0.4em] uppercase text-white/40">Portal</span>
                <span className="font-black text-sm tracking-[0.1em] uppercase text-white">
                  SEKARNITI
                </span>
              </div>
            </Link>
          )}
          {!sidebarOpen && (
             <button onClick={() => setSidebarOpen(true)} className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all">
                <Menu className="w-6 h-6 text-[#D4AF37]" />
             </button>
          )}
          {sidebarOpen && (
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-2 hover:bg-white/10 rounded-xl transition-all focus:outline-none border border-transparent hover:border-white/10">
              <X className="w-5 h-5 text-white/40 group-hover:text-white" />
            </button>
          )}
        </div>

        {/* MENU */}
        <nav className="space-y-3 flex-1 relative overflow-y-auto w-full no-scrollbar px-1 mt-4">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                if (window.innerWidth <= 768) setSidebarOpen(false);
              }}
              title={!sidebarOpen ? item.label : undefined}
              className={`w-full flex items-center ${sidebarOpen ? 'justify-start px-6 gap-4' : 'justify-center px-0'} py-4 rounded-2xl transition-all duration-300 relative group overflow-hidden ${activeTab === item.id
                ? 'bg-white/10 text-white shadow-xl translate-x-1'
                : 'text-white/40 hover:bg-white/5 hover:text-white'}`}
            >
              {/* ACTIVE GLOW INDICATOR */}
              {activeTab === item.id && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-8 bg-[#C62828] rounded-r-full shadow-[0_0_15px_rgba(198,40,40,0.6)]" />
              )}
              
              <div className={`flex-shrink-0 ${activeTab === item.id ? 'text-[#D4AF37]' : 'group-hover:text-[#D4AF37] transition-colors duration-500'}`}>
                <item.icon className={sidebarOpen ? 'w-5 h-5' : 'w-6 h-6'} strokeWidth={2} />
              </div>
              {sidebarOpen && (
                <span className={`font-black text-[10px] tracking-[0.3em] uppercase truncate ${activeTab === item.id ? 'text-white' : 'text-white/40 group-hover:text-white'}`}>
                  {item.label}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* LOGOUT */}
      <div className={`border-t border-white/5 py-8 relative z-10 ${sidebarOpen ? 'px-6' : 'px-4 flex justify-center'}`}>
        <button
          onClick={handleLogout}
          title={!sidebarOpen ? "Keluar" : undefined}
          className={`w-full flex items-center ${sidebarOpen ? 'justify-start px-6 gap-4' : 'justify-center px-0'} py-4 rounded-2xl text-[#C62828] bg-red-500/0 hover:bg-red-500/10 transition-all duration-500 group`}
        >
          <LogOut className={`${sidebarOpen ? 'w-5 h-5' : 'w-6 h-6'} group-hover:scale-110 transition-transform`} />
          {sidebarOpen && <span className="font-black text-[10px] tracking-[0.3em] uppercase">Security Exit</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;