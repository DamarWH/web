import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Package,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  CreditCard,
  Search,
  ChevronRight,
  ShoppingBag,
  AlertCircle,
  Calendar,
  Filter,
  User,
  LogOut
} from 'lucide-react';
import { useToast } from '../components/ToastContext';
import { orderService, getImageUrl } from '../services/api';

export default function Transactions() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const statusConfig = {
    // Status Bahasa Indonesia dari schema 3NF baru
    tertunda:   { label: 'Menunggu', color: 'bg-orange-50 text-orange-600 border-orange-100', icon: Clock },
    dibayar:    { label: 'Dibayar', color: 'bg-blue-50 text-blue-600 border-blue-100', icon: CreditCard },
    diproses:   { label: 'Diproses', color: 'bg-indigo-50 text-indigo-600 border-indigo-100', icon: Package },
    dikirim:    { label: 'Dikirim', color: 'bg-purple-50 text-purple-600 border-purple-100', icon: Truck },
    selesai:    { label: 'Selesai', color: 'bg-green-50 text-green-600 border-green-100', icon: CheckCircle },
    dibatalkan: { label: 'Batal', color: 'bg-red-50 text-red-600 border-red-100', icon: XCircle },
    gagal:      { label: 'Gagal', color: 'bg-red-50 text-red-600 border-red-100', icon: AlertCircle },
    // Backward compat mappings
    pending:    { label: 'Menunggu', color: 'bg-orange-50 text-orange-600 border-orange-100', icon: Clock },
    paid:       { label: 'Dibayar', color: 'bg-blue-50 text-blue-600 border-blue-100', icon: CreditCard },
    completed:  { label: 'Selesai', color: 'bg-green-50 text-green-600 border-green-100', icon: CheckCircle },
    cancelled:  { label: 'Batal', color: 'bg-red-50 text-red-600 border-red-100', icon: XCircle },
  };

  useEffect(() => {
    loadTransactions();
  }, []);

  useEffect(() => {
    filterTransactions();
  }, [selectedFilter, searchQuery, transactions]);

  const loadTransactions = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) { navigate('/login'); return; }

      // ✅ Gunakan endpoint baru /orders/my-orders (JWT-based, tidak perlu user_id di URL)
      const response = await orderService.getMyOrders();
      const ordersData = response.data.data || [];
      setTransactions(ordersData.map(mapOrderToTransaction));
    } catch (err) {
      if (err.response?.status === 401) {
        toast.error('Sesi Berakhir', 'Silakan login kembali');
        localStorage.removeItem('token');
        navigate('/login');
      } else {
        toast.error('Gagal Memuat', 'Tidak dapat memuat data transaksi');
      }
    } finally {
      setLoading(false);
    }
  };

  const mapOrderToTransaction = (order) => {
    const items = Array.isArray(order.items) ? order.items : [];
    // Status dari DB baru (Bahasa Indonesia), tapi juga handle lama
    const status = order.status_pesanan || order.status || 'tertunda';
    return {
      id: order.id?.toString() || '',
      orderId: order.kode_pesanan || order.order_id || 'N/A',
      createdAt: order.dibuat_pada || order.created_at || new Date().toISOString(),
      status: status,
      totalAmount: Number(order.total_harga || order.total_price || 0),
      totalItems: items.length,
      items: items,
      trackingNumber: order.nomor_resi || order.tracking_number || null,
    };
  };

  const filterTransactions = () => {
    let filtered = [...transactions];
    if (selectedFilter !== 'all') {
      filtered = filtered.filter(t => t.status === selectedFilter);
    }
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(t =>
        t.orderId.toLowerCase().includes(query) ||
        t.items.some(item => (item.nama || item.name || '').toLowerCase().includes(query))
      );
    }
    setFilteredTransactions(filtered);
  };

  const formatPrice = (price) => parseInt(price).toLocaleString('id-ID');

  const formatDate = (dateStr) => {
    try {
      return new Date(dateStr).toLocaleDateString('id-ID', {
        day: 'numeric', month: 'short', year: 'numeric'
      });
    } catch {
      return 'Tanggal tidak tersedia';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 pt-24">
        <div className="w-10 h-10 border-4 border-[#8B1E1E] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF] pb-20 pt-24 md:pt-32 selection:bg-[#8B1E1E]/10 selection:text-[#8B1E1E]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Sidebar Menu */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden sticky top-32">
              <nav className="p-2 space-y-1">
                {[
                  { id: 'profile', label: 'Profil Saya', icon: User, path: '/profile' },
                  { id: 'orders', label: 'Pesanan Saya', icon: ShoppingBag, path: '/transactions' },
                  { id: 'cart', label: 'Keranjang', icon: Package, path: '/cart' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => navigate(item.path)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                      item.id === 'orders' ? 'bg-[#8B1E1E]/5 text-[#8B1E1E] font-bold' : 'text-gray-500 hover:bg-gray-50'
                    }`}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </button>
                ))}
                <div className="pt-2 mt-2 border-t border-gray-50">
                  <button
                    onClick={() => {
                      localStorage.clear();
                      toast.success('Berhasil Logout', 'Sampai jumpa kembali!');
                      navigate('/login');
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold text-red-600 hover:bg-red-50 transition-all font-inter"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              </nav>
            </div>
          </div>

          {/* Main Content Areas */}
          <div className="lg:col-span-3 space-y-6">

            {/* Decorative Banner Image */}
            <div className="relative w-full h-40 md:h-48 rounded-2xl overflow-hidden shadow-sm border border-gray-100 flex items-center bg-[#1C1C1C] mb-6">
               <img src="/images/2.JPG" className="absolute inset-0 w-full h-full object-cover opacity-50 hover:opacity-60 hover:scale-105 transition-all duration-[2s]" alt="Batik Heritage" />
               <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent"></div>
               <div className="relative z-10 px-6 md:px-10">
                  <div className="flex items-center gap-3 mb-2">
                     <div className="w-8 h-[1px] bg-[#D4AF37]"></div>
                     <span className="text-[10px] font-black uppercase tracking-[0.4em] text-[#D4AF37]">Sekarniti</span>
                  </div>
                  <h2 className="text-2xl md:text-4xl font-black text-white italic uppercase tracking-wider font-serif">
                     Pesanan <br/><span className="text-white/70 font-normal">Anda</span>
                  </h2>
               </div>
            </div>

            {/* Header */}
            <div>
              <h1 className="text-3xl font-bold text-[#1C1C1C] mb-2 leading-tight">Riwayat Pesanan</h1>
              <p className="text-sm text-gray-500 font-medium font-inter">Total {transactions.length} transaksi telah dilakukan.</p>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
              <div className="relative w-full md:w-72">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari ID Pesanan..."
                  className="w-full pl-11 pr-4 py-2.5 bg-white border border-gray-100 rounded-xl text-sm focus:outline-none focus:border-[#8B1E1E] transition-all shadow-sm font-inter"
                />
              </div>

              {/* Filter Tabs */}
              <div className="flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
                <button
                  onClick={() => setSelectedFilter('all')}
                  className={`px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                    selectedFilter === 'all' 
                      ? 'bg-[#1C1C1C] text-white shadow-md' 
                      : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100'
                  }`}
                >
                  Semua
                </button>
                {/* Hanya tampilkan filter status Indonesia yang valid */}
                {['tertunda', 'dibayar', 'diproses', 'dikirim', 'selesai', 'gagal'].map((status) => {
                  const config = statusConfig[status];
                  return (
                    <button
                      key={status}
                      onClick={() => setSelectedFilter(status)}
                      className={`px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                        selectedFilter === status 
                          ? 'bg-[#8B1E1E] text-white shadow-md' 
                          : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100'
                      }`}
                    >
                      {config.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Transaction List */}
            <div className="space-y-4">
              {filteredTransactions.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-sm">
                  <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ShoppingBag className="w-6 h-6 text-gray-300" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">Belum ada pesanan</h3>
                  <p className="text-sm text-gray-500 max-w-xs mx-auto mb-8 font-inter">
                    {searchQuery ? 'Pesanan yang Anda cari tidak ditemukan.' : 'Silakan mulai belanja untuk melihat riwayat pesanan Anda.'}
                  </p>
                  <button
                    onClick={() => navigate('/shop')}
                    className="px-8 py-3 bg-[#1C1C1C] text-white rounded-xl text-sm font-bold hover:bg-[#8B1E1E] transition-all shadow-lg shadow-black/5"
                  >
                    Mulai Belanja
                  </button>
                </div>
              ) : (
                filteredTransactions.map((transaction) => (
                  <TransactionCard
                    key={transaction.id}
                    transaction={transaction}
                    statusConfig={statusConfig}
                    formatPrice={formatPrice}
                    formatDate={formatDate}
                    getImageUrl={getImageUrl}
                    navigate={navigate}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </div>
      <style>{`.hide-scrollbar::-webkit-scrollbar { display: none; }`}</style>
    </div>
  );
}

function TransactionCard({ transaction, statusConfig, formatPrice, formatDate, getImageUrl, navigate }) {
  const status = statusConfig[transaction.status] || { label: 'Unknown', color: 'bg-gray-100 text-gray-600', icon: Package };
  const firstItem = transaction.items[0] || {};

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      onClick={() => navigate(`/transactions/${transaction.id}`)}
      className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-all cursor-pointer group relative overflow-hidden"
    >
      <div className="flex gap-5">
        {/* Product Thumbnail */}
        <div className="w-20 h-24 md:w-28 md:h-32 bg-gray-50 rounded-xl overflow-hidden flex-shrink-0 border border-gray-100">
          <img
            src={getImageUrl(firstItem.foto)}
            alt={firstItem.nama || 'Produk'}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          />
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col justify-between py-1">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-inter">
                #{transaction.orderId} • {formatDate(transaction.createdAt)}
              </span>
              <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold border ${status.color}`}>
                <status.icon className="w-3 h-3" />
                <span>{status.label}</span>
              </div>
            </div>
            
            <h3 className="text-base md:text-lg font-bold text-gray-900 group-hover:text-[#8B1E1E] transition-colors line-clamp-1 mb-1">
              {firstItem.nama || firstItem.name || 'Produk Pesanan'}
            </h3>
            
            <p className="text-xs text-gray-500 font-medium font-inter">
              {transaction.totalItems > 1 ? `${transaction.totalItems} Produk` : '1 Produk'}
            </p>
          </div>

          <div className="flex items-end justify-between mt-4">
            <div>
              <p className="text-[10px] uppercase text-gray-400 font-bold tracking-wider mb-1">Total</p>
              <p className="text-base md:text-xl font-bold text-gray-900">
                Rp {formatPrice(transaction.totalAmount)}
              </p>
            </div>
            <div className="flex items-center gap-1 text-xs font-bold text-[#8B1E1E] opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
              Detail <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}