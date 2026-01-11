import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../../assets/batiksekarniti.png';
import {
  TrendingUp,
  Package,
  ShoppingBag,
  Users,
  FileText,
  X,
  Menu,
  LogOut
} from 'lucide-react';

const Sidebar = ({ sidebarOpen, setSidebarOpen, activeTab, setActiveTab }) => {
  const navigate = useNavigate();

  const menuItems = [
    { id: 'overview', icon: TrendingUp, label: 'Dashboard' },
    { id: 'products', icon: Package, label: 'Produk' },
    { id: 'orders', icon: ShoppingBag, label: 'Pesanan' },
    { id: 'admins', icon: Users, label: 'Admin' },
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
      className={`${
        sidebarOpen ? 'w-72' : 'w-20'
      } bg-gradient-to-b from-gray-900 to-gray-800 text-white transition-all duration-300 shadow-2xl min-h-screen flex flex-col`}
    >
      {/* TOP */}
      <div className="p-6 flex-1">
        {/* HEADER */}
        <div className="flex items-center justify-between mb-8">
          {sidebarOpen && (
            <Link to="/" className="flex items-center gap-3">
              <img
                src={logo}
                alt="Batik Sekarniti"
                className="h-10 w-auto object-contain"
              />
              <span className="font-bold text-lg tracking-wide">
                Admin
              </span>
            </Link>
          )}

          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* MENU UTAMA (TAB) */}
        <nav className="space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === item.id
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg scale-105'
                  : 'hover:bg-gray-700'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {sidebarOpen && (
                <span className="font-medium">{item.label}</span>
              )}
            </button>
          ))}

        </nav>
      </div>

      {/* LOGOUT */}
      <div className="p-6 border-t border-gray-700">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-600 hover:text-white transition-all"
        >
          <LogOut className="w-5 h-5" />
          {sidebarOpen && <span className="font-medium">Keluar</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;