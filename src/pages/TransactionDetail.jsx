// src/pages/TransactionDetail.jsx
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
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
  User,
  Phone,
  Mail,
  FileText,
  Copy,
  Check,
  AlertCircle,
  Download
} from 'lucide-react';
import { useToast } from '../components/ToastContext';
import api from '../services/api';

export default function TransactionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [transaction, setTransaction] = useState(null);
  const [copied, setCopied] = useState(false);

  const statusConfig = {
    pending: { 
      label: 'Menunggu Pembayaran', 
      color: 'orange', 
      icon: Clock,
      description: 'Silakan selesaikan pembayaran Anda'
    },
    paid: { 
      label: 'Sudah Dibayar', 
      color: 'blue', 
      icon: CreditCard,
      description: 'Pembayaran telah diterima, pesanan sedang diproses'
    },
    processing: { 
      label: 'Sedang Diproses', 
      color: 'indigo', 
      icon: Package,
      description: 'Pesanan Anda sedang disiapkan'
    },
    shipping: { 
      label: 'Dalam Pengiriman', 
      color: 'purple', 
      icon: Truck,
      description: 'Pesanan dalam perjalanan ke alamat Anda'
    },
    completed: { 
      label: 'Selesai', 
      color: 'green', 
      icon: CheckCircle,
      description: 'Pesanan telah selesai'
    },
    cancelled: { 
      label: 'Dibatalkan', 
      color: 'red', 
      icon: XCircle,
      description: 'Pesanan telah dibatalkan'
    },
    failed: { 
      label: 'Gagal', 
      color: 'red', 
      icon: AlertCircle,
      description: 'Terjadi kesalahan pada pesanan'
    },
  };

  useEffect(() => {
    loadTransactionDetail();
  }, [id]);

  const loadTransactionDetail = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const userId = localStorage.getItem('user_id') || localStorage.getItem('user_email');
      console.log('🔍 Loading transaction detail:', id);

      const response = await api.get(`/orders/${userId}`);
      const ordersData = response.data.orders || [];
      
      // Find the specific transaction
      const foundTransaction = ordersData.find(order => order.id?.toString() === id);
      
      if (!foundTransaction) {
        toast.error('Tidak Ditemukan', 'Transaksi tidak ditemukan');
        navigate('/transactions');
        return;
      }

      const mappedTransaction = mapOrderToTransaction(foundTransaction);
      console.log('✅ Transaction detail loaded:', mappedTransaction);
      
      setTransaction(mappedTransaction);

    } catch (err) {
      console.error('❌ Failed to load transaction detail:', err);
      
      if (err.response?.status === 401 || err.response?.status === 403) {
        toast.error('Sesi Berakhir', 'Silakan login kembali');
        localStorage.removeItem('token');
        navigate('/login');
      } else {
        toast.error('Gagal Memuat', 'Tidak dapat memuat detail transaksi');
        navigate('/transactions');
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

  const formatPrice = (price) => {
    return parseInt(price).toLocaleString('id-ID');
  };

  const formatDate = (dateStr) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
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

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Berhasil!', 'ID Transaksi telah disalin');
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 via-amber-50 to-orange-50">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-red-900 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-600 font-medium">Memuat detail transaksi...</p>
        </div>
      </div>
    );
  }

  if (!transaction) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 via-amber-50 to-orange-50">
        <div className="text-center">
          <Package className="w-20 h-20 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Transaksi tidak ditemukan</p>
        </div>
      </div>
    );
  }

  const status = statusConfig[transaction.status] || statusConfig.pending;
  const StatusIcon = status.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-amber-50 to-orange-50 pb-20">
      
      {/* Decorative Background */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-900 rounded-full filter blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-900 rounded-full filter blur-3xl"></div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-12 relative">
        
        {/* Header */}
        <button
          onClick={() => navigate('/transactions')}
          className="flex items-center gap-2 text-gray-600 hover:text-red-900 transition mb-8 group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-semibold">Kembali ke Riwayat</span>
        </button>

        {/* Status Banner */}
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-6 border-2 border-red-100">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <Package className="w-6 h-6 text-red-900" />
                <h1 className="text-2xl font-bold text-gray-900">Detail Transaksi</h1>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-600 font-medium">{transaction.orderId}</span>
                <button
                  onClick={() => copyToClipboard(transaction.orderId)}
                  className="p-1 hover:bg-gray-100 rounded transition"
                  title="Salin ID"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-green-600" />
                  ) : (
                    <Copy className="w-4 h-4 text-gray-400" />
                  )}
                </button>
              </div>
            </div>

            <div className="text-right">
              <div className="flex items-center gap-2 justify-end mb-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-600">{formatDate(transaction.createdAt)}</span>
              </div>
              <div 
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm shadow-lg"
                style={{
                  backgroundColor: `rgba(${
                    status.color === 'green' ? '34, 197, 94' : 
                    status.color === 'blue' ? '59, 130, 246' :
                    status.color === 'orange' ? '249, 115, 22' :
                    status.color === 'purple' ? '168, 85, 247' :
                    status.color === 'red' ? '239, 68, 68' :
                    status.color === 'indigo' ? '99, 102, 241' : '107, 114, 128'
                  }, 0.15)`,
                  color: `rgb(${
                    status.color === 'green' ? '21, 128, 61' : 
                    status.color === 'blue' ? '29, 78, 216' :
                    status.color === 'orange' ? '194, 65, 12' :
                    status.color === 'purple' ? '126, 34, 206' :
                    status.color === 'red' ? '185, 28, 28' :
                    status.color === 'indigo' ? '67, 56, 202' : '55, 65, 81'
                  })`,
                  borderWidth: '2px',
                  borderColor: `rgba(${
                    status.color === 'green' ? '34, 197, 94' : 
                    status.color === 'blue' ? '59, 130, 246' :
                    status.color === 'orange' ? '249, 115, 22' :
                    status.color === 'purple' ? '168, 85, 247' :
                    status.color === 'red' ? '239, 68, 68' :
                    status.color === 'indigo' ? '99, 102, 241' : '107, 114, 128'
                  }, 0.4)`
                }}
              >
                <StatusIcon className="w-5 h-5" />
                {status.label}
              </div>
              <p className="text-sm text-gray-600 mt-2">{status.description}</p>
            </div>
          </div>

          {/* Tracking Number */}
          {transaction.trackingNumber && transaction.status === 'shipping' && (
            <div className="bg-purple-50 border-2 border-purple-200 rounded-xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Truck className="w-5 h-5 text-purple-600" />
                <div>
                  <p className="text-sm font-semibold text-purple-900">Nomor Resi</p>
                  <p className="text-lg font-bold text-purple-700">{transaction.trackingNumber}</p>
                </div>
              </div>
              <button
                onClick={() => copyToClipboard(transaction.trackingNumber)}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-semibold text-sm"
              >
                Salin Resi
              </button>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          
          {/* Left Column - Products */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Products List */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Package className="w-5 h-5 text-red-900" />
                Produk ({transaction.items.length})
              </h2>

              <div className="space-y-4">
                {transaction.items.map((item, index) => (
                  <div key={index} className="flex gap-4 p-4 bg-gradient-to-r from-red-50 to-amber-50 rounded-xl border border-red-100">
                    <div className="w-20 h-20 bg-white rounded-lg overflow-hidden flex-shrink-0 border-2 border-red-100">
                      <img
                        src={getImageUrl(item.foto)}
                        alt={item.nama || item.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/150x150/7f1d1d/ffffff?text=Batik';
                        }}
                      />
                    </div>

                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 mb-1">
                        {item.nama || item.name || 'Produk'}
                      </h3>
                      {item.size && (
                        <p className="text-sm text-gray-600 mb-2">
                          Ukuran: <span className="font-semibold text-red-900">{item.size}</span>
                        </p>
                      )}
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">
                          Jumlah: <span className="font-semibold text-gray-900">{item.quantity || 1}</span>
                        </span>
                        <span className="text-lg font-bold text-red-900">
                          Rp {formatPrice(item.harga || item.price || 0)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Address */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-red-900" />
                Alamat Pengiriman
              </h2>

              <div className="bg-gradient-to-br from-red-50 to-amber-50 rounded-xl p-4 border-2 border-red-100">
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <User className="w-5 h-5 text-red-900 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-gray-600">Penerima</p>
                      <p className="font-bold text-gray-900">{transaction.name || '-'}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-red-900 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-gray-600">Telepon</p>
                      <p className="font-semibold text-gray-900">{transaction.phone || '-'}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-red-900 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      <p className="font-semibold text-gray-900">{transaction.email || '-'}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-red-900 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-gray-600">Alamat Lengkap</p>
                      <p className="text-gray-900 leading-relaxed">
                        {transaction.address || '-'}
                      </p>
                      <p className="text-gray-900 mt-1">
                        {transaction.city || '-'} - {transaction.postalCode || '-'}
                      </p>
                    </div>
                  </div>

                  {transaction.notes && (
                    <div className="flex items-start gap-3 pt-3 border-t border-red-200">
                      <FileText className="w-5 h-5 text-red-900 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm text-gray-600">Catatan</p>
                        <p className="text-gray-900 italic">"{transaction.notes}"</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Summary */}
          <div className="lg:col-span-1">
            
            {/* Payment & Shipping Info */}
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border-2 border-gray-100">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Informasi Pembayaran</h2>
              
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <CreditCard className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="text-xs text-blue-700">Metode Pembayaran</p>
                    <p className="font-semibold text-blue-900">{transaction.paymentMethod}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg border border-purple-200">
                  <Truck className="w-5 h-5 text-purple-600" />
                  <div>
                    <p className="text-xs text-purple-700">Metode Pengiriman</p>
                    <p className="font-semibold text-purple-900">{transaction.shippingMethod}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Price Summary */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-gray-100 sticky top-24">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Ringkasan Pembayaran</h2>
              
              <div className="space-y-3 mb-4 pb-4 border-b border-gray-200">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal ({transaction.totalItems} item)</span>
                  <span className="font-semibold">Rp {formatPrice(transaction.totalAmount)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Ongkos Kirim</span>
                  <span className="text-green-600 font-semibold">Termasuk</span>
                </div>
              </div>

              <div className="flex justify-between items-center mb-6 pb-6 border-b border-gray-200">
                <span className="text-lg font-bold text-gray-900">Total</span>
                <span className="text-2xl font-bold text-red-900">
                  Rp {formatPrice(transaction.totalAmount)}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <button
                  onClick={() => window.print()}
                  className="w-full py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition flex items-center justify-center gap-2"
                >
                  <Download className="w-5 h-5" />
                  Cetak Invoice
                </button>

                {transaction.status === 'pending' && (
                  <button
                    className="w-full py-3 bg-gradient-to-r from-red-900 to-amber-900 text-white font-bold rounded-xl hover:from-red-800 hover:to-amber-800 transition shadow-lg"
                  >
                    Bayar Sekarang
                  </button>
                )}

                {transaction.status === 'completed' && (
                  <button
                    onClick={() => navigate('/shop')}
                    className="w-full py-3 bg-gradient-to-r from-red-900 to-amber-900 text-white font-bold rounded-xl hover:from-red-800 hover:to-amber-800 transition shadow-lg"
                  >
                    Belanja Lagi
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}