// src/pages/Admin/DashboardOverview.jsx
import React, { useState, useEffect } from 'react';
import { 
  Package, ShoppingCart, Clock, TrendingUp, 
  DollarSign, Users, AlertCircle, CheckCircle,
  XCircle, Truck, Calendar, ArrowUp, ArrowDown,
  RefreshCw, Eye
} from 'lucide-react';

const BASE_URL = "http://103.175.219.112:3000";

const getToken = () => localStorage.getItem('token') || '';

const formatPrice = (price) => {
  return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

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
      const token = getToken();

      // Fetch orders only (no /produk endpoint)
      const ordersRes = await fetch(`${BASE_URL}/admin/orders`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json',
        },
      });

      if (!ordersRes.ok) {
        console.error('Failed to fetch orders:', ordersRes.status);
        return;
      }

      const ordersData = await ordersRes.json();
      const orders = ordersData.orders || [];
      
      // Extract unique products from orders
      const uniqueProducts = new Set();
      orders.forEach(order => {
        try {
          let items = [];
          if (order.items) {
            items = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
          }
          items.forEach(item => {
            const productName = item.nama || item.name || 'Unknown';
            if (productName !== 'Unknown') {
              uniqueProducts.add(productName);
            }
          });
        } catch (e) {
          console.error('Error parsing order items:', e);
        }
      });

      const products = Array.from(uniqueProducts);

      // Calculate statistics
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const todayOrders = orders.filter(order => {
        const orderDate = new Date(order.created_at);
        orderDate.setHours(0, 0, 0, 0);
        return orderDate.getTime() === today.getTime();
      });

      const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'paid');
      const processingOrders = orders.filter(o => o.status === 'processing');
      const shippingOrders = orders.filter(o => o.status === 'shipping');
      const completedOrders = orders.filter(o => o.status === 'completed');
      const cancelledOrders = orders.filter(o => o.status === 'cancelled');

      const totalRevenue = orders
        .filter(o => o.status !== 'cancelled')
        .reduce((sum, order) => sum + (order.total_price || 0), 0);

      const todayRevenue = todayOrders
        .filter(o => o.status !== 'cancelled')
        .reduce((sum, order) => sum + (order.total_price || 0), 0);

      setStats({
        totalProducts: products.length,
        totalOrders: orders.length,
        pendingOrders: pendingOrders.length,
        todayOrders: todayOrders.length,
        totalRevenue,
        todayRevenue,
        processingOrders: processingOrders.length,
        shippingOrders: shippingOrders.length,
        completedOrders: completedOrders.length,
        cancelledOrders: cancelledOrders.length,
      });

      // Get recent orders (last 5)
      const sortedOrders = [...orders].sort((a, b) => 
        new Date(b.created_at) - new Date(a.created_at)
      );
      setRecentOrders(sortedOrders.slice(0, 5));

      // Calculate top products (most ordered)
      const productStats = {};
      orders.forEach(order => {
        try {
          let items = [];
          if (order.items) {
            items = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
          }
          items.forEach(item => {
            const productName = item.nama || item.name || 'Unknown';
            if (!productStats[productName]) {
              productStats[productName] = {
                name: productName,
                sold: 0,
                revenue: 0,
                image: item.foto || item.image || ''
              };
            }
            productStats[productName].sold += item.quantity || item.jumlah || 1;
            productStats[productName].revenue += (item.harga || item.price || 0) * (item.quantity || item.jumlah || 1);
          });
        } catch (e) {
          console.error('Error calculating product stats:', e);
        }
      });

      const topProductsArray = Object.values(productStats)
        .sort((a, b) => b.sold - a.sold)
        .slice(0, 5);
      
      setTopProducts(topProductsArray);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-orange-100 text-orange-700 border-orange-200',
      paid: 'bg-blue-100 text-blue-700 border-blue-200',
      processing: 'bg-indigo-100 text-indigo-700 border-indigo-200',
      shipping: 'bg-purple-100 text-purple-700 border-purple-200',
      completed: 'bg-green-100 text-green-700 border-green-200',
      cancelled: 'bg-red-100 text-red-700 border-red-200',
    };
    return colors[status] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: 'Menunggu',
      paid: 'Dibayar',
      processing: 'Diproses',
      shipping: 'Dikirim',
      completed: 'Selesai',
      cancelled: 'Dibatalkan',
    };
    return labels[status] || status;
  };

  const StatCard = ({ title, value, icon: Icon, color, subtitle, trend }) => (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-lg transition-all">
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${
            trend > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}>
            {trend > 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div>
        <p className="text-gray-500 text-sm font-medium mb-1">{title}</p>
        <p className="text-3xl font-bold text-gray-900">{value}</p>
        {subtitle && <p className="text-sm text-gray-500 mt-2">{subtitle}</p>}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Memuat dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
          <p className="text-gray-500 mt-1">Selamat datang kembali! Berikut ringkasan toko Anda</p>
        </div>
        <button
          onClick={fetchDashboardData}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Total Produk"
          value={stats.totalProducts}
          icon={Package}
          color="bg-gradient-to-br from-blue-500 to-blue-600"
          subtitle="Produk aktif di toko"
        />
        <StatCard
          title="Total Pesanan"
          value={stats.totalOrders}
          icon={ShoppingCart}
          color="bg-gradient-to-br from-purple-500 to-purple-600"
          subtitle="Semua pesanan"
        />
        <StatCard
          title="Pesanan Pending"
          value={stats.pendingOrders}
          icon={Clock}
          color="bg-gradient-to-br from-orange-500 to-orange-600"
          subtitle="Perlu segera diproses"
        />
        <StatCard
          title="Pesanan Hari Ini"
          value={stats.todayOrders}
          icon={Calendar}
          color="bg-gradient-to-br from-green-500 to-green-600"
          subtitle={`Rp ${formatPrice(stats.todayRevenue)}`}
        />
        <StatCard
          title="Total Pendapatan"
          value={`Rp ${formatPrice(stats.totalRevenue)}`}
          icon={DollarSign}
          color="bg-gradient-to-br from-emerald-500 to-emerald-600"
          subtitle="Akumulasi penjualan"
        />
        <StatCard
          title="Pendapatan Hari Ini"
          value={`Rp ${formatPrice(stats.todayRevenue)}`}
          icon={TrendingUp}
          color="bg-gradient-to-br from-pink-500 to-pink-600"
          subtitle={`${stats.todayOrders} pesanan`}
        />
      </div>

      {/* Order Status Overview */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Status Pesanan</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-indigo-50 rounded-xl border border-indigo-100">
            <div className="w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center mx-auto mb-2">
              <Clock className="w-6 h-6 text-white" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.processingOrders}</p>
            <p className="text-sm text-gray-600 mt-1">Diproses</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-xl border border-purple-100">
            <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-2">
              <Truck className="w-6 h-6 text-white" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.shippingOrders}</p>
            <p className="text-sm text-gray-600 mt-1">Dikirim</p>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-xl border border-green-100">
            <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-2">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.completedOrders}</p>
            <p className="text-sm text-gray-600 mt-1">Selesai</p>
          </div>
          <div className="text-center p-4 bg-red-50 rounded-xl border border-red-100">
            <div className="w-12 h-12 bg-red-600 rounded-full flex items-center justify-center mx-auto mb-2">
              <XCircle className="w-6 h-6 text-white" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.cancelledOrders}</p>
            <p className="text-sm text-gray-600 mt-1">Dibatalkan</p>
          </div>
        </div>
      </div>

      {/* Recent Orders & Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">Pesanan Terbaru</h3>
            <button
              onClick={() => setActiveTab && setActiveTab('orders')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
            >
              <span>Lihat Semua</span>
              <Eye className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            {recentOrders.length === 0 ? (
              <div className="text-center py-8">
                <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500 text-sm">Belum ada pesanan</p>
              </div>
            ) : (
              recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                  onClick={() => setActiveTab && setActiveTab('orders')}
                >
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900 text-sm">{order.order_id}</p>
                    <p className="text-xs text-gray-500 mt-1">{order.name}</p>
                  </div>
                  <div className="text-right mr-3">
                    <p className="font-bold text-gray-900 text-sm">
                      Rp {formatPrice(order.total_price || 0)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(order.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short'
                      })}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${getStatusColor(order.status)}`}>
                    {getStatusLabel(order.status)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">Produk Terlaris</h3>
            <button
              onClick={() => setActiveTab && setActiveTab('products')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
            >
              <span>Lihat Semua</span>
              <Eye className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            {topProducts.length === 0 ? (
              <div className="text-center py-8">
                <Package className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500 text-sm">Belum ada data penjualan</p>
              </div>
            ) : (
              topProducts.map((product, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                >
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold">
                    {index + 1}
                  </div>
                  <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                    {product.image ? (
                      <img 
                        src={product.image} 
                        alt={product.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    ) : (
                      <Package className="w-6 h-6 text-gray-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm truncate">{product.name}</p>
                    <p className="text-xs text-gray-500 mt-1">{product.sold} terjual</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900 text-sm">
                      Rp {formatPrice(product.revenue)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;