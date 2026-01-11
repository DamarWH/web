// src/pages/Admin/OrdersManagement.jsx
import React, { useState, useEffect } from 'react';
import { 
  Search, Filter, Package, Clock, Truck, 
  CheckCircle, XCircle, User, MapPin,
  Phone, Mail, CreditCard, FileText, Printer,
  Edit, Download, X
} from 'lucide-react';
import jsPDF from 'jspdf';

const BASE_URL = "http://103.175.219.112:3000";

const formatPrice = (price) => {
  return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

const getToken = () => localStorage.getItem('token') || '';

const formatDate = (dateString) => {
  if (!dateString) return 'Tanggal tidak tersedia';
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (e) {
    return 'Tanggal tidak valid';
  }
};

const OrdersManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [showTrackingModal, setShowTrackingModal] = useState(false);

  const statusFilters = [
    { value: 'all', label: 'Semua', color: 'gray' },
    { value: 'pending', label: 'Menunggu', color: 'orange' },
    { value: 'paid', label: 'Dibayar', color: 'blue' },
    { value: 'processing', label: 'Diproses', color: 'indigo' },
    { value: 'shipping', label: 'Dikirim', color: 'purple' },
    { value: 'completed', label: 'Selesai', color: 'green' },
    { value: 'cancelled', label: 'Dibatalkan', color: 'red' },
  ];

  useEffect(() => {
    fetchOrders();
  }, [selectedFilter]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const url = selectedFilter === 'all' 
        ? `${BASE_URL}/admin/orders`
        : `${BASE_URL}/admin/orders?status=${selectedFilter}`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${getToken()}`,
          'Accept': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setOrders(data.orders || []);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const response = await fetch(`${BASE_URL}/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${getToken()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        alert('Status pesanan berhasil diperbarui');
        fetchOrders();
        setShowDetailModal(false);
      } else {
        alert('Gagal memperbarui status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Terjadi kesalahan');
    }
  };

  const addTrackingNumber = async () => {
    if (!trackingNumber.trim()) {
      alert('Nomor resi tidak boleh kosong');
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/admin/orders/${selectedOrder.id}/tracking`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${getToken()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          trackingNumber: trackingNumber.trim(),
          status: 'shipping' 
        })
      });

      if (response.ok) {
        alert('Nomor resi berhasil ditambahkan');
        setShowTrackingModal(false);
        setTrackingNumber('');
        fetchOrders();
        const updatedOrder = { ...selectedOrder, tracking_number: trackingNumber.trim(), status: 'shipping' };
        setSelectedOrder(updatedOrder);
      } else {
        alert('Gagal menambahkan nomor resi');
      }
    } catch (error) {
      console.error('Error adding tracking:', error);
      alert('Terjadi kesalahan');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'orange',
      paid: 'blue',
      processing: 'indigo',
      shipping: 'purple',
      completed: 'green',
      cancelled: 'red',
    };
    return colors[status] || 'gray';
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

  const getStatusBadgeClass = (status) => {
    const statusColor = getStatusColor(status);
    const colorClasses = {
      gray: 'bg-gray-100 text-gray-700',
      orange: 'bg-orange-100 text-orange-700',
      blue: 'bg-blue-100 text-blue-700',
      indigo: 'bg-indigo-100 text-indigo-700',
      purple: 'bg-purple-100 text-purple-700',
      green: 'bg-green-100 text-green-700',
      red: 'bg-red-100 text-red-700',
    };
    return `px-3 py-1 rounded-full text-xs font-semibold ${colorClasses[statusColor]}`;
  };

  const getFilterButtonClass = (filterValue, filterColor) => {
    if (selectedFilter === filterValue) {
      const colorClasses = {
        gray: 'bg-gray-600 text-white shadow-lg',
        orange: 'bg-orange-600 text-white shadow-lg',
        blue: 'bg-blue-600 text-white shadow-lg',
        indigo: 'bg-indigo-600 text-white shadow-lg',
        purple: 'bg-purple-600 text-white shadow-lg',
        green: 'bg-green-600 text-white shadow-lg',
        red: 'bg-red-600 text-white shadow-lg',
      };
      return `px-4 py-2 rounded-xl font-medium transition-all ${colorClasses[filterColor]}`;
    }
    return 'px-4 py-2 rounded-xl font-medium transition-all bg-gray-100 text-gray-700 hover:bg-gray-200';
  };

  const filteredOrders = orders.filter(order => {
    const searchLower = searchTerm.toLowerCase();
    return (
      order.order_id?.toLowerCase().includes(searchLower) ||
      order.name?.toLowerCase().includes(searchLower) ||
      order.email?.toLowerCase().includes(searchLower) ||
      order.phone?.toLowerCase().includes(searchLower)
    );
  });

  // 🧾 1. PRINT INVOICE / NOTA PESANAN
  const printInvoice = (order) => {
    try {
      const doc = new jsPDF();
      
      let items = [];
      if (order.items) {
        items = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
      }

      // Header - Logo & Nama Toko
      doc.setFillColor(0, 0, 0);
      doc.rect(0, 0, 210, 40, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(24);
      doc.setFont('helvetica', 'bold');
      doc.text('BATIK SEKARNITI', 105, 18, { align: 'center' });
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text('Jl. Contoh No. 123, Semarang | Telp: 0811-2233-4455', 105, 28, { align: 'center' });
      doc.text('Email: info@batiksekarniti.com', 105, 34, { align: 'center' });

      doc.setTextColor(0, 0, 0);

      // Title INVOICE
      let yPos = 50;
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text('INVOICE', 15, yPos);
      
      // Order Info Box
      yPos += 2;
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.5);
      doc.rect(140, yPos - 5, 55, 20);
      
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 100, 100);
      doc.text('Order ID:', 145, yPos + 2);
      doc.text('Tanggal:', 145, yPos + 8);
      
      doc.setTextColor(0, 0, 0);
      doc.setFont('helvetica', 'bold');
      doc.text(order.order_id || 'N/A', 145, yPos + 6);
      doc.text(new Date(order.created_at).toLocaleDateString('id-ID'), 145, yPos + 12);

      // Customer Info
      yPos += 28;
      doc.setFillColor(240, 240, 240);
      doc.rect(15, yPos, 180, 35, 'F');
      
      yPos += 8;
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('INFORMASI PEMBELI', 20, yPos);
      
      yPos += 6;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`Nama: ${order.name || '-'}`, 20, yPos);
      
      yPos += 5;
      doc.text(`Telepon: ${order.phone || '-'}`, 20, yPos);
      
      yPos += 5;
      doc.text(`Email: ${order.email || '-'}`, 20, yPos);
      
      yPos += 5;
      doc.text(`Alamat: ${order.address || '-'}, ${order.city || '-'} ${order.postal_code || '-'}`, 20, yPos);

      // Items Table
      yPos += 12;
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('RINCIAN PESANAN', 15, yPos);

      yPos += 5;
      // Table Header
      doc.setFillColor(50, 50, 50);
      doc.rect(15, yPos, 180, 8, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(9);
      doc.text('No', 18, yPos + 5);
      doc.text('Produk', 30, yPos + 5);
      doc.text('Ukuran', 110, yPos + 5);
      doc.text('Qty', 140, yPos + 5);
      doc.text('Harga', 158, yPos + 5);
      doc.text('Subtotal', 180, yPos + 5);

      // Table Body
      doc.setTextColor(0, 0, 0);
      doc.setFont('helvetica', 'normal');
      yPos += 8;

      let subtotal = 0;
      items.forEach((item, index) => {
        const itemName = item.nama || item.name || 'Produk';
        const itemSize = item.size || item.ukuran || '-';
        const itemQty = item.quantity || item.jumlah || 1;
        const itemPrice = item.harga || item.price || 0;
        const itemSubtotal = itemPrice * itemQty;
        subtotal += itemSubtotal;

        doc.setDrawColor(220, 220, 220);
        doc.line(15, yPos, 195, yPos);
        
        yPos += 5;
        doc.text(`${index + 1}`, 18, yPos);
        const truncName = itemName.length > 30 ? itemName.substring(0, 30) + '...' : itemName;
        doc.text(truncName, 30, yPos);
        doc.text(itemSize, 110, yPos);
        doc.text(`${itemQty}`, 142, yPos, { align: 'right' });
        doc.text(`Rp ${formatPrice(itemPrice)}`, 170, yPos, { align: 'right' });
        doc.text(`Rp ${formatPrice(itemSubtotal)}`, 193, yPos, { align: 'right' });
        
        yPos += 3;
      });

      doc.line(15, yPos, 195, yPos);

      // Total
      yPos += 8;
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('TOTAL PEMBAYARAN:', 130, yPos);
      doc.setFontSize(14);
      doc.text(`Rp ${formatPrice(order.total_price || subtotal)}`, 193, yPos, { align: 'right' });

      // Payment Info
      yPos += 10;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`Metode Pembayaran: ${order.payment_method || 'Belum dipilih'}`, 15, yPos);
      yPos += 5;
      doc.text(`Metode Pengiriman: ${order.shipping_method || 'Belum dipilih'}`, 15, yPos);
      
      if (order.tracking_number) {
        yPos += 5;
        doc.setFont('helvetica', 'bold');
        doc.text(`Nomor Resi: ${order.tracking_number}`, 15, yPos);
      }

      // Status
      yPos += 8;
      const statusColor = getStatusColor(order.status);
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text('Status Pesanan: ', 15, yPos);
      doc.text(getStatusLabel(order.status).toUpperCase(), 60, yPos);

      // Footer
      yPos = 270;
      doc.setDrawColor(200, 200, 200);
      doc.line(15, yPos, 195, yPos);
      yPos += 5;
      doc.setFontSize(8);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(100, 100, 100);
      doc.text('Terima kasih atas kepercayaan Anda berbelanja di Batik Sekarniti', 105, yPos, { align: 'center' });
      yPos += 4;
      doc.text('Invoice ini dicetak otomatis oleh sistem', 105, yPos, { align: 'center' });

      const fileName = `Invoice_${order.order_id || 'order'}.pdf`;
      doc.save(fileName);
      
      alert('Invoice berhasil diunduh!');
    } catch (error) {
      console.error('Error printing invoice:', error);
      alert('Gagal membuat invoice: ' + error.message);
    }
  };

  // 📦 2. PRINT LABEL PENGIRIMAN
  const printShippingLabel = (order) => {
    try {
      const doc = new jsPDF();
      
      let items = [];
      if (order.items) {
        items = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
      }

      doc.setFillColor(0, 0, 0);
      doc.rect(10, 10, 190, 30, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.text('LABEL PENGIRIMAN', 15, 25);
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text('Batik Sekarniti', 15, 33);
      
      doc.setFontSize(8);
      doc.text('Order ID:', 150, 25);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text(order.order_id || 'N/A', 150, 33);

      doc.setTextColor(0, 0, 0);

      let yPos = 50;
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.5);
      doc.rect(10, yPos, 190, 80);
      
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('INFORMASI PENGIRIMAN', 15, yPos + 8);
      
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text(order.shipping_method || 'Belum dipilih', 150, yPos + 8);

      yPos += 15;
      doc.setDrawColor(220, 220, 220);
      doc.line(10, yPos, 200, yPos);

      if (order.tracking_number) {
        yPos += 10;
        doc.setFillColor(240, 240, 240);
        doc.rect(15, yPos, 180, 20, 'F');
        
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text('NOMOR RESI', 20, yPos + 7);
        
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0, 0, 0);
        doc.text(order.tracking_number, 20, yPos + 17);
        
        yPos += 25;
      } else {
        yPos += 5;
      }

      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 100, 100);
      doc.text('PENERIMA', 15, yPos);
      
      yPos += 7;
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 0, 0);
      doc.text(order.name || '-', 15, yPos);
      
      yPos += 6;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 100, 100);
      doc.text(order.phone || '-', 15, yPos);
      
      yPos += 10;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 100, 100);
      doc.text('ALAMAT TUJUAN', 15, yPos);
      
      yPos += 7;
      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
      const address = order.address || '-';
      const addressLines = doc.splitTextToSize(address, 180);
      doc.text(addressLines, 15, yPos);
      
      yPos += (addressLines.length * 5) + 5;
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.text(`${order.city || '-'}, ${order.postal_code || '-'}`, 15, yPos);

      yPos = 145;
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('DAFTAR PRODUK', 10, yPos);
      
      yPos += 8;
      doc.setDrawColor(200, 200, 200);
      doc.rect(10, yPos, 190, 45);
      
      doc.setFillColor(240, 240, 240);
      doc.rect(10, yPos, 190, 8, 'F');
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text('Nama Produk', 15, yPos + 5);
      doc.text('Ukuran', 130, yPos + 5);
      doc.text('Qty', 170, yPos + 5);
      
      yPos += 10;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      
      items.slice(0, 4).forEach((item) => {
        const itemName = item.nama || item.name || 'Produk';
        const itemSize = item.size || item.ukuran || '-';
        const itemQty = item.quantity || item.jumlah || 1;
        
        const nameTruncated = itemName.length > 35 ? itemName.substring(0, 35) + '...' : itemName;
        doc.text(nameTruncated, 15, yPos);
        doc.text(itemSize, 130, yPos);
        doc.text(`x${itemQty}`, 170, yPos);
        
        yPos += 6;
      });

      if (items.length > 4) {
        doc.setTextColor(100, 100, 100);
        doc.text(`+ ${items.length - 4} produk lainnya`, 15, yPos);
        doc.setTextColor(0, 0, 0);
      }

      yPos = 205;
      doc.setFillColor(245, 245, 245);
      doc.rect(10, yPos, 190, 30, 'F');
      
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text('CATATAN PENTING', 15, yPos + 7);
      
      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      doc.text('• Harap periksa kesesuaian alamat dan nomor telepon penerima', 15, yPos + 13);
      doc.text('• Pastikan paket dikemas dengan baik dan aman', 15, yPos + 18);
      doc.text('• Simpan bukti pengiriman untuk keperluan tracking', 15, yPos + 23);

      const fileName = `Label_${order.order_id || 'order'}.pdf`;
      doc.save(fileName);
      
      alert('Label pengiriman berhasil diunduh!');
    } catch (error) {
      console.error('Error printing label:', error);
      alert('Gagal membuat label pengiriman: ' + error.message);
    }
  };

  // 📋 3. PRINT PICK LIST (untuk gudang)
  const printPickList = (orders) => {
    try {
      const doc = new jsPDF();

      // Header
      doc.setFillColor(0, 0, 0);
      doc.rect(0, 0, 210, 35, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.text('PICK LIST GUDANG', 15, 18);
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`Tanggal: ${new Date().toLocaleDateString('id-ID')}`, 15, 28);
      doc.text(`Total Pesanan: ${orders.length}`, 150, 28);

      doc.setTextColor(0, 0, 0);

      let yPos = 45;
      
      orders.forEach((order, orderIndex) => {
        let items = [];
        if (order.items) {
          items = typeof order.items === 'string' ? JSON.parse(order.items) : order.items;
        }

        // Check if need new page
        if (yPos > 250) {
          doc.addPage();
          yPos = 20;
        }

        // Order Box
        doc.setDrawColor(100, 100, 100);
        doc.setLineWidth(1);
        doc.rect(15, yPos, 180, 10 + (items.length * 7));

        // Order Header
        doc.setFillColor(230, 230, 230);
        doc.rect(15, yPos, 180, 10, 'F');
        
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text(`${orderIndex + 1}. ${order.order_id}`, 20, yPos + 7);
        doc.text(order.name || 'N/A', 120, yPos + 7);

        yPos += 12;

        // Items
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        items.forEach((item, itemIndex) => {
          const itemName = item.nama || item.name || 'Produk';
          const itemSize = item.size || item.ukuran || '-';
          const itemQty = item.quantity || item.jumlah || 1;

          doc.text(`□`, 20, yPos);
          doc.text(`${itemName}`, 28, yPos);
          doc.text(`Size: ${itemSize}`, 120, yPos);
          doc.text(`Qty: ${itemQty}`, 165, yPos);

          yPos += 6;
        });

        yPos += 8;
      });

      const fileName = `PickList_${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(fileName);
      
      alert('Pick List berhasil diunduh!');
    } catch (error) {
      console.error('Error printing pick list:', error);
      alert('Gagal membuat pick list: ' + error.message);
    }
  };

  const OrderDetailModal = () => {
    if (!selectedOrder) return null;

    let items = [];
    try {
      if (selectedOrder.items) {
        if (typeof selectedOrder.items === 'string') {
          items = JSON.parse(selectedOrder.items);
        } else if (Array.isArray(selectedOrder.items)) {
          items = selectedOrder.items;
        }
      }
    } catch (e) {
      console.error('Error parsing items:', e);
      items = [];
    }

    const currentStatus = selectedOrder.status?.toLowerCase();
    const isPending = currentStatus === 'pending';
    const isPaid = currentStatus === 'paid';
    const isProcessing = currentStatus === 'processing';
    const isShipping = currentStatus === 'shipping';

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between z-10">
            <h2 className="text-xl font-bold text-gray-900">Detail Pesanan</h2>
            <button
              onClick={() => setShowDetailModal(false)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Order Info */}
            <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Order ID</p>
                  <p className="font-bold text-gray-900">{selectedOrder.order_id || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Status</p>
                  <span className={getStatusBadgeClass(selectedOrder.status)}>
                    {getStatusLabel(selectedOrder.status)}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Tanggal Pemesanan</p>
                  <p className="text-sm text-gray-900">{formatDate(selectedOrder.created_at)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Total Pembayaran</p>
                  <p className="text-lg font-bold text-blue-600">
                    Rp {formatPrice(selectedOrder.total_price || 0)}
                  </p>
                </div>
              </div>
            </div>

            {/* Print Options - NEW */}
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-4 rounded-xl border border-purple-200">
              <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                <Printer className="w-5 h-5 text-purple-600" />
                Opsi Cetak Dokumen
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => printInvoice(selectedOrder)}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-white border-2 border-purple-300 text-purple-700 rounded-lg hover:bg-purple-50 transition-colors font-medium"
                >
                  <FileText className="w-4 h-4" />
                  <span>Invoice/Nota</span>
                </button>
                <button
                  onClick={() => printShippingLabel(selectedOrder)}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-white border-2 border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50 transition-colors font-medium"
                >
                  <Package className="w-4 h-4" />
                  <span>Label Kirim</span>
                </button>
              </div>
            </div>

            {/* Customer Info */}
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                <User className="w-5 h-5 text-blue-600" />
                Informasi Pelanggan
              </h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-900">{selectedOrder.name || '-'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-900">{selectedOrder.phone || '-'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-900">{selectedOrder.email || '-'}</span>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-gray-400 mt-1" />
                  <span className="text-sm text-gray-900">
                    {selectedOrder.address || '-'}, {selectedOrder.city || '-'}, {selectedOrder.postal_code || '-'}
                  </span>
                </div>
              </div>
            </div>

            {/* Items */}
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                <Package className="w-5 h-5 text-blue-600" />
                Produk Dipesan ({items.length} item)
              </h3>
              {items.length > 0 ? (
                <div className="space-y-3">
                  {items.map((item, index) => {
                    const itemName = item.nama || item.name || 'Produk tidak diketahui';
                    const itemSize = item.size || item.ukuran || '-';
                    const itemQty = item.quantity || item.jumlah || 1;
                    const itemPrice = item.harga || item.price || 0;
                    const itemPhoto = item.foto || item.image || item.photo || '';

                    return (
                      <div key={index} className="flex gap-3 p-3 bg-gray-50 rounded-lg">
                        <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                          {itemPhoto ? (
                            <img 
                              src={itemPhoto} 
                              alt={itemName} 
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.parentElement.innerHTML = '<svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path></svg>';
                              }}
                            />
                          ) : (
                            <Package className="w-8 h-8 text-gray-400" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-900 truncate">{itemName}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            Ukuran: {itemSize} | Qty: {itemQty}
                          </p>
                          <p className="text-sm font-bold text-blue-600 mt-1">
                            Rp {formatPrice(itemPrice * itemQty)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Package className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-500 text-sm">Tidak ada data produk</p>
                </div>
              )}
            </div>

            {/* Payment & Shipping */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-blue-600" />
                  Pembayaran
                </h3>
                <p className="text-sm text-gray-600">{selectedOrder.payment_method || 'Belum dipilih'}</p>
              </div>
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <Truck className="w-5 h-5 text-blue-600" />
                  Pengiriman
                </h3>
                <p className="text-sm text-gray-600">{selectedOrder.shipping_method || 'Belum dipilih'}</p>
              </div>
            </div>

            {/* Tracking Number */}
            {selectedOrder.tracking_number && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-bold text-green-900 mb-2 flex items-center gap-2">
                      <Truck className="w-5 h-5 text-green-600" />
                      Nomor Resi
                    </h3>
                    <p className="text-lg font-mono font-bold text-green-700">
                      {selectedOrder.tracking_number}
                    </p>
                  </div>
                  {isShipping && (
                    <button
                      onClick={() => {
                        setTrackingNumber(selectedOrder.tracking_number);
                        setShowTrackingModal(true);
                      }}
                      className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Notes */}
            {selectedOrder.notes && (
              <div className="bg-white border border-gray-200 rounded-xl p-4">
                <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  Catatan
                </h3>
                <p className="text-sm text-gray-600">{selectedOrder.notes}</p>
              </div>
            )}

            {/* Actions */}
            <div className="space-y-3">
              {(isPending || isPaid) && (
                <div className="flex gap-3">
                  <button
                    onClick={() => updateOrderStatus(selectedOrder.id, 'processing')}
                    className="flex-1 bg-green-600 text-white px-4 py-3 rounded-xl font-medium hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-5 h-5" />
                    Konfirmasi Pesanan
                  </button>
                  <button
                    onClick={() => updateOrderStatus(selectedOrder.id, 'cancelled')}
                    className="flex-1 bg-red-600 text-white px-4 py-3 rounded-xl font-medium hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <XCircle className="w-5 h-5" />
                    Tolak Pesanan
                  </button>
                </div>
              )}

              {isProcessing && (
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setTrackingNumber(selectedOrder.tracking_number || '');
                      setShowTrackingModal(true);
                    }}
                    className="flex-1 bg-black text-white px-4 py-3 rounded-xl font-medium hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                  >
                    <Truck className="w-5 h-5" />
                    {selectedOrder.tracking_number ? 'Update Resi Pengiriman' : 'Input Resi Pengiriman'}
                  </button>
                  <button
                    onClick={() => printShippingLabel(selectedOrder)}
                    className="px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <Printer className="w-5 h-5" />
                    Print
                  </button>
                </div>
              )}

              {isShipping && (
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setTrackingNumber(selectedOrder.tracking_number || '');
                      setShowTrackingModal(true);
                    }}
                    className="flex-1 bg-black text-white px-4 py-3 rounded-xl font-medium hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                  >
                    <Edit className="w-5 h-5" />
                    Update Resi
                  </button>
                  <button
                    onClick={() => printShippingLabel(selectedOrder)}
                    className="px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <Printer className="w-5 h-5" />
                    Print
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const TrackingModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Input Nomor Resi</h2>
        <input
          type="text"
          value={trackingNumber}
          onChange={(e) => setTrackingNumber(e.target.value)}
          placeholder="Masukkan nomor resi pengiriman"
          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-4"
        />
        <div className="flex gap-3">
          <button
            onClick={() => {
              setShowTrackingModal(false);
              setTrackingNumber('');
            }}
            className="flex-1 px-4 py-2 border-2 border-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors"
          >
            Batal
          </button>
          <button
            onClick={addTrackingNumber}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
          >
            Simpan
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Manajemen Pesanan</h2>
        <p className="text-gray-500 mt-1">Kelola semua pesanan pelanggan</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Filter className="w-5 h-5 text-gray-400" />
            <span className="font-medium text-gray-700">Filter Status</span>
          </div>
          
          {/* Button Cetak Pick List & Rekap */}
          <div className="flex gap-2">
            <button
              onClick={() => printPickList(filteredOrders)}
              disabled={filteredOrders.length === 0}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-xl font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              title="Cetak daftar pick untuk gudang"
            >
              <FileText className="w-4 h-4" />
              <span>Pick List</span>
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {statusFilters.map(filter => (
            <button
              key={filter.value}
              onClick={() => setSelectedFilter(filter.value)}
              className={getFilterButtonClass(filter.value, filter.color)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Cari berdasarkan Order ID, nama, email, atau telepon..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
          />
        </div>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
          <Package className="w-20 h-20 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900 mb-2">Tidak Ada Pesanan</h3>
          <p className="text-gray-500">
            {searchTerm ? 'Tidak ditemukan pesanan yang sesuai' : 'Belum ada pesanan masuk'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map(order => {
            let items = [];
            if (order.items) {
              items = typeof order.items === 'string' 
                ? JSON.parse(order.items) 
                : order.items;
            }

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-all cursor-pointer"
                onClick={() => {
                  setSelectedOrder(order);
                  setShowDetailModal(true);
                }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">{order.order_id}</h3>
                    <p className="text-sm text-gray-500 mt-1">
                      {new Date(order.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                  <span className={getStatusBadgeClass(order.status)}>
                    {getStatusLabel(order.status)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Pelanggan</p>
                    <p className="font-semibold text-gray-900">{order.name}</p>
                    <p className="text-sm text-gray-600">{order.phone}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Total</p>
                    <p className="text-xl font-bold text-blue-600">
                      Rp {formatPrice(order.total_price || 0)}
                    </p>
                  </div>
                </div>

                {items.length > 0 && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Package className="w-4 h-4" />
                    <span>{items.length} produk</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showDetailModal && <OrderDetailModal />}
      {showTrackingModal && <TrackingModal />}
    </div>
  );
};

export default OrdersManagement;