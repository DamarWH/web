// src/pages/Admin/AdminDashboard.jsx
import React, { useState } from'react';
import { useNavigate } from'react-router-dom';
import Sidebar from'../../components/Admin/Sidebar';
import DashboardOverview from'./DashboardOverview';
import ProductsManagement from'./ProductsManagement';
import OrdersManagement from'./OrdersManagement';
import AdminManagement from'./AdminManagement';
import AdminProfile from'./Profile';
const AdminDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);
  const [activeTab, setActiveTab] = useState('overview');
  const navigate = useNavigate();

  const handleUnauthorized = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user_id');
    localStorage.removeItem('user_email');
    localStorage.removeItem('user_name');
    navigate('/Home');
  };

  const renderContent = () => {
    switch (activeTab) {
      case'overview':
        return <DashboardOverview setActiveTab={setActiveTab} />;
      case'products':
        return <ProductsManagement />;
      case'orders':
        return <OrdersManagement />;
      case'admins':
        return <AdminManagement />;
      case'profile':
        return <AdminProfile onUnauthorized={handleUnauthorized} setActiveTab={setActiveTab} />;

      default:
        return <DashboardOverview setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="flex h-screen admin-light relative overflow-hidden font-sans">
      {/* AMBIENT SOFT BRAND GLOWS */}
      <div className="print:hidden absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-[#C62828]/5 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="print:hidden absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-[#D4AF37]/5 rounded-full blur-[100px] pointer-events-none"></div>

      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* MOBILE BACKDROP */}
      {sidebarOpen && (
        <div 
          className="print:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* MOBILE FLOATING MENU BUTTON */}
      {!sidebarOpen && (
        <button 
           onClick={() => setSidebarOpen(true)}
           className="print:hidden md:hidden fixed bottom-6 right-6 z-50 w-14 h-14 bg-[#C62828] text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16M4 18h16"></path></svg>
        </button>
      )}

      <main className={`flex-1 overflow-y-auto relative z-10 transition-all duration-500 ease-in-out print:ml-0 ${sidebarOpen ? 'ml-0 md:ml-72' : 'ml-0 md:ml-24'}`}>
        <div className="max-w-7xl mx-auto p-3 sm:p-6 md:p-8 lg:p-12 print:p-0 print:max-w-none">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;