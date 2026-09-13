// src/pages/Admin/DashboardOverview.jsx
import React, { useState, useEffect } from 'react';
import {
  Package, ShoppingCart, Clock, TrendingUp,
  DollarSign, CheckCircle, XCircle, Truck,
  Calendar, ArrowUp, ArrowDown, RefreshCw, Eye, Activity, PlusCircle, Search
} from 'lucide-react';
import { motion } from 'framer-motion';

import api, { getImageUrl } from '../../services/api';

const formatPrice = (price) => {
  const num = Number(price) || 0;
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

function getMonthRange() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const start = `${year}-${String(month).padStart(2, '0')}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const end = `${year}-${String(month).padStart(2, '0')}-${lastDay}`;
  return { start, end };
}

const DashboardOverview = ({ setActiveTab }) => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    pendingOrders: 0,
    todayOrders: 0,
    totalRevenue: 0,
    todayRevenue: 0,
    processingOrders: 0,
    shippingOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [topProducts, setTopProducts] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const { start, end } = getMonthRange();

      const reportRes = await api.get(`/admin/reports/range?startDate=${start}&endDate=${end}`);
      const ordersRes = await api.get('/admin/orders');
      const productsRes = await api.get('/admin/products');

      if (reportRes.data) {
        const report = reportRes.data;
        const topProds = Array.isArray(report.topProducts) ? report.topProducts : [];
        const mappedTopProducts = topProds.map(p => ({
          name: p.name,
          sold: p.totalSold,
          revenue: p.revenue || 0,
          image: '',
        }));
        setTopProducts(mappedTopProducts);

        setStats(prev => ({
          ...prev,
          totalOrders: Number(report.totalTransactions) || 0,
          completedOrders: Number(report.completedTransactions) || 0,
          pendingOrders: Number(report.pendingTransactions) || 0,
          processingOrders: Number(report.processingTransactions) || 0,
          shippingOrders: Number(report.shippingTransactions) || 0,
          cancelledOrders: Number(report.cancelledTransactions) || 0,
          totalRevenue: Number(report.totalRevenue) || 0,
        }));
      }

      if (ordersRes.data) {
        const ordersData = ordersRes.data;
        const rawOrders = ordersData.data || ordersData.orders || [];
        const safeOrders = Array.isArray(rawOrders) ? rawOrders : [];
        const sorted = [...safeOrders].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        setRecentOrders(sorted.slice(0, 5));

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayOrders = safeOrders.filter(o => {
          const d = new Date(o.created_at);
          d.setHours(0, 0, 0, 0);
          return d.getTime() === today.getTime();
        });

        const todayRevenue = todayOrders
          .filter(o => o.status !== 'cancelled')
          .reduce((sum, o) => sum + (Number(o.total_price) || 0), 0);

        setStats(prev => ({ ...prev, todayOrders: todayOrders.length, todayRevenue }));
      }

      if (productsRes.data) {
        const productsData = productsRes.data;
        let count = 0;
        if (Array.isArray(productsData)) count = productsData.length;
        else if (Array.isArray(productsData.products)) count = productsData.products.length;
        else if (Array.isArray(productsData.data)) count = productsData.data.length;
        setStats(prev => ({ ...prev, totalProducts: count }));
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-white border-[#9CA3AF]/20 text-[#9CA3AF]',
      paid: 'bg-emerald-50 border-emerald-100 text-emerald-600',
      processing: 'bg-blue-50 border-blue-100 text-blue-600',
      shipping: 'bg-indigo-50 border-indigo-100 text-indigo-600',
      completed: 'bg-[#D4AF37]/10 border-[#D4AF37]/20 text-[#D4AF37]',
      cancelled: 'bg-[#C62828]/10 border-[#C62828]/20 text-[#C62828]',
    };
    return colors[status] || 'bg-gray-50 text-gray-400 border-gray-100';
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: 'WAITING',
      paid: 'PAID',
      processing: 'PROCESS',
      shipping: 'SHIPPED',
      completed: 'SUCCESS',
      cancelled: 'VOID',
    };
    return labels[status] || status.toUpperCase();
  };

  const BentoCell = ({ children, className, delay = 0 }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay }}
      className={`glass-panel-light p-5 md:p-8 flex flex-col hover:shadow-2xl hover:-translate-y-1 transition-all duration-500 group relative overflow-hidden premium-shadow rounded-[2rem] ${className}`}
    >
      {children}
    </motion.div>
  );

  if (loading) return <div className="p-10 text-center font-black uppercase tracking-[0.3em] opacity-30 mt-20">Analytic Stream Loading...</div>;

  return (
    <div className="space-y-8 pb-20 select-none">
      {/* ── HEADER BENTO ── */}
      <div className="flex flex-col md:flex-row gap-6">
        <BentoCell className="flex-1 !p-0">
          <div className="relative w-full h-full p-5 md:p-8">

            <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#D4AF37]">Batik Sekarniti HQ</span>
                <h2 className="text-2xl md:text-4xl font-black text-[#1E1E1E] tracking-tight italic">Analytics <span className="text-[#C62828]">Center</span></h2>
              </div>
              <button onClick={fetchDashboardData} className="w-12 h-12 rounded-2xl bg-[#1E1E1E]/5 flex items-center justify-center hover:bg-[#C62828] hover:text-white transition-all shadow-sm self-start sm:self-auto">
                 <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
              </button>
            </div>
            <p className="text-[10px] text-[#9CA3AF] font-black uppercase tracking-[0.2em] max-w-full md:max-w-md">Monitoring real-time business performance and artisanal inventory metrics.</p>
          </div>
        </BentoCell>
        
        <BentoCell className="w-full md:w-80 premium-gradient-ink text-white !p-0">
           <div className="absolute inset-0 batik-parang opacity-[0.05] pointer-events-none"></div>
           <div className="relative p-5 md:p-8 h-full flex flex-col">
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/30 mb-6 block">Command Center</span>
              <button 
                onClick={() => setActiveTab('products')}
                className="w-full py-4 bg-white/10 hover:bg-[#D4AF37] hover:text-[#1E1E1E] border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] flex items-center justify-center gap-3 transition-all duration-500 premium-shadow"
              >
                 <PlusCircle size={16} /> Add New Collection
              </button>
           </div>
        </BentoCell>
      </div>

      {/* ── STATS GRID ── */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        <BentoCell className="col-span-1" delay={0.1}>
           <div className="mb-6 w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shadow-sm">
              <DollarSign size={24} />
           </div>
           <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#9CA3AF] block mb-2">Total revenue</span>
           <p className="text-2xl font-black text-[#1E1E1E] truncate">Rp {formatPrice(stats.totalRevenue)}</p>
        </BentoCell>

        <BentoCell className="col-span-1" delay={0.2}>
           <div className="mb-6 w-14 h-14 rounded-2xl bg-[#C62828]/5 border border-[#C62828]/10 flex items-center justify-center text-[#C62828] shadow-sm font-black">
              <TrendingUp size={24} />
           </div>
           <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#9CA3AF] block mb-2">Daily Revenue</span>
           <p className="text-2xl font-black text-[#1E1E1E]">Rp {formatPrice(stats.todayRevenue)}</p>
        </BentoCell>

        <BentoCell className="col-span-1 md:col-span-1 lg:col-span-2 row-span-2 !bg-[#FFFFFF] premium-card-border" delay={0.3}>
           <div className="flex items-center justify-between mb-10">
              <div className="space-y-1">
                 <h3 className="text-xs font-black uppercase tracking-[0.4em] text-[#1E1E1E]">Best Sellers</h3>
                 <span className="text-[8px] font-bold text-[#9CA3AF] uppercase tracking-widest">Heritage Performance</span>
              </div>
              <Activity size={20} className="text-[#D4AF37]" />
           </div>
           <div className="space-y-8">
              {topProducts.slice(0, 3).map((p, i) => (
                <div key={i} className="flex items-center gap-5">
                   <div className="w-12 h-12 rounded-2xl bg-white border border-[#1E1E1E]/5 flex items-center justify-center font-black text-[10px] text-[#C62828] shadow-sm">#{i+1}</div>
                   <div className="flex-1 min-w-0">
                      <p className="font-black text-[11px] uppercase truncate mb-2 text-[#1E1E1E] tracking-wider">{p.name}</p>
                      <div className="w-full h-1 bg-[#1E1E1E]/5 rounded-full overflow-hidden">
                         <div className="h-full bg-gradient-to-r from-[#D4AF37] to-[#C62828]" style={{ width: `${(p.sold / (stats.totalOrders || 1)) * 100}%` }}></div>
                      </div>
                   </div>
                   <div className="text-right">
                      <span className="text-xs font-black text-[#1E1E1E] block leading-none">{p.sold}</span>
                      <span className="text-[8px] font-bold text-[#9CA3AF] uppercase">Units</span>
                   </div>
                </div>
              ))}
           </div>
           <button onClick={() => setActiveTab('products')} className="mt-12 text-[10px] font-black uppercase tracking-[0.3em] text-[#C62828] hover:tracking-[0.5em] transition-all flex items-center gap-2">
              Explore Inventory <div className="w-8 h-[1px] bg-[#C62828]/30"></div>
           </button>
        </BentoCell>

        <BentoCell className="col-span-1" delay={0.4}>
           <div className="mb-6 w-14 h-14 rounded-2xl bg-[#D4AF37]/5 border border-[#D4AF37]/10 flex items-center justify-center text-[#D4AF37] shadow-sm">
              <ShoppingCart size={24} />
           </div>
           <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#9CA3AF] block mb-2">Monthly Sales</span>
           <p className="text-2xl font-black text-[#1E1E1E]">{stats.totalOrders}</p>
        </BentoCell>

        <BentoCell className="col-span-1" delay={0.5}>
           <div className="mb-6 w-14 h-14 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 shadow-sm">
              <Clock size={24} />
           </div>
           <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#9CA3AF] block mb-2">Pending Task</span>
           <p className="text-2xl font-black text-[#1E1E1E]">{stats.pendingOrders}</p>
        </BentoCell>
      </div>

      {/* ── SECOND ROW ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         {/* RECENT ACTIVITY */}
         <BentoCell className="lg:col-span-2" delay={0.6}>
            <div className="flex items-center justify-between mb-8">
               <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-[#C62828] animate-ping"></div>
                  <h3 className="text-sm font-black uppercase tracking-[0.3em]">Live Feed</h3>
               </div>
               <button onClick={() => setActiveTab('orders')} className="text-[10px] font-black uppercase tracking-[0.3em] bg-gray-50 px-4 py-2 rounded-lg hover:bg-gray-100">Review Orders</button>
            </div>
            
            <div className="space-y-4">
               {recentOrders.map((o, idx) => (
                  <div key={idx} className="flex items-center justify-between p-5 rounded-2xl border border-black/[0.03] hover:bg-[#FFFFFF] hover:scale-[1.01] transition-all duration-300 group">
                     <div className="flex items-center gap-5 min-w-0">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border font-black ${getStatusColor(o.status)}`}>
                           <Package size={20} />
                        </div>
                        <div className="truncate pr-4">
                           <p className="font-extrabold text-[11px] uppercase truncate text-[#1E1E1E] tracking-wider mb-1">{o.name}</p>
                           <p className="text-[9px] text-[#9CA3AF] font-black uppercase tracking-[0.2em]">{o.order_id}</p>
                        </div>
                     </div>
                     <div className="text-right flex-shrink-0">
                        <p className="font-black text-xs mb-2 text-[#1E1E1E]">Rp {formatPrice(o.total_price)}</p>
                        <span className={`text-[8px] font-black uppercase tracking-[0.3em] px-3 py-1.5 rounded-lg border shadow-sm ${getStatusColor(o.status)}`}>
                           {getStatusLabel(o.status)}
                        </span>
                     </div>
                  </div>
               ))}
            </div>
         </BentoCell>

         {/* LOGISTICS BENTO */}
         <BentoCell className="bg-white" delay={0.7}>
            <h3 className="text-sm font-black uppercase tracking-[0.3em] mb-10">Logistics</h3>
            <div className="grid grid-cols-2 gap-4">
               <div className="p-6 rounded-[2.5rem] bg-blue-50/50 border border-blue-100/50 flex flex-col items-center text-center group hover:bg-blue-600 transition-all duration-500 shadow-sm">
                  <Clock size={20} className="text-blue-600 group-hover:text-white mb-4 transition-colors" />
                  <p className="text-2xl font-black text-[#1E1E1E] group-hover:text-white mb-1 transition-colors">{stats.processingOrders}</p>
                  <span className="text-[8px] font-black uppercase tracking-widest text-blue-400 group-hover:text-white/60 transition-colors">Process</span>
               </div>
               <div className="p-6 rounded-[2.5rem] bg-indigo-50/50 border border-indigo-100/50 flex flex-col items-center text-center group hover:bg-indigo-600 transition-all duration-500 shadow-sm">
                  <Truck size={20} className="text-indigo-600 group-hover:text-white mb-4 transition-colors" />
                  <p className="text-2xl font-black text-[#1E1E1E] group-hover:text-white mb-1 transition-colors">{stats.shippingOrders}</p>
                  <span className="text-[8px] font-black uppercase tracking-widest text-indigo-400 group-hover:text-white/60 transition-colors">Shipped</span>
               </div>
               <div className="p-6 rounded-[2.5rem] bg-[#D4AF37]/5 border border-[#D4AF37]/10 flex flex-col items-center text-center group hover:bg-[#D4AF37] transition-all duration-500 shadow-sm">
                  <CheckCircle size={20} className="text-[#D4AF37] group-hover:text-[#1E1E1E] mb-4 transition-colors" />
                  <p className="text-2xl font-black text-[#1E1E1E] mb-1 transition-colors">{stats.completedOrders}</p>
                  <span className="text-[8px] font-black uppercase tracking-widest text-[#D4AF37] group-hover:text-[#1E1E1E]/60 transition-colors">Arrival</span>
               </div>
               <div className="p-6 rounded-[2.5rem] bg-[#C62828]/5 border border-[#C62828]/10 flex flex-col items-center text-center group hover:bg-[#C62828] transition-all duration-500 shadow-sm">
                  <XCircle size={20} className="text-[#C62828] group-hover:text-white mb-4 transition-colors" />
                  <p className="text-2xl font-black text-[#1E1E1E] group-hover:text-white mb-1 transition-colors">{stats.cancelledOrders}</p>
                  <span className="text-[8px] font-black uppercase tracking-widest text-[#C62828] group-hover:text-white/60 transition-colors">Void</span>
               </div>
            </div>
         </BentoCell>
      </div>
    </div>
  );
};

export default DashboardOverview;