import React, { useState, useEffect } from 'react';
import {
  ArrowLeft, Package, Clock, CheckCircle, XCircle,
  Truck, CreditCard, MapPin, FileText, Download, Check, Copy, AlertCircle, RefreshCw
} from 'lucide-react';
import api, { getImageUrl } from '../../services/api';
import { useToast } from '../../components/ToastContext';
import logo from '../../assets/batiksekarniti.png';

// ─── Confirm Dialog ─────────────────────────────────
const ConfirmDialog = ({ title, message, confirmLabel, danger, onConfirm, onCancel }) => (
  <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
    <div className="bg-[#FDFBF7] rounded-[2rem] max-w-sm w-full p-8 shadow-2xl border border-white/50 transform transition-all scale-100">
      <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-6 shadow-inner ${danger ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
        {danger ? <AlertCircle className="w-7 h-7" /> : <Package className="w-7 h-7" />}
      </div>
      <h3 className="text-xl font-black text-gray-900 mb-3 uppercase tracking-widest">{title}</h3>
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

export default function OrderDetail({ transactionId, onBack }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [transaction, setTransaction] = useState(null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [showTrackingInput, setShowTrackingInput] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [shippingMethod, setShippingMethod] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [printMode, setPrintMode] = useState('nota'); // 'nota' | 'pengiriman'

  const statusConfig = {
    tertunda: { label: 'Menunggu', bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200', icon: Clock },
    dibayar: { label: 'Dibayar', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', icon: CreditCard },
    diproses: { label: 'Diproses', bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200', icon: Package },
    dikirim: { label: 'Dikirim', bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', icon: Truck },
    selesai: { label: 'Selesai', bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200', icon: CheckCircle },
    dibatalkan: { label: 'Dibatalkan', bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', icon: XCircle },
    gagal: { label: 'Gagal', bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', icon: AlertCircle },
  };

  useEffect(() => {
    loadDetail();
  }, [transactionId]);

  const loadDetail = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const response = await api.get(`/admin/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // ✅ FIX: backend returns { success: true, data: [...] }
      const data = response.data.data || response.data.orders || [];
      const found = data.find(o => o.id?.toString() === transactionId?.toString());
      if (!found) throw new Error("Pesanan tidak ditemukan");

      setTransaction(found);
    } catch (err) {
      setError(err.message || "Gagal memuat pesanan");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (newStatus) => {
    setIsUpdating(true);
    try {
      const token = localStorage.getItem('token');
      await api.put(`/admin/orders/${transactionId}/status`, { status: newStatus }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      await loadDetail();
      toast.success('Berhasil','Status pesanan diperbarui');
    } catch (err) {
      toast.error('Gagal',"Gagal memperbarui status:" + err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const updateTracking = async () => {
    if (!trackingNumber.trim()) {
      toast.warning('Input Kosong',"Nomor resi tidak boleh kosong");
      return;
    }
    if (!shippingMethod.trim()) {
      toast.warning('Input Kosong',"Ekspedisi tidak boleh kosong");
      return;
    }
    setIsUpdating(true);
    try {
      const token = localStorage.getItem('token');
      await api.put(`/admin/orders/${transactionId}/tracking`, { trackingNumber: trackingNumber, shippingMethod: shippingMethod, status: 'shipping' }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowTrackingInput(false);
      await loadDetail();
      toast.success('Berhasil','Nomor resi telah disimpan');
    } catch (err) {
      toast.error('Gagal',"Gagal menyimpan resi:" + err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatPrice = (price) => parseInt(price || 0).toLocaleString('id-ID');

  const formatDate = (dateStr) => {
    try {
      return new Date(dateStr).toLocaleDateString('id-ID', {
        day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
      });
    } catch (e) {
      return '-';
    }
  };

  const handleCetakPengiriman = () => {
    setPrintMode('pengiriman');
    setTimeout(() => {
      window.print();
    }, 100);
  };

  const handleCetakNota = () => {
    setPrintMode('nota');
    setTimeout(() => {
      window.print();
    }, 100);
  };





  if (loading) {
    return (
      <div className="flex justify-center flex-col items-center py-32 bg-white">
        <div className="w-12 h-12 border-2 border-black border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Memuat Detail Pesanan</p>
      </div>
    );
  }

  if (error || !transaction) {
    return (
      <div className="text-center py-20 bg-white border border-gray-100 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)]">
        <AlertCircle className="w-12 h-12 text-[#7A1B1B] mx-auto mb-4" />
        <h3 className="text-lg font-black uppercase tracking-widest text-black mb-2">Gagal Memuat Detail</h3>
        <p className="text-sm font-medium text-gray-500 mb-6">{error}</p>
        <button onClick={onBack} className="px-8 py-3 bg-black text-white text-xs font-bold uppercase tracking-widest hover:bg-[#7A1B1B] transition-colors">
          Kembali
        </button>
      </div>
    );
  }

  const items = typeof transaction.items === 'string' ? JSON.parse(transaction.items) : (transaction.items || []);
  const status = statusConfig[transaction.status] || statusConfig.tertunda;

  return (
    <div className="bg-white border border-gray-100 shadow-[0_8px_32px_rgba(0,0,0,0.08)] rounded-3xl overflow-hidden font-sans relative">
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
      
      {/* ─── WEB INTERFACE SECTION (Hidden on print) ────────────────── */}
      <div className="print:hidden">
      {/* Header */}
      <div className="p-4 sm:p-6 md:p-10 border-b border-white/40 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/40">
        <div className="flex flex-col items-start gap-5">
          <button onClick={onBack} className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] text-gray-500 hover:text-black transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Kembali
          </button>
          <div className="space-y-1">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em] mb-1">Receipt ID</p>
            <h1 className="text-xl md:text-3xl font-black text-black tracking-tight uppercase">{transaction.order_id}</h1>
          </div>
        </div>
 
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <button onClick={handleCetakPengiriman} className="print:hidden flex items-center justify-center gap-2 px-6 py-3.5 bg-white border border-gray-900 text-gray-900 rounded-2xl shadow-sm hover:bg-gray-50 transition-all text-[10px] font-black uppercase tracking-widest active:scale-95">
            <Truck className="w-4 h-4" /> Cetak Pengiriman
          </button>
          <button onClick={handleCetakNota} className="print:hidden flex items-center justify-center gap-2 px-6 py-3.5 bg-gray-900 text-white rounded-2xl shadow-lg hover:bg-[#C62828] transition-all text-[10px] font-black uppercase tracking-widest active:scale-95">
            <Download className="w-4 h-4" /> Cetak Nota
          </button>
          <div className={`px-6 py-3 rounded-2xl flex items-center justify-center gap-3 border shadow-sm ${status.bg} ${status.text} ${status.border}`}>
            <status.icon className="w-4 h-4" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">{status.label}</span>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-8 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-12">

        {/* Left Col */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-8">

          {/* Customer & Shipping Details */}
          <div className="bg-white/50 rounded-3xl p-6 md:p-8 border border-white/60 shadow-sm relative overflow-hidden">
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-6 flex items-center gap-2 pb-3 border-b border-white/60">
              <MapPin className="w-4 h-4 text-[#C62828]" /> Informasi Pengiriman
            </h3>
            <div className="grid sm:grid-cols-2 gap-8 text-sm relative z-10">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Penerima</p>
                <p className="font-bold text-black text-base">{transaction.penerima_snapshot || transaction.name || '-'}</p>
                <p className="text-gray-500 font-medium mt-1">{transaction.telepon_snapshot || transaction.phone || '-'}</p>
                <p className="text-gray-500 font-medium">{transaction.email}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Alamat Tujuan</p>
                <p className="font-medium text-black leading-relaxed">{transaction.alamat_lengkap_snapshot || transaction.address || '-'}</p>
                <p className="text-gray-500 font-medium mt-1">{transaction.city || ''} {transaction.postal_code || ''}</p>
                {transaction.catatan && (
                  <div className="mt-3 p-3 bg-gray-50 border border-gray-100 text-sm italic text-gray-600">
                    <span className="font-semibold non-italic text-black mr-1">Catatan:</span>"{transaction.catatan}"</div>
                )}
              </div>
            </div>

            {transaction.trackingNumber || transaction.tracking_number ? (
              <div className="mt-8 pt-6 border-t border-white/60 flex items-center justify-between bg-white/40 rounded-2xl p-5 border border-white">
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-gray-500 mb-1">Resi Pengiriman</p>
                  {(transaction.shippingMethod || transaction.shipping_method) && (
                    <span className="text-xs text-[#C62828] font-bold uppercase tracking-wide bg-red-50/80 px-2 py-0.5 rounded-md border border-red-100">
                      Ekspedisi: {transaction.shippingMethod || transaction.shipping_method}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-black text-lg text-[#C62828] bg-white px-5 py-2 rounded-xl border border-white shadow-sm">
                    {transaction.trackingNumber || transaction.tracking_number}
                  </span>
                </div>
              </div>
            ) : null}
          </div>

          {/* Items */}
          <div className="bg-white/50 rounded-3xl p-6 md:p-8 border border-white/60 shadow-sm">
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-6 flex items-center gap-2 pb-3 border-b border-white/60">
              <Package className="w-4 h-4 text-[#C62828]" /> Daftar Produk
            </h3>
            <div className="space-y-4">
              {items.map((item, idx) => (
                <div key={idx} className="flex gap-6 p-4 rounded-2xl border border-white/80 bg-white/60 shadow-sm group hover:shadow-md hover:bg-white/80 transition-all">
                  <div className="w-20 h-24 bg-white rounded-xl shadow-sm border border-gray-100 flex-shrink-0 overflow-hidden">
                    <img src={getImageUrl(item.foto_utama || item.foto || item.image)} alt={item.nama_produk_snapshot || item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="flex-1 py-1">
                    <h4 className="font-bold text-black uppercase tracking-wide mb-1">{item.nama_produk_snapshot || item.name || item.nama}</h4>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">
                      Size: <span className="text-black font-black bg-gray-100 px-2 py-0.5 rounded-md">{item.ukuran_snapshot || item.size || item.ukuran || '-'}</span> | Qty: <span className="text-black font-black">{item.kuantitas || item.quantity || item.jumlah}</span>
                    </p>
                    <p className="text-base font-black text-[#7A1B1B]">Rp {formatPrice(item.harga_satuan_saat_beli || item.price || item.harga)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-8">

          {/* Payment Summary */}
          <div className="bg-gradient-to-br from-gray-900 to-black rounded-3xl text-white p-8 shadow-2xl relative overflow-hidden border border-gray-700">
            <div className="absolute -right-6 -bottom-6 text-white/5 rotate-12 pointer-events-none">
              <CreditCard className="w-48 h-48" />
            </div>

            <h3 className="text-xs font-black uppercase tracking-widest mb-6 flex items-center gap-2 text-gray-400 border-b border-gray-800 pb-4 relative z-10">
              <CreditCard className="w-4 h-4 text-[#C62828]" /> Ringkasan Pembayaran
            </h3>
            <div className="space-y-4 mb-6 pb-6 border-b border-gray-800 text-sm font-medium relative z-10">
              <div className="flex justify-between text-gray-400">
                <span>Total Produk</span>
                <span className="text-white">Rp {formatPrice(Math.max(0, (transaction.totalAmount || transaction.total_price) - 50000))}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Ongkos Kirim</span>
                <span className="text-white">Rp 50.000</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Metode Pembayaran</span>
                <span className="text-white text-right">{transaction.payment_method || 'Transfer Bank Manual'}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Tanggal</span>
                <span className="text-white text-right">{formatDate(transaction.created_at || transaction.createdAt)}</span>
              </div>
            </div>
            <div className="flex justify-between items-end relative z-10">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Total Bayar</span>
              <span className="text-2xl font-black text-white">Rp {formatPrice(transaction.totalAmount || transaction.total_price)}</span>
            </div>
          </div>

          {/* Payment Proof Viewer */}
          <div className="bg-white/50 rounded-3xl p-6 md:p-8 border border-white/60 shadow-sm">
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-6 flex items-center gap-2 pb-3 border-b border-white/60">
              <FileText className="w-4 h-4 text-[#C62828]" /> Bukti Transfer
            </h3>
            {transaction.payment_proof ? (
              <div
                className="border border-white/80 bg-white/60 rounded-2xl relative group cursor-pointer overflow-hidden p-3 shadow-inner" onClick={() => window.open(getImageUrl(transaction.payment_proof), '_blank')}
              >
                <img src={getImageUrl(transaction.payment_proof)} alt="Bukti Transfer" className="w-full h-48 object-contain bg-white shadow-sm" />
                <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <div className="text-white flex items-center gap-2 font-bold text-xs uppercase tracking-widest bg-black px-6 py-3 border border-white/20">
                    <Download className="w-4 h-4" /> Lihat Ukuran Penuh
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-12 px-6 text-center bg-white/40 rounded-2xl border border-dashed border-gray-300">
                <FileText className="w-8 h-8 text-gray-300 mx-auto mb-3" />
                <p className="text-sm font-black text-gray-700 mb-1">Bukti Belum Tersedia</p>
                <p className="text-xs text-gray-500 font-medium">Menunggu pelanggan mengunggah bukti transfer manual.</p>
              </div>
            )}
          </div>

          {/* Admin Actions */}
          <div className="bg-white/70 backdrop-blur-xl border border-white/60 rounded-3xl p-6 md:p-8 shadow-lg relative overflow-hidden">

            {transaction.status === 'tertunda' || transaction.status === 'dibayar' ? (
              <div className="absolute top-0 right-0 bg-gradient-to-l from-[#C62828] to-red-600 text-white text-[10px] font-black px-4 py-1.5 uppercase tracking-widest rounded-bl-xl shadow-sm">Membutuhkan Aksi</div>
            ) : null}

            <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-6">Tindakan Admin</h3>

            {isUpdating ? (
              <div className="py-6 flex flex-col justify-center items-center gap-3">
                <RefreshCw className="w-6 h-6 animate-spin text-black" />
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Memperbarui...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {(transaction.status === 'tertunda' || transaction.status === 'dibayar') && (
                  <div className="flex flex-col gap-3">
                    <button
                      onClick={() => updateStatus('diproses')}
                      className="w-full py-4 bg-gradient-to-r from-green-500 to-green-600 shadow-[0_4px_14px_rgba(34,197,94,0.3)] hover:shadow-[0_6px_20px_rgba(34,197,94,0.4)] text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all flex justify-center items-center gap-2 border border-green-400 active:scale-95 hover:-translate-y-0.5">
                      <CheckCircle className="w-4 h-4" /> Verifikasi & Proses
                    </button>
                    <button
                      onClick={() => {
                        setConfirm({
                          title: 'Batalkan Pesanan',
                          message: `Yakin ingin membatalkan pesanan ini?\nTindakan ini tidak dapat dibatalkan.`,
                          confirmLabel: 'Batalkan',
                          danger: true,
                          onConfirm: () => {
                            setConfirm(null);
                            updateStatus('dibatalkan');
                          }
                        });
                      }}
                      className="w-full py-3 bg-white border border-red-200 shadow-sm text-red-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-red-50 hover:border-red-300 transition-all flex justify-center items-center gap-2 active:scale-95">
                      <XCircle className="w-4 h-4" /> Tolak Pesanan
                    </button>
                  </div>
                )}

                {transaction.status === 'diproses' && (
                  <>
                    {!showTrackingInput ? (
                      <button
                        onClick={() => setShowTrackingInput(true)}
                        className="w-full py-4 bg-gradient-to-r from-gray-900 to-black shadow-[0_4px_14px_rgba(0,0,0,0.3)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.4)] text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all hover:from-[#C62828] hover:to-red-900 flex justify-center items-center gap-2 border border-gray-700 active:scale-95 hover:-translate-y-0.5">
                        <Truck className="w-4 h-4" /> Input Nomor Resi
                      </button>
                    ) : (
                      <div className="bg-white/50 backdrop-blur-md p-5 border border-white/80 rounded-2xl shadow-sm space-y-4">
                        <div className="space-y-3">
                          <div>
                            <label className="block text-xs font-black text-gray-500 uppercase tracking-widest mb-1.5">Ekspedisi (Kurir)</label>
                            <input
                              type="text" placeholder="Contoh: JNE, J&T, SiCepat" value={shippingMethod}
                              onChange={(e) => setShippingMethod(e.target.value)}
                              className="w-full px-4 py-3 border border-gray-200 focus:border-[#C62828] focus:ring-1 focus:ring-[#C62828]/50 outline-none text-sm bg-white/80 rounded-xl transition-all" autoFocus
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5">Nomor Resi</label>
                            <input
                              type="text" placeholder="JNT1234567890" value={trackingNumber}
                              onChange={(e) => setTrackingNumber(e.target.value)}
                              className="w-full px-4 py-3 border border-gray-200 focus:border-[#C62828] focus:ring-1 focus:ring-[#C62828]/50 outline-none font-mono text-sm bg-white/80 rounded-xl transition-all" />
                          </div>
                        </div>
                        <div className="flex gap-3 pt-2">
                          <button onClick={() => setShowTrackingInput(false)} className="flex-1 py-3 bg-white border border-gray-200 text-gray-700 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-gray-50 hover:shadow-sm transition-all active:scale-95">Batal</button>
                          <button onClick={updateTracking} className="flex-1 py-3 bg-gray-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-[#C62828] hover:shadow-md transition-all active:scale-95">Kirim</button>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {(transaction.status === 'dikirim' || transaction.status === 'selesai' || transaction.status === 'dibatalkan') && (
                  <div className="py-5 text-center border-2 border-dashed border-gray-200 bg-white/40 rounded-2xl">
                    <p className="text-xs font-black uppercase tracking-widest text-gray-400">Status pesanan telah final</p>
                    <p className="text-sm font-black text-gray-900 mt-1">Tidak Ada Aksi Lanjutan</p>
                  </div>
                )}
              </div>
            )}
          </div>

        </div>
      </div>
      </div>

      {/* ─── PRINT ONLY SECTION ──────────────────────────────────────────────── */}
      {printMode === 'pengiriman' && (
        <div className="hidden print:block p-8 bg-white min-h-screen text-gray-900 font-sans">
          
          <div className="flex justify-between items-start border-b-2 border-gray-900 pb-8 mb-10">
            <div>
              <img src={logo} alt="Batik Sekarniti" className="h-12 w-auto object-contain" />
              <p className="text-xs font-bold text-gray-400 mt-3 tracking-widest uppercase">Cetak Resi Pengiriman</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-black text-gray-900">#{transaction.order_id}</p>
              <p className="text-[10px] font-medium text-gray-500 mt-1">{formatDate(transaction.created_at)}</p>
            </div>
          </div>

          <div className="border border-gray-200 rounded-2xl p-8 mb-8 break-inside-avoid">
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-6 pb-3 border-b border-gray-100 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#C62828]" /> Informasi Pengiriman
            </h3>
            
            <div className="grid grid-cols-2 gap-12 text-sm">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">Penerima</p>
                <div className="space-y-1.5">
                  <p className="font-black text-black text-lg uppercase">{transaction.penerima_snapshot || transaction.name || '-'}</p>
                  <p className="text-gray-700 font-bold">{transaction.telepon_snapshot || transaction.phone || '-'}</p>
                  <p className="text-gray-500 font-medium">{transaction.email || '-'}</p>
                </div>
              </div>
              
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">Alamat Tujuan</p>
                <div className="space-y-1.5">
                  <p className="font-medium text-gray-800 leading-relaxed text-base">
                    {transaction.alamat_lengkap_snapshot || transaction.address || '-'}
                  </p>
                  <p className="text-gray-600 font-bold text-base">
                    {transaction.city || ''}{transaction.city && transaction.postal_code ? ', ' : ''}{transaction.postal_code || ''}
                  </p>
                  {transaction.catatan && (
                    <div className="mt-4 p-3 bg-gray-50 border-l-2 border-[#C62828] text-sm text-gray-600 italic">
                      <span className="font-bold mr-2 not-italic">Catatan:</span> {transaction.catatan}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {(transaction.trackingNumber || transaction.tracking_number || transaction.shippingMethod || transaction.shipping_method) && (
              <div className="mt-10 pt-6 border-t border-gray-100 grid grid-cols-2 gap-12">
                 <div>
                   <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">Kurir Ekspedisi</p>
                   <p className="font-black text-gray-900 text-base uppercase">{transaction.shippingMethod || transaction.shipping_method || '-'}</p>
                 </div>
                 <div>
                   <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">Nomor Resi</p>
                   <p className="font-black text-[#C62828] text-lg uppercase tracking-wider">{transaction.trackingNumber || transaction.tracking_number || '-'}</p>
                 </div>
              </div>
            )}
          </div>

          <div className="border border-gray-200 rounded-2xl p-8 mb-8 break-inside-avoid">
            <h3 className="text-sm font-black text-gray-900 uppercase tracking-widest mb-6 pb-3 border-b border-gray-100 flex items-center gap-2">
              <Package className="w-5 h-5 text-[#C62828]" /> Ringkasan Produk
            </h3>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-gray-900 text-[10px] font-black uppercase tracking-widest text-gray-400">
                  <th className="py-3 px-2">Nama Produk</th>
                  <th className="py-3 px-2 text-center">Ukuran</th>
                  <th className="py-3 px-2 text-center">Qty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map((item, idx) => (
                  <tr key={idx} className="text-sm">
                    <td className="py-4 px-2 font-black text-gray-900">{item.nama_produk_snapshot || item.name || item.nama}</td>
                    <td className="py-4 px-2 text-center font-black text-gray-900">{item.ukuran_snapshot || item.size || item.ukuran || '-'}</td>
                    <td className="py-4 px-2 text-center font-black text-gray-900">{item.kuantitas || item.quantity || item.jumlah || 1}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
        </div>
      )}

      {printMode === 'nota' && (
        <div className="hidden print:block p-8 bg-white min-h-screen text-gray-900 font-sans">
          <div className="flex justify-between items-start border-b-2 border-gray-900 pb-8 mb-8">
            <div>
              <img src={logo} alt="Batik Sekarniti" className="h-14 w-auto object-contain" />
              <div className="mt-4 text-[10px] text-gray-500 max-w-xs leading-relaxed font-bold uppercase tracking-tight">
                Temanggal,<br/>Wijimulyo,<br/>Kulon Progo.<br/><br/>
                Yogyakarta, Indonesia
              </div>
            </div>
            <div className="text-right">
              <h2 className="text-2xl font-black italic text-gray-900 uppercase tracking-wider mb-2">Invoice</h2>
              <div className="space-y-1">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">No. Pesanan</p>
                <p className="text-lg font-black text-[#C62828]">#{transaction.order_id}</p>
                <p className="text-[10px] font-medium text-gray-500 mt-2">{formatDate(transaction.created_at)}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-12 mb-10">
            <div>
              <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 border-b border-gray-100 pb-1">Tujuan Pengiriman</h3>
              <p className="text-sm font-black text-gray-900 mb-1">{transaction.penerima_snapshot || transaction.name || '-'}</p>
              <p className="text-xs font-bold text-gray-700 mb-2">{transaction.telepon_snapshot || transaction.phone || '-'}</p>
              <p className="text-xs text-gray-500 leading-relaxed italic">{[transaction.alamat_lengkap_snapshot || transaction.address, transaction.city, transaction.postal_code].filter(Boolean).join(", ")}</p>
            </div>
            <div>
              <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 border-b border-gray-100 pb-1">Info Pembayaran</h3>
              <div className="space-y-2">
                 <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Metode</span>
                    <span className="font-bold text-gray-900">{transaction.payment_method || '-'}</span>
                 </div>
                 <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Status</span>
                    <span className="font-bold text-green-600 uppercase tracking-tighter italic">{status.label}</span>
                 </div>
              </div>
            </div>
          </div>

          <div className="mb-10">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-gray-900 text-[10px] font-black uppercase tracking-widest text-gray-400">
                  <th className="py-3 px-2">Produk</th>
                  <th className="py-3 px-2 text-center">Ukuran</th>
                  <th className="py-3 px-2 text-center">Qty</th>
                  <th className="py-3 px-2 text-right">Harga</th>
                  <th className="py-3 px-2 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map((item, idx) => (
                  <tr key={idx} className="text-sm">
                    <td className="py-4 px-2 font-bold text-gray-900">{item.nama_produk_snapshot || item.name || item.nama}</td>
                    <td className="py-4 px-2 text-center font-bold text-gray-600">{item.ukuran_snapshot || item.size || item.ukuran || '-'}</td>
                    <td className="py-4 px-2 text-center font-bold">{item.kuantitas || item.quantity || item.jumlah || 1}</td>
                    <td className="py-4 px-2 text-right font-bold">Rp {formatPrice(item.harga_satuan_saat_beli || item.price || item.harga)}</td>
                    <td className="py-4 px-2 text-right font-bold">Rp {formatPrice((item.harga_satuan_saat_beli || item.price || item.harga) * (item.kuantitas || item.quantity || item.jumlah || 1))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end">
            <div className="w-64 space-y-3">
              <div className="flex justify-between text-xs">
                <span className="text-gray-500 font-bold uppercase tracking-widest">Subtotal</span>
                <span className="font-bold text-gray-900">Rp {formatPrice(Math.max(0, (transaction.totalAmount || transaction.total_price) - 50000))}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500 font-bold uppercase tracking-widest">Ongkir</span>
                <span className="font-bold text-gray-900">Rp {formatPrice(50000)}</span>
              </div>
              <div className="flex justify-between items-center py-4 border-y-2 border-gray-900 mt-4">
                <span className="text-xs font-black uppercase tracking-[0.3em] text-gray-400">Total Akhir</span>
                <span className="text-2xl font-black text-[#C62828] italic">Rp {formatPrice(transaction.totalAmount || transaction.total_price)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}