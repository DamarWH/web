// src/pages/Admin/AdminDashboard.jsx
import React, { useState } from 'react';
import Sidebar from '../../components/Admin/Sidebar';
import DashboardOverview from './DashboardOverview';
import ProductsManagement from './ProductsManagement';  // ✅ Tambah 's'
import OrdersManagement from './OrdersManagement';      // ✅ Tambah 's'
import AdminManagement from './AdminManagement';

const AdminDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return <DashboardOverview setActiveTab={setActiveTab} />;
      case 'products':
        return <ProductsManagement />;  // ✅ Gunakan ProductsManagement
      case 'orders':
        return <OrdersManagement />;    // ✅ Gunakan OrdersManagement
      case 'admins':
        return <AdminManagement />;
      default:
        return <DashboardOverview setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar 
        sidebarOpen={sidebarOpen} 
        setSidebarOpen={setSidebarOpen}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />
      
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-6">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;