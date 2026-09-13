// src/pages/Admin/OrdersManagement.jsx
// Logic mirrors transaksi.dart (list page)
// Detail view delegates to OrderDetail.jsx (mirrors transaksidetail.dart)

import React, { useState, useEffect, useCallback } from 'react';
import {
  Search, Filter, Package, Truck,
  CheckCircle, XCircle, User,
  FileText, RefreshCw, AlertCircle, Loader2
} from 'lucide-react';
import jsPDF from 'jspdf';
import { useToast } from '../../components/ToastContext';
import OrderDetail from './OrderDetail';
import api from '../../services/api';
import { getImageUrl } from '../../services/api';

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Format harga — mirrors _formatPrice() in transaksi.dart */
const formatPrice = (price) =>
  (price ?? 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/** Format tanggal panjang locale Indonesia */
const formatDate = (dateString) => {
  if (!dateString) return 'Tanggal tidak tersedia';
  try {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  } catch {
    return 'Tanggal tidak valid';
  }
};

/**
 * Safe item parser — mirrors _mapOrderToTransaction items block in transaksi.dart
 * Always uses try-catch, returns [] on failure
 */
const parseItems = (raw) => {
  if (!raw) return [];
  if (typeof raw === 'string') {
    try { return JSON.parse(raw); } catch { return []; }
  }
  if (Array.isArray(raw)) return raw;
  return [];
};

// ─── HTTP error messages — mirrors _statusError() in admin_order_service.dart ─

const httpErrorMessage = (code) => {
  switch (code) {
    case 400: return 'Permintaan tidak valid';
    case 401: return 'Sesi habis, silakan login ulang';
    case 403: return 'Akses ditolak';
    case 404: return 'Data tidak ditemukan';
    case 500: return 'Server error, coba lagi nanti';
    default: return `Server error: ${code}`;
  }
};

// ─── Status helpers ───────────────────────────────────────────────────────────
// Mirrors _statusColor() + _statusLabel() + getStatusBadgeClass in transaksi.dart

const STATUS_META = {
  tertunda: { label: 'Menunggu', badgeCls: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500', filterActive: 'bg-amber-600 text-white shadow-lg' },
  dibayar: { label: 'Dibayar', badgeCls: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500', filterActive: 'bg-blue-600 text-white shadow-lg' },
  diproses: { label: 'Diproses', badgeCls: 'bg-indigo-100 text-indigo-700', dot: 'bg-indigo-500', filterActive: 'bg-indigo-600 text-white shadow-lg' },
  dikirim: { label: 'Dikirim', badgeCls: 'bg-purple-100 text-purple-700', dot: 'bg-purple-500', filterActive: 'bg-purple-600 text-white shadow-lg' },
  selesai: { label: 'Selesai', badgeCls: 'bg-green-100 text-green-700', dot: 'bg-green-500', filterActive: 'bg-green-600 text-white shadow-lg' },
  dibatalkan: { label: 'Dibatalkan', badgeCls: 'bg-red-100 text-red-700', dot: 'bg-red-500', filterActive: 'bg-red-600 text-white shadow-lg' },
  all: { label: 'Semua', badgeCls: 'bg-gray-100 text-gray-700', dot: 'bg-gray-400', filterActive: 'bg-gray-700 text-white shadow-lg' },
};

const getStatusMeta = (status) =>
  STATUS_META[status?.toLowerCase()] ?? {
    label: status ?? '-', badgeCls: 'bg-gray-100 text-gray-700',
    dot: 'bg-gray-400', filterActive: 'bg-gray-600 text-white shadow-lg',
  };

const StatusBadge = ({ status }) => {
  const m = getStatusMeta(status);
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${m.badgeCls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${m.dot}`} />
      {m.label}
    </span>
  );
};

// ─── Status filter tabs config ────────────────────────────────────────────────
// Mirrors _statusFilters map in transaksi.dart

const STATUS_FILTERS = [
  { value: 'all', label: 'Semua' },
  { value: 'tertunda', label: 'Menunggu' },
  { value: 'dibayar', label: 'Dibayar' },
  { value: 'diproses', label: 'Diproses' },
  { value: 'dikirim', label: 'Dikirim' },
  { value: 'selesai', label: 'Selesai' },
  { value: 'dibatalkan', label: 'Dibatalkan' },
];

// ─── Pick List PDF ────────────────────────────────────────────────────────────
// printPickList is a web-only feature (no Flutter equivalent) — kept as-is

const printPickList = (orders) => {
  try {
    const doc = new jsPDF();

    const pageWidth = doc.internal.pageSize.width;

    let y = 20;

    // HEADER
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("PICK LIST GUDANG", 14, y);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");

    y += 8;

    doc.text(`Tanggal : ${new Date().toLocaleDateString("id-ID")}`, 14, y);
    doc.text(`Total Order : ${orders.length}`, pageWidth - 60, y);

    y += 10;

    orders.forEach((order, index) => {

      const items = parseItems(order.items);

      // PAGE BREAK
      if (y > 260) {
        doc.addPage();
        y = 20;
      }

      // ORDER HEADER
      doc.setDrawColor(0);
      doc.setLineWidth(0.5);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);

      doc.text(`${index + 1}. ORDER : ${order.order_id}`, 14, y);

      doc.text(`Customer : ${order.name || "-"}`, pageWidth - 90, y);

      y += 6;

      // TABLE HEADER
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");

      doc.rect(14, y, pageWidth - 28, 8);

      doc.text("✓", 16, y + 5);
      doc.text("Produk", 26, y + 5);
      doc.text("Size", pageWidth - 55, y + 5);
      doc.text("Qty", pageWidth - 30, y + 5);

      y += 8;

      doc.setFont("helvetica", "normal");

      items.forEach((item) => {

        const name = item.nama_produk_snapshot || item.nama || item.name || "Produk";
        const size = item.ukuran_snapshot || item.size || item.ukuran || "-";
        const qty = item.kuantitas || item.quantity || item.jumlah || 1;

        const splitName = doc.splitTextToSize(name, 120);

        const rowHeight = splitName.length * 5 + 4;

        doc.rect(14, y, pageWidth - 28, rowHeight);

        doc.text("[   ]", 16, y + 5);

        doc.text(splitName, 26, y + 5);

        doc.text(` ${size}`, pageWidth - 55, y + 5);

        doc.text(`${qty}`, pageWidth - 30, y + 5);

        y += rowHeight;

        // PAGE BREAK IF NEEDED
        if (y > 260) {
          doc.addPage();
          y = 20;
        }
      });

      y += 6;

      // ORDER SEPARATOR
      doc.setDrawColor(150);
      doc.line(14, y, pageWidth - 14, y);

      y += 10;

    });

    // FOOTER
    y += 10;

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");

    doc.text("Picker :", 14, y);
    doc.line(30, y, 80, y);

    doc.text("Checked :", 100, y);
    doc.line(125, y, 175, y);

    doc.save(`PickList_${new Date().toISOString().split("T")[0]}.pdf`);

  } catch (error) {
    toast.error("Gagal","Gagal membuat pick list: " + error.message);
  }
};

// ─── Quick action handlers on the LIST card ───────────────────────────────────

const quickUpdateStatus = async (orderId, newStatus, onDone, onError) => {
  try {
    const response = await api.put(`/admin/orders/${orderId}/status`, { status: newStatus });
    onDone('Status transaksi berhasil diperbarui');
  } catch (e) {
    onError(e.response?.data?.error || e.message);
  }
};

// ─── Toast component removed, using global ToastContext ──────────────────────

// ─── Inline Tracking Input Dialog (for list-card quick-action only) ───────────

const QuickTrackingDialog = ({ orderId, currentTracking, currentMethod, onClose, onSaved }) => {
  const { toast } = useToast();
  const [value, setValue] = useState(currentTracking ?? '');
  const [method, setMethod] = useState(currentMethod ?? '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!value.trim()) { toast.warning('Input Kosong','Nomor resi tidak boleh kosong'); return; }
    if (!method.trim()) { toast.warning('Input Kosong','Ekspedisi tidak boleh kosong'); return; }
    setSaving(true);
    try {
      await api.put(`/admin/orders/${orderId}/tracking`, {
        trackingNumber: value.trim(),
        shippingMethod: method.trim(),
        status: 'shipping'
      });
      onSaved('Resi dan ekspedisi berhasil ditambahkan');
    } catch (e) {
      onSaved(e.message, false);
    } finally {
      setSaving(false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-[#C62828]/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Input Resi Pengiriman</h2>

        <div className="space-y-3 mb-6">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5">Ekspedisi (Kurir)</label>
            <input
              type="text" value={method}
              onChange={(e) => setMethod(e.target.value)}
              placeholder="Contoh: JNE, J&T, SiCepat" className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-gray-900 focus:outline-none transition-colors text-sm" autoFocus
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5">Nomor Resi</label>
            <input
              type="text" value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Masukkan nomor resi pengiriman" className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-gray-900 focus:outline-none transition-colors text-sm" />
          </div>
        </div>

        <div className="flex gap-3">
          <button onClick={onClose}
            className="flex-1 px-4 py-2.5 border-2 border-gray-200 text-gray-700 rounded-xl font-semibold text-sm hover:bg-gray-50 transition-colors">
            Batal
          </button>
          <button onClick={handleSave} disabled={saving}
            className="flex-1 px-4 py-2.5 bg-gray-900 text-white rounded-xl font-semibold text-sm hover:bg-[#C62828] transition-colors disabled:opacity-60">
            {saving ? 'Menyimpan…' : 'Simpan'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Order Card ───────────────────────────────────────────────────────────────
// Mirrors _buildTransactionCard() in transaksi.dart
// Shows: order ID, date, status badge, customer info, product preview,
//        total, tracking (if any), and inline action buttons per status

const OrderCard = ({ order, onOpenDetail, onRefresh, onToast }) => {
  const [showTrackingDialog, setShowTrackingDialog] = useState(false);

  const items = parseItems(order.items);
  const status = order.status?.toLowerCase() ?? 'pending';
  const trackingNumber = order.tracking_number ?? order.trackingNumber ?? null;
  const shippingMethod = order.shipping_method ?? order.shippingMethod ?? null;
  const totalAmount = order.total_price ?? order.totalAmount ?? 0;
  const totalItems = order.total_items ?? order.totalItems ?? items.length;
  const customerInfo = {
    name: order.penerima_snapshot ?? order.name ?? '',
    phone: order.telepon_snapshot ?? order.phone ?? '',
    email: order.email ?? '',
  };
  const firstItem = items[0] ?? null;
  const orderId = order.id?.toString() ?? '';

  const handleConfirm = async (e) => {
    e.stopPropagation();
    await quickUpdateStatus(orderId, 'diproses',
      (msg) => { onToast(msg, true); onRefresh(); },
      (msg) => onToast(msg, false),
    );
  };

  const handleReject = async (e) => {
    e.stopPropagation();
    await quickUpdateStatus(orderId, 'dibatalkan',
      (msg) => { onToast(msg, true); onRefresh(); },
      (msg) => onToast(msg, false),
    );
  };

  const handleTrackingClick = (e) => {
    e.stopPropagation();
    setShowTrackingDialog(true);
  };

  return (
    <>
      <div
        onClick={() => onOpenDetail(order)}
        className="bg-white/70 backdrop-blur-xl border border-white/50 shadow-[0_8px_32px_rgba(0,0,0,0.08)] rounded-3xl hover:shadow-[0_12px_40px_rgba(0,0,0,0.12)] transition-all cursor-pointer overflow-hidden p-1">
        <div className="bg-white/40 rounded-2xl h-full pb-1">
          {/* ── Top Row: Order ID + Date + Status badge ── */}
          <div className="px-5 pt-5 pb-2 flex items-start justify-between">
            <div>
              <p className="text-sm font-bold text-gray-900">{order.order_id ?? 'N/A'}</p>
              <p className="text-xs text-gray-400 mt-0.5">{formatDate(order.created_at ?? order.createdAt)}</p>
            </div>
            <StatusBadge status={status} />
          </div>

          {/* ── Customer Info ── */}
          {customerInfo.name && (
            <div className="mx-5 mt-3 p-3 bg-white/50 rounded-xl border border-white/60 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-900 rounded-full flex items-center justify-center flex-shrink-0 shadow-md">
                <span className="text-white text-sm font-bold">
                  {customerInfo.name.substring(0, 1).toUpperCase()}
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">{customerInfo.name}</p>
                {customerInfo.phone && (
                  <p className="text-xs text-gray-400">{customerInfo.phone}</p>
                )}
              </div>
            </div>
          )}

          {/* ── Product Preview ── */}
          {firstItem && (
            <div className="mx-5 mt-3 flex items-center gap-4">
              <div className="w-14 h-14 bg-white/60 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden border border-white shadow-sm">
                {(firstItem.foto_utama || firstItem.foto || firstItem.image) ? (
                  <img
                    src={getImageUrl(firstItem.foto_utama || firstItem.foto || firstItem.image)}

                    alt={firstItem.nama_produk_snapshot || firstItem.nama || firstItem.name || 'Produk'}
                    className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; }}
                  />
                ) : (
                  <Package className="w-5 h-5 text-gray-400" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {firstItem.nama_produk_snapshot || firstItem.nama || firstItem.name || 'Produk'}
                </p>
                <p className="text-xs text-gray-400">
                  {totalItems} item{totalItems > 1 ? 's' : ''}
                  {firstItem && ` | ${firstItem.ukuran_snapshot || firstItem.size || firstItem.ukuran || '-'}`}
                  {items.length > 1 ? ` dan ${items.length - 1} lainnya` : ''}
                </p>
              </div>
            </div>
          )}

          {/* ── Total & Tracking ── */}
          <div className="px-5 mt-4 pt-4 border-t border-white/50 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-widest text-gray-500">Total Pembayaran</span>
            <span className="text-lg font-black text-gray-900">
              Rp {formatPrice(totalAmount)}
            </span>
          </div>

          {trackingNumber && (
            <div className="px-5 mt-2 flex items-center justify-between gap-2 bg-green-50/50 p-2 mx-5 rounded-lg border border-green-100">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-green-600" />
                <span className="text-xs text-green-700 font-bold uppercase tracking-wide">Resi: {trackingNumber}</span>
              </div>
              {shippingMethod && (
                <span className="text-xs text-green-600/80 font-bold uppercase tracking-wide bg-green-100/50 px-2 py-0.5 rounded-md">
                  {shippingMethod}
                </span>
              )}
            </div>
          )}

          {/* ── Inline Action Buttons ─────────────────────────────────────────
            Mirrors transaksi.dart _buildTransactionCard action buttons section:
            tertunda | dibayar  → Konfirmasi + Tolak
            diproses            → Input Resi
            shipping, completed, cancelled → no inline buttons (open detail instead)
        ── */}
          {(status === 'tertunda' || status === 'dibayar' || status === 'diproses') && (
            <div className="px-5 pt-4 pb-3 mt-2">
              <div className="flex gap-3">
                {(status === 'tertunda' || status === 'dibayar') && (
                  <>
                    <button
                      onClick={handleConfirm}
                      className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:shadow-[0_4px_12px_rgba(34,197,94,0.4)] transition-all active:scale-95 border border-green-400">
                      <CheckCircle className="w-4 h-4" /> Konfirmasi
                    </button>
                    <button
                      onClick={handleReject}
                      className="flex-1 flex items-center justify-center gap-2 py-3 bg-white text-red-600 border border-red-200 shadow-sm rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-red-50 hover:border-red-300 transition-all active:scale-95">
                      <XCircle className="w-4 h-4" /> Tolak
                    </button>
                  </>
                )}
                {status === 'diproses' && (
                  <button
                    onClick={handleTrackingClick}
                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-gray-900 to-black text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:shadow-[0_4px_12px_rgba(0,0,0,0.3)] hover:from-[#C62828] hover:to-red-900 border border-gray-700 transition-all active:scale-95">
                    <Truck className="w-4 h-4" /> Input Resi
                  </button>
                )}
              </div>
            </div>
          )}

          {/* bottom padding when no buttons */}
          {!['tertunda', 'dibayar', 'diproses'].includes(status) && (
            <div className="pb-5" />
          )}
        </div>
      </div>

      {/* Quick tracking dialog */}
      {showTrackingDialog && (
        <QuickTrackingDialog
          orderId={orderId}
          currentTracking={trackingNumber}
          currentMethod={shippingMethod}
          onClose={() => setShowTrackingDialog(false)}
          onSaved={(msg, success = true) => { onToast(msg, success); onRefresh(); }}
        />
      )}
    </>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

const OrdersManagement = () => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [selectedOrderId, setSelectedOrderId] = useState(null); // raw DB id string
  const { toast } = useToast();

  // ── Toast wrapper ────────────────────────────────────────────────────────
  const showToast = useCallback((message, success = false) => {
    if (success) toast.success('Berhasil', message);
    else toast.error('Gagal', message);
  }, [toast]);

  // ── Fetch all orders ─────────────────────────────────────────────
  // Mirrors _loadAllTransactions() in transaksi.dart:
  //   • Checks 401 →'Unauthorized - Token tidak valid'//   • Checks 403 →'Forbidden - Anda bukan admin'//   • Checks !200 →'Server error: {code}'//   • On catch   → sets _errorMessage

  const fetchOrders = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const response = await api.get('/admin/orders');
      setOrders(response.data.data || response.data.orders || []);
    } catch (e) {
      setErrorMessage(`Gagal memuat data: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  // ── Client-side filter ───────────────────────────────────────────
  // Mirrors _filterTransactions() in transaksi.dart (client-side filter by status + search)

  const filteredOrders = (Array.isArray(orders) ? orders : []).filter((order) => {
    const matchesFilter = selectedFilter === 'all' || order.status === selectedFilter;
    if (!matchesFilter) return false;
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      order.order_id?.toLowerCase().includes(q) ||
      order.name?.toLowerCase().includes(q) ||
      order.email?.toLowerCase().includes(q) ||
      order.phone?.toLowerCase().includes(q)
    );
  });

  // ── Detail view ───────────────────────────────────────────────────

  const openDetail = (order) => setSelectedOrderId(order.id?.toString() ?? null);
  const closeDetail = () => { setSelectedOrderId(null); fetchOrders(); };

  // ── Filter button class ───────────────────────────────────────────

  const filterBtnClass = (value) => {
    const m = getStatusMeta(value);
    return selectedFilter === value
      ? `px-5 py-2.5 rounded-xl text-xs uppercase tracking-widest font-black transition-all shadow-[0_4px_12px_rgba(0,0,0,0.1)] hover:-translate-y-0.5 ${m.filterActive}` : 'px-5 py-2.5 rounded-xl text-xs uppercase tracking-widest font-black transition-all bg-white/50 border border-gray-200 text-gray-500 hover:bg-white hover:text-gray-900 hover:shadow-sm hover:-translate-y-0.5';
  };

  // ── Detail view render ────────────────────────────────────────────

  if (selectedOrderId) {
    return (
      <div className="space-y-6">
        <OrderDetail
          transactionId={selectedOrderId}
          onBack={closeDetail}
        />
      </div>
    );
  }

  // ── List view render ──────────────────────────────────────────────

  return (
    <div className="space-y-6">

      {/* Global Toast Context active */}

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 bg-white/70 backdrop-blur-xl border border-white/50 shadow-[0_4px_24px_rgba(0,0,0,0.04)] rounded-3xl p-4 sm:p-6 md:p-8">
        <div className="space-y-1">
          <h2 className="text-xl md:text-2xl font-black text-gray-900 uppercase tracking-wide">Manajemen Pesanan</h2>
          <p className="text-gray-500 font-medium text-xs md:text-sm">Kelola semua pesanan pelanggan dengan efisien</p>
        </div>
        <button
          onClick={fetchOrders}
          className="w-full sm:w-auto flex items-center justify-center gap-2 p-4 md:p-3 bg-white border border-gray-200 text-gray-600 rounded-2xl hover:border-gray-900 hover:text-gray-900 hover:shadow-md transition-all active:scale-95" title="Refresh">
          <RefreshCw className="w-5 h-5" />
          <span className="sm:hidden font-black text-[10px] uppercase tracking-widest text-gray-900">Refresh Data</span>
        </button>
      </div>

      {/* ── Filter section ── */}
      <div className="bg-white/70 backdrop-blur-xl border border-white/50 shadow-[0_8px_32px_rgba(0,0,0,0.06)] rounded-3xl p-4 sm:p-6 md:p-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-50 to-white shadow-sm border border-indigo-100 rounded-xl flex items-center justify-center">
              <Filter className="w-5 h-5 text-indigo-600" />
            </div>
            <span className="font-bold text-gray-900 uppercase tracking-wide text-sm">Kelola Transaksi</span>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            <span className="text-center text-[10px] text-gray-500 bg-white border border-gray-200 shadow-sm px-4 py-2.5 rounded-full font-black tracking-widest uppercase">
              {filteredOrders.length} records found
            </span>
            {/* Pick List */}
            <button
              onClick={() => printPickList(filteredOrders)}
              disabled={filteredOrders.length === 0}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:shadow-[0_4px_12px_rgba(147,51,234,0.3)] transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5" title="Cetak daftar pick untuk gudang">
              <FileText className="w-4 h-4" /> Pick List
            </button>
          </div>
        </div>

        {/* Filter chips — mirrors horizontal ListView of status filters */}
        <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-none snap-x snap-mandatory no-scrollbar">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setSelectedFilter(f.value)}
              className={filterBtnClass(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="bg-white/70 backdrop-blur-xl border border-white/50 shadow-[0_8px_32px_rgba(0,0,0,0.06)] rounded-3xl p-6">
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
          <input
            type="text" placeholder="Cari Order ID, nama, email, atau telepon..." value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-14 pr-5 py-4 bg-white/50 border-2 border-white/80 shadow-sm rounded-2xl focus:border-indigo-400 focus:bg-white focus:outline-none transition-all text-sm font-medium placeholder-gray-400" />
        </div>
      </div>

      {/* ── Orders list — mirrors ListView.builder in transaksi.dart ── */}

      {/* Loading — mirrors CircularProgressIndicator */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center h-64 gap-4">
          <Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
          <p className="text-gray-400 text-sm">Memuat pesanan…</p>
        </div>
      )}

      {/* Error — mirrors _buildErrorState() */}
      {!isLoading && errorMessage && (
        <div className="flex flex-col items-center justify-center h-64 gap-4 text-center bg-white rounded-2xl border border-gray-200 p-8">
          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center">
            <AlertCircle className="w-8 h-8 text-gray-400" />
          </div>
          <div>
            <p className="text-gray-900 font-semibold mb-1">Terjadi kesalahan</p>
            <p className="text-gray-400 text-sm">{errorMessage}</p>
          </div>
          <button
            onClick={fetchOrders}
            className="flex items-center gap-2 px-5 py-2.5 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition-colors">
            <RefreshCw className="w-4 h-4" /> Coba Lagi
          </button>
        </div>
      )}

      {/* Empty — mirrors _buildEmptyState() */}
      {!isLoading && !errorMessage && filteredOrders.length === 0 && (
        <div className="flex flex-col items-center justify-center h-64 gap-4 text-center bg-white rounded-2xl border border-gray-200 p-8">
          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center">
            <Package className="w-8 h-8 text-gray-400" />
          </div>
          <div>
            <p className="text-gray-900 font-semibold mb-1">Tidak Ada Transaksi</p>
            <p className="text-gray-400 text-sm">
              {selectedFilter === 'all' ? 'Belum ada transaksi masuk' : 'Tidak ada transaksi dengan status ini'}
            </p>
          </div>
        </div>
      )}

      {/* Order cards */}
      {!isLoading && !errorMessage && filteredOrders.length > 0 && (
        <div className="space-y-3">
          {filteredOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onOpenDetail={openDetail}
              onRefresh={fetchOrders}
              onToast={showToast}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersManagement;