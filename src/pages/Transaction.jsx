// src/pages/Transactions.jsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Package, 
  Clock, 
  CheckCircle, 
  XCircle,
  Truck,
  CreditCard,
  MapPin,
  Calendar,
  Filter,
  Search,
  ChevronRight,
  ShoppingBag,
  AlertCircle
} from 'lucide-react';
import { useToast } from '../components/ToastContext';
import api from '../services/api';

export default function Transactions() {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const statusConfig = {
    pending: { label: 'Menunggu Pembayaran', color: 'orange', icon: Clock },
    paid: { label: 'Sudah Dibayar', color: 'blue', icon: CreditCard },
    processing: { label: 'Sedang Diproses', color: 'indigo', icon: Package },
    shipping: { label: 'Dalam Pengiriman', color: 'purple', icon: Truck },
    completed: { label: 'Selesai', color: 'green', icon: CheckCircle },
    cancelled: { label: 'Dibatalkan', color: 'red', icon: XCircle },
    failed: { label: 'Gagal', color: 'red', icon: AlertCircle },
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
      if (!token) {
        navigate('/login');
        return;
      }

      const userId = localStorage.getItem('user_id') || localStorage.getItem('user_email');
      console.log('🔍 Loading transactions for user:', userId);

      const response = await api.get(`/orders/${userId}`);
      console.log('✅ Transactions loaded:', response.data);

      const ordersData = response.data.orders || [];
      const mappedTransactions = ordersData.map(mapOrderToTransaction);
      
      setTransactions(mappedTransactions);

    } catch (err) {
      console.error('❌ Failed to load transactions:', err);
      
      if (err.response?.status === 401 || err.response?.status === 403) {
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
    let items = [];
    if (order.items) {
      if (typeof order.items === 'string') {
        try {
          items = JSON.parse(order.items);
        } catch (e) {
          console.error('Error parsing items:', e);
        }
      } else if (Array.isArray(order.items)) {
        items = order.items;
      }
    }

    return {
      id: order.id?.toString() || '',
      orderId: order.order_id || order.orderId || 'N/A',
      createdAt: order.created_at || order.date || new Date().toISOString(),
      status: order.status || 'pending',
      totalAmount: parseInt(order.total_price || 0),
      totalItems: order.total_items || items.length,
      items: items,
      paymentMethod: order.payment_method || 'Belum dipilih',
      shippingMethod: order.shipping_method || 'Belum dipilih',
      name: order.name || '',
      phone: order.phone || '',
      email: order.email || '',
      address: order.address || '',
      city: order.city || '',
      postalCode: order.postal_code || '',
      notes: order.notes || '',
      trackingNumber: order.tracking_number || null,
    };
  };

  const filterTransactions = () => {
    let filtered = [...transactions];

    // Filter by status
    if (selectedFilter !== 'all') {
      filtered = filtered.filter(t => t.status === selectedFilter);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(t => 
        t.orderId.toLowerCase().includes(query) ||
        t.items.some(item => 
          (item.nama || item.name || '').toLowerCase().includes(query)
        )
      );
    }

    setFilteredTransactions(filtered);
  };

  const formatPrice = (price) => {
    return parseInt(price).toLocaleString('id-ID');
  };

  const formatDate = (dateStr) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return 'Tanggal tidak tersedia';
    }
  };

  const getImageUrl = (foto) => {
    if (!foto) return 'https://via.placeholder.com/150x150/7f1d1d/ffffff?text=Batik';
    if (foto.startsWith('http')) return foto;
    if (foto.startsWith('/uploads')) return `http://103.175.219.112:3000${foto}`;
    if (foto.includes('uploads')) return `http://103.175.219.112:3000/${foto}`;
    return foto;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 via-amber-50 to-orange-50">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-red-900 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600 font-medium">Memuat transaksi...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-amber-50 to-orange-50 pb-20">
      
      {/* Decorative Background */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-900 rounded-full filter blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-900 rounded-full filter blur-3xl"></div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12 relative">
        
        {/* Header */}
        <button
          onClick={() => navigate('/profile')}
          className="flex items-center gap-2 text-gray-600 hover:text-red-900 transition mb-8 group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-semibold">Kembali</span>
        </button>

        {/* Title Section */}
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-6 border-2 border-red-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-red-900 to-amber-900 rounded-2xl flex items-center justify-center shadow-lg">
                <Package className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Riwayat Transaksi</h1>
                <p className="text-gray-600">{transactions.length} transaksi ditemukan</p>
              </div>
            </div>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari ID transaksi atau nama produk..."
                  className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-900 focus:border-red-900 transition"
                />
              </div>
            </div>

            {/* Filter */}
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-gray-600" />
              <span className="text-sm font-semibold text-gray-600">Filter:</span>
            </div>
          </div>

          {/* Status Filter Chips */}
          <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
            <button
              onClick={() => setSelectedFilter('all')}
              className={`px-4 py-2 rounded-xl font-semibold text-sm whitespace-nowrap transition ${
                selectedFilter === 'all'
                  ? 'bg-red-900 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Semua
            </button>
            {Object.entries(statusConfig).map(([status, config]) => (
              <button
                key={status}
                onClick={() => setSelectedFilter(status)}
                className={`px-4 py-2 rounded-xl font-semibold text-sm whitespace-nowrap transition ${
                  selectedFilter === status
                    ? `bg-${config.color}-600 text-white shadow-lg`
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                style={selectedFilter === status ? {
                  backgroundColor: `var(--${config.color}-600, #991b1b)`
                } : {}}
              >
                {config.label}
              </button>
            ))}
          </div>
        </div>

        {/* Transaction List */}
        {filteredTransactions.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <ShoppingBag className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Tidak Ada Transaksi</h2>
            <p className="text-gray-600 mb-6">
              {searchQuery ? 'Tidak ditemukan transaksi yang sesuai' : 
               selectedFilter === 'all' ? 'Belum ada transaksi' : 
               'Tidak ada transaksi dengan status ini'}
            </p>
            <button
              onClick={() => navigate('/shop')}
              className="px-6 py-3 bg-red-900 text-white font-bold rounded-xl hover:bg-red-800 transition"
            >
              Mulai Belanja
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredTransactions.map((transaction) => (
              <TransactionCard
                key={transaction.id}
                transaction={transaction}
                statusConfig={statusConfig}
                formatPrice={formatPrice}
                formatDate={formatDate}
                getImageUrl={getImageUrl}
                navigate={navigate}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Transaction Card Component
function TransactionCard({ transaction, statusConfig, formatPrice, formatDate, getImageUrl, navigate }) {
  const status = statusConfig[transaction.status] || statusConfig.pending;
  const StatusIcon = status.icon;
  const firstItem = transaction.items[0] || {};

  return (
    <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition p-6 border-2 border-gray-100">
      
      {/* Header */}
      <div className="flex items-start justify-between mb-4 pb-4 border-b border-gray-100">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Package className="w-4 h-4 text-red-900" />
            <span className="font-bold text-gray-900">{transaction.orderId}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="w-4 h-4" />
            <span>{formatDate(transaction.createdAt)}</span>
          </div>
        </div>
        
        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm bg-${status.color}-50 text-${status.color}-700 border-2 border-${status.color}-200`}
             style={{
               backgroundColor: `rgba(${status.color === 'green' ? '34, 197, 94' : 
                                       status.color === 'blue' ? '59, 130, 246' :
                                       status.color === 'orange' ? '249, 115, 22' :
                                       status.color === 'purple' ? '168, 85, 247' :
                                       status.color === 'red' ? '239, 68, 68' :
                                       status.color === 'indigo' ? '99, 102, 241' : '107, 114, 128'}, 0.1)`,
               color: `rgb(${status.color === 'green' ? '21, 128, 61' : 
                             status.color === 'blue' ? '29, 78, 216' :
                             status.color === 'orange' ? '194, 65, 12' :
                             status.color === 'purple' ? '126, 34, 206' :
                             status.color === 'red' ? '185, 28, 28' :
                             status.color === 'indigo' ? '67, 56, 202' : '55, 65, 81'})`,
               borderColor: `rgba(${status.color === 'green' ? '34, 197, 94' : 
                                    status.color === 'blue' ? '59, 130, 246' :
                                    status.color === 'orange' ? '249, 115, 22' :
                                    status.color === 'purple' ? '168, 85, 247' :
                                    status.color === 'red' ? '239, 68, 68' :
                                    status.color === 'indigo' ? '99, 102, 241' : '107, 114, 128'}, 0.3)`
             }}>
          <StatusIcon className="w-4 h-4" />
          {status.label}
        </div>
      </div>

      {/* Product Preview */}
      <div className="flex gap-4 mb-4">
        <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
          <img
            src={getImageUrl(firstItem.foto)}
            alt={firstItem.nama || firstItem.name || 'Product'}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/150x150/7f1d1d/ffffff?text=Batik';
            }}
          />
        </div>
        
        <div className="flex-1">
          <h3 className="font-bold text-gray-900 mb-1">
            {firstItem.nama || firstItem.name || 'Produk'}
          </h3>
          <p className="text-sm text-gray-600 mb-2">
            {transaction.totalItems} item{transaction.totalItems > 1 ? 's' : ''}
            {transaction.items.length > 1 && ` dan ${transaction.items.length - 1} produk lainnya`}
          </p>
          {transaction.trackingNumber && transaction.status === 'shipping' && (
            <div className="flex items-center gap-2 text-sm text-purple-700 bg-purple-50 px-3 py-1 rounded-lg w-fit">
              <Truck className="w-4 h-4" />
              <span className="font-semibold">Resi: {transaction.trackingNumber}</span>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div>
          <p className="text-sm text-gray-600 mb-1">Total Pembayaran</p>
          <p className="text-2xl font-bold text-red-900">
            Rp {formatPrice(transaction.totalAmount)}
          </p>
        </div>
        
        <button
          onClick={() => navigate(`/transactions/${transaction.id}`)}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-900 to-amber-900 text-white font-bold rounded-xl hover:from-red-800 hover:to-amber-800 transition shadow-lg hover:shadow-xl group"
        >
          Lihat Detail
          <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
}