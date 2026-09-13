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
  Download,
  ArrowRight,
  LogOut,
  ShoppingBag
} from 'lucide-react';
import { useToast } from '../components/ToastContext';
import api, { getImageUrl } from '../services/api';
import logo from '../assets/batiksekarniti.png';

// ─── Confirm Dialog ─────────────────────────────────
const ConfirmDialog = ({ title, message, confirmLabel, danger, onConfirm, onCancel }) => (
  <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
    <div className="bg-[#FDFBF7] rounded-[2rem] max-w-sm w-full p-8 shadow-2xl border border-white/50 transform transition-all scale-100">
      <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-6 shadow-inner ${danger ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
        {danger ? <AlertCircle className="w-7 h-7" /> : <Package className="w-7 h-7" />}
      </div>
      <h3 className="text-xl font-black text-gray-900 mb-3 uppercase tracking-widest leading-tight">{title}</h3>
      <p className="text-sm font-medium text-gray-500 mb-8 leading-relaxed whitespace-pre-line">{message}</p>
      <div className="flex gap-3">
        <button onClick={onCancel}
          className="flex-1 px-4 py-3 border-2 border-gray-200 bg-white/50 text-gray-700 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-white transition-all">
          Batal
        </button>
        <button onClick={onConfirm}
          className={`flex-1 px-4 py-3 text-white rounded-xl font-bold text-xs uppercase tracking-widest transition-all shadow-lg ${danger ? 'bg-gradient-to-r from-[#C62828] to-red-600 hover:to-red-700 hover:shadow-red-500/30' : 'bg-gradient-to-r from-green-600 to-green-700 hover:to-green-800 hover:shadow-green-500/30'}`}>
          {confirmLabel}
        </button>
      </div>
    </div>
  </div>
);

export default function TransactionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [transaction, setTransaction] = useState(null);
  const [copied, setCopied] = useState(false);
  const [confirm, setConfirm] = useState(null);

  const statusConfig = {
    tertunda: {
      label: 'Menunggu Konfirmasi',
      color: 'bg-orange-50 text-orange-600 border-orange-100',
      icon: Clock,
      description: 'Pesanan Anda sedang diverifikasi admin'
    },
    dibayar: {
      label: 'Sudah Dibayar',
      color: 'bg-blue-50 text-blue-600 border-blue-100',
      icon: CreditCard,
      description: 'Pembayaran telah diterima, pesanan sedang diproses'
    },
    diproses: {
      label: 'Sedang Diproses',
      color: 'bg-indigo-50 text-indigo-600 border-indigo-100',
      icon: Package,
      description: 'Pesanan Anda sedang disiapkan'
    },
    dikirim: {
      label: 'Dalam Pengiriman',
      color: 'bg-purple-50 text-purple-600 border-purple-100',
      icon: Truck,
      description: 'Pesanan dalam perjalanan ke alamat Anda'
    },
    selesai: {
      label: 'Selesai',
      color: 'bg-green-50 text-green-600 border-green-100',
      icon: CheckCircle,
      description: 'Pesanan telah selesai'
    },
    dibatalkan: {
      label: 'Dibatalkan',
      color: 'bg-red-50 text-red-600 border-red-100',
      icon: XCircle,
      description: 'Pesanan telah dibatalkan'
    },
    gagal: {
      label: 'Gagal',
      color: 'bg-red-50 text-red-600 border-red-100',
      icon: AlertCircle,
      description: 'Terjadi kesalahan pada pesanan'
    },
    // Backward compat
    pending: { label: 'Menunggu', color: 'bg-orange-50 text-orange-600 border-orange-100', icon: Clock, description: 'Menunggu konfirmasi' },
    paid: { label: 'Dibayar', color: 'bg-blue-50 text-blue-600 border-blue-100', icon: CreditCard, description: 'Pembayaran diterima' },
  };

  useEffect(() => {
    loadTransactionDetail();
  }, [id]);

  const loadTransactionDetail = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) { navigate('/login'); return; }

      // ✅ Gunakan endpoint baru /orders/my-orders yang sudah dioptimasi untuk 3NF
      const response = await api.get('/orders/my-orders');
      const ordersData = response.data.data || [];
      const foundTransaction = ordersData.find(order => order.id?.toString() === id);

      if (!foundTransaction) {
        toast.error('Tidak Ditemukan', 'Transaksi tidak ditemukan');
        navigate('/transactions');
        return;
      }

      setTransaction(mapOrderToTransaction(foundTransaction));
    } catch (err) {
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
      orderId: order.kode_pesanan || order.orderId || 'N/A',
      createdAt: order.dibuat_pada || order.created_at || new Date().toISOString(),
      status: order.status_pesanan || order.status || 'tertunda',
      totalAmount: parseInt(order.total_price || 0),
      totalItems: order.total_items || items.length,
      items: items,
      paymentMethod: order.metode_pembayaran || order.payment_method || 'Belum dipilih',
      shippingMethod: order.metode_pengiriman || order.shipping_method || 'Belum dipilih',
      name: order.penerima_snapshot || order.name || '',
      phone: order.telepon_snapshot || order.phone || '',
      email: order.email || '',
      address: order.alamat_lengkap_snapshot || order.address || '',
      city: order.city || '',
      postalCode: order.postal_code || '',
      notes: order.notes || '',
      trackingNumber: order.tracking_number || order.nomor_resi || null
    };
  };

  const formatPrice = (price) => parseInt(price).toLocaleString('id-ID');

  const formatDate = (dateStr) => {
    try {
      return new Date(dateStr).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Tanggal tidak tersedia';
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Berhasil!', 'ID Transaksi telah disalin');
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-red-900 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!transaction) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">Transaksi tidak ditemukan</p>
        </div>
      </div>
    );
  }

  const status = statusConfig[transaction.status] || statusConfig.pending;

  return (
    <div className="min-h-screen bg-[#FFFFFF] pb-20 pt-24 md:pt-32 selection:bg-[#8B1E1E]/10 selection:text-[#8B1E1E]">
      {/* ─── PRINT ONLY INVOICE SECTION (Hidden on screen) ───────────────── */}
      <div className="hidden print:block p-8 bg-white min-h-screen text-gray-900 font-inter">
        {/* Invoice Header */}
        <div className="flex justify-between items-start border-b-2 border-gray-900 pb-8 mb-8">
          <div>
            <img src={logo} alt="Batik Sekarniti" className="h-14 w-auto object-contain" />
            <div className="mt-4 text-[10px] text-gray-500 max-w-xs leading-relaxed font-bold uppercase tracking-tight">
              Temanggal,<br/>
              Wijimulyo,<br/>
              Kulon Progo.<br/><br/>
              Yogyakarta, Indonesia<br/>
              WhatsApp: -<br/>
              Instagram: -
            </div>
          </div>
          <div className="text-right">
            <h2 className="text-2xl font-black italic text-gray-900 uppercase tracking-wider mb-2">Invoice</h2>
            <div className="space-y-1">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">No. Pesanan</p>
              <p className="text-lg font-black text-[#8B1E1E]">#{transaction.orderId}</p>
              <p className="text-[10px] font-medium text-gray-500 mt-2">{formatDate(transaction.createdAt)}</p>
            </div>
          </div>
        </div>

        {/* Shipping & Payment Info Row */}
        <div className="grid grid-cols-2 gap-12 mb-10">
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 border-b border-gray-100 pb-1">Tujuan Pengiriman</h3>
            <p className="text-sm font-black text-gray-900 mb-1">{transaction.name}</p>
            <p className="text-xs font-bold text-gray-700 mb-2">{transaction.phone}</p>
            <p className="text-xs text-gray-500 leading-relaxed italic">{transaction.address}</p>
          </div>
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 border-b border-gray-100 pb-1">Info Pembayaran</h3>
            <div className="space-y-2">
               <div className="flex justify-between text-xs">
                  <span className="text-gray-500">Metode</span>
                  <span className="font-bold text-gray-900">{transaction.paymentMethod}</span>
               </div>
               <div className="flex justify-between text-xs">
                  <span className="text-gray-500">Status</span>
                  <span className="font-bold text-green-600 uppercase tracking-tighter italic">{status.label}</span>
               </div>
               <div className="flex justify-between text-xs pt-2 border-t border-gray-50">
                  <span className="text-gray-500">Kurir</span>
                  <span className="font-bold text-gray-900">{transaction.shippingMethod}</span>
               </div>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="mb-10">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b-2 border-gray-900 text-[10px] font-black uppercase tracking-widest text-gray-400">
                <th className="py-3 px-2">Produk</th>
                <th className="py-3 px-2 text-center">Ukuran</th>
                <th className="py-3 px-2 text-center">Qty</th>
                <th className="py-3 px-2 text-right font-serif">Harga</th>
                <th className="py-3 px-2 text-right font-serif">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {transaction.items.map((item, idx) => (
                <tr key={idx} className="text-sm">
                  <td className="py-4 px-2">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded bg-gray-50 overflow-hidden flex-shrink-0 border border-gray-100">
                        <img src={getImageUrl(item.foto)} alt="" className="w-full h-full object-cover" />
                      </div>
                      <span className="font-bold text-gray-900">{item.nama || item.name}</span>
                    </div>
                  </td>
                  <td className="py-4 px-2 text-center font-bold text-gray-600">{item.size || '-'}</td>
                  <td className="py-4 px-2 text-center font-bold">{item.quantity || 1}</td>
                  <td className="py-4 px-2 text-right font-serif font-bold">Rp {formatPrice(item.harga || item.price)}</td>
                  <td className="py-4 px-2 text-right font-serif font-bold">Rp {formatPrice((item.harga || item.price) * (item.quantity || 1))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer Summary */}
        <div className="flex justify-end">
          <div className="w-64 space-y-3">
            {(() => {
                const shipping = 50000;
                const subtotal = Math.max(0, transaction.totalAmount - shipping);
                return (
                  <>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500 font-bold uppercase tracking-widest">Subtotal</span>
                      <span className="font-bold text-gray-900">Rp {formatPrice(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500 font-bold uppercase tracking-widest">Ongkir (Flat)</span>
                      <span className="font-bold text-gray-900">Rp {formatPrice(shipping)}</span>
                    </div>
                    <div className="flex justify-between items-center py-4 border-y-2 border-gray-900 mt-4">
                      <span className="text-xs font-black uppercase tracking-[0.3em] text-gray-400">Total Akhir</span>
                      <span className="text-2xl font-black text-[#8B1E1E] font-serif italic">Rp {formatPrice(transaction.totalAmount)}</span>
                    </div>
                  </>
                );
            })()}
          </div>
        </div>

        {/* Invoice Footer Note */}
        <div className="mt-20 text-center border-t border-gray-100 pt-8 opacity-50">
           <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-gray-400 mb-2 italic">Terima Kasih Atas Kepercayaan Anda</p>
           <p className="text-[8px] font-medium text-gray-400">Invoice ini sah dan diproses secara otomatis oleh sistem Batik Sekarniti.</p>
        </div>
      </div>

      {/* ─── WEB INTERFACE SECTION (Hidden on print) ────────────────── */}
      {confirm && (
        <ConfirmDialog
          title={confirm.title}
          message={confirm.message}
          confirmLabel={confirm.confirmLabel}
          danger={confirm.danger}
          onConfirm={confirm.onConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 print:hidden">
        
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
            {/* Navigation */}
            <button
              onClick={() => navigate('/transactions')}
              className="flex items-center gap-2 text-gray-500 hover:text-gray-800 transition-colors mb-2 group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span className="text-sm font-medium">Kembali ke Riwayat</span>
            </button>

            {/* Top Header Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 text-xs text-gray-400 font-medium font-inter">
                    <Calendar className="w-3 h-3" />
                    <span>{formatDate(transaction.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl font-bold text-gray-900">Pesanan #{transaction.orderId}</h1>
                    <button
                      onClick={() => copyToClipboard(transaction.orderId)}
                      className="p-1 hover:bg-gray-100 rounded transition-colors"
                    >
                      {copied ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3 text-gray-300" />}
                    </button>
                  </div>
                </div>
                <div className="flex flex-col md:items-end gap-2">
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold border uppercase tracking-wider ${status.color}`}>
                    <status.icon className="w-3 h-3" />
                    <span>{status.label}</span>
                  </div>
                </div>
              </div>

              {transaction.trackingNumber && transaction.status === 'shipping' && (
                <div className="mt-6 flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white rounded-md shadow-sm">
                      <Truck className="w-5 h-5 text-red-800" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold mb-1">Nomor Resi</p>
                      <p className="text-sm font-bold text-gray-900">{transaction.trackingNumber}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => copyToClipboard(transaction.trackingNumber)}
                    className="text-xs text-red-800 font-bold hover:underline"
                  >
                    Salin Resi
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              
              {/* Main Content - Left 2 Columns */}
              <div className="xl:col-span-2 space-y-6">
                
                {/* Product List Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-4 border-b border-gray-50 bg-gray-50/50">
                    <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                      <Package className="w-4 h-4 text-gray-400" />
                      Produk Dipesan
                    </h2>
                  </div>
                  <div className="divide-y divide-gray-50">
                    {transaction.items.map((item, idx) => (
                      <div key={idx} className="p-4 flex gap-4">
                        <div className="w-20 h-20 bg-gray-50 rounded-lg border border-gray-100 overflow-hidden flex-shrink-0">
                          <img
                            src={getImageUrl(item.foto)}
                            alt={item.nama || item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 flex flex-col justify-between py-1">
                          <div>
                            <h3 className="text-sm font-bold text-gray-900 leading-snug mb-1">{item.nama || item.name || 'Produk'}</h3>
                            <div className="flex gap-4 text-xs text-gray-500 font-medium font-inter">
                              {item.size && (
                                <span className="flex items-center gap-1.5">
                                  Size: <span className="text-gray-900">{item.size}</span>
                                </span>
                              )}
                              <span className="flex items-center gap-1.5">
                                Qty: <span className="text-gray-900">{item.quantity || 1}</span>
                              </span>
                            </div>
                          </div>
                          <div className="text-sm font-bold text-red-800">
                            Rp {formatPrice(item.harga || item.price || 0)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Shipping Info Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-4 border-b border-gray-50 bg-gray-50/50">
                    <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      Informasi Pengiriman
                    </h2>
                  </div>
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
                      <div>
                        <label className="text-[10px] uppercase text-gray-400 font-bold mb-1.5 block">Penerima</label>
                        <p className="text-sm font-bold text-gray-900">{transaction.name || '-'}</p>
                        <div className="flex items-center gap-2 text-[13px] text-gray-500 mt-1 font-inter">
                          <Phone className="w-3.5 h-3.5" />
                          <span>{transaction.phone || '-'}</span>
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] uppercase text-gray-400 font-bold mb-1.5 block">Alamat Pengiriman</label>
                        <div className="text-[13px] text-gray-600 leading-relaxed italic font-inter font-light">
                          {transaction.address || '-'}, {transaction.city || '-'}, {transaction.postalCode || '-'}
                        </div>
                      </div>
                    </div>

                    {transaction.notes && (
                      <div className="pt-6 border-t border-gray-50">
                        <label className="text-[10px] uppercase text-gray-400 font-bold mb-2 block">Catatan Pesanan</label>
                        <div className="p-4 bg-gray-50 rounded-lg text-xs text-gray-600 border-l-2 border-red-800 italic font-inter">
                           "{transaction.notes}"
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column - Summary & Actions */}
              <div className="space-y-6">
                
                {/* Summary Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-4 border-b border-gray-50 bg-gray-50/50">
                    <h2 className="text-sm font-bold text-gray-900">Ringkasan Pembayaran</h2>
                  </div>
                  <div className="p-6 space-y-4">
                    {(() => {
                      const shipping = 50000;
                      // Subtotal adalah total dikurangi ongkir flat, atau 0 jika total lebih kecil dari ongkir (untuk pesanan lama)
                      const subtotal = Math.max(0, transaction.totalAmount - shipping);
                      
                      return (
                        <>
                          <div className="flex justify-between text-xs text-gray-500 font-medium font-inter">
                            <span>Subtotal</span>
                            <span className="text-gray-900 font-bold">Rp {formatPrice(subtotal)}</span>
                          </div>
                          <div className="flex justify-between text-xs text-gray-500 font-medium font-inter">
                            <span>Ongkos Kirim</span>
                            <span className="text-gray-900 font-bold">Rp {formatPrice(shipping)}</span>
                          </div>
                        </>
                      );
                    })()}
                    <div className="pt-4 border-t border-gray-50 flex justify-between items-end">
                      <div className="text-[10px] text-gray-400 font-bold uppercase">Total</div>
                      <div className="text-xl font-bold text-red-800 leading-none">Rp {formatPrice(transaction.totalAmount)}</div>
                    </div>
                  </div>
                </div>

                {/* Methods Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-6">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-red-50 rounded-lg">
                      <CreditCard className="w-4 h-4 text-red-800" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase text-gray-400 font-bold mb-0.5">Pembayaran</p>
                      <p className="text-xs font-bold text-gray-900">{transaction.paymentMethod}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-red-50 rounded-lg">
                      <Truck className="w-4 h-4 text-red-800" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase text-gray-400 font-bold mb-0.5">Pengiriman</p>
                      <p className="text-xs font-bold text-gray-900">{transaction.shippingMethod}</p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-3">
                  {transaction.status === 'dikirim' && (
                    <button
                      onClick={() => {
                        setConfirm({
                          title: 'Konfirmasi Selesai',
                          message: 'Apakah Anda yakin pesanan telah diterima dengan baik?',
                          confirmLabel: 'Yakin',
                          danger: false,
                          onConfirm: async () => {
                            setConfirm(null);
                            try {
                              const token = localStorage.getItem('token');
                              await api.put(`/orders/${transaction.id}/complete`, {}, {
                                headers: { Authorization: `Bearer ${token}` }
                              });
                              toast.success('Berhasil', 'Pesanan telah diterima!');
                              loadTransactionDetail();
                            } catch {
                              toast.error('Gagal', 'Terjadi kesalahan.');
                            }
                          }
                        });
                      }}
                      className="w-full py-3 px-4 bg-red-800 text-white rounded-lg text-sm font-bold shadow-md shadow-red-800/20 hover:bg-black transition-all"
                    >
                      Konfirmasi Selesai
                    </button>
                  )}

                  <button
                    onClick={() => window.print()}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-white border border-gray-200 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors shadow-sm"
                  >
                    <Download className="w-4 h-4 text-gray-400" />
                    Unduh Invoice
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
